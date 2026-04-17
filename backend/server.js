// ─────────────────────────────────────────
//  Noxo Backend — Node.js + Express
//  Instalar: npm install
//  Correr:   npm run dev
// ─────────────────────────────────────────

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const nodemailer = require('nodemailer');
const path       = require('path');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Servir frontend estático ────────────
app.use(express.static(path.join(__dirname, '../frontend')));

// ── Almacenamiento en memoria (reemplazar por DB real) ──
const contacts = [];

// ── Validación simple ───────────────────
function validateContact(data) {
  const errors = [];
  if (!data.nombre || data.nombre.trim().length < 2)  errors.push('Nombre requerido (mínimo 2 caracteres)');
  if (!data.email  || !data.email.includes('@'))       errors.push('Email inválido');
  if (!data.mensaje || data.mensaje.trim().length < 10) errors.push('Mensaje muy corto (mínimo 10 caracteres)');
  return errors;
}

// ── POST /api/contact ───────────────────
app.post('/api/contact', async (req, res) => {
  const { nombre, empresa, email, servicio, mensaje } = req.body;

  const errors = validateContact(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  const entry = {
    id: Date.now(),
    nombre: nombre.trim(),
    empresa: empresa?.trim() || '—',
    email: email.trim().toLowerCase(),
    servicio: servicio || '—',
    mensaje: mensaje.trim(),
    fecha: new Date().toISOString(),
    leido: false,
  };

  contacts.push(entry);
  console.log('📩 Nuevo contacto:', entry);

  // ── Enviar email de notificación (si hay config SMTP) ──
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"Noxo Web" <${process.env.SMTP_USER}>`,
        to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
        subject: `[Noxo] Nuevo contacto de ${nombre} — ${servicio || 'Sin servicio'}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;">
            <div style="background:#4C43C0;padding:20px 24px;border-radius:10px 10px 0 0;">
              <h2 style="color:#fff;margin:0;font-size:18px;">Nuevo contacto en Noxo</h2>
            </div>
            <div style="background:#f8f7ff;padding:24px;border-radius:0 0 10px 10px;">
              <table style="width:100%;font-size:14px;border-collapse:collapse;">
                <tr><td style="padding:6px 0;color:#666;width:120px;">Nombre</td><td style="padding:6px 0;font-weight:500;">${nombre}</td></tr>
                <tr><td style="padding:6px 0;color:#666;">Empresa</td><td style="padding:6px 0;">${empresa || '—'}</td></tr>
                <tr><td style="padding:6px 0;color:#666;">Email</td><td style="padding:6px 0;"><a href="mailto:${email}" style="color:#4C43C0;">${email}</a></td></tr>
                <tr><td style="padding:6px 0;color:#666;">Servicio</td><td style="padding:6px 0;">${servicio || '—'}</td></tr>
                <tr><td style="padding:6px 0;color:#666;vertical-align:top;">Mensaje</td><td style="padding:6px 0;">${mensaje}</td></tr>
              </table>
              <p style="font-size:12px;color:#999;margin-top:16px;">Recibido: ${new Date().toLocaleString('es-CO')}</p>
            </div>
          </div>
        `,
      });
      console.log('✉️  Email enviado');
    } catch (err) {
      console.error('❌ Error enviando email:', err.message);
    }
  }

  res.json({ success: true, message: '¡Mensaje recibido! Te contactamos pronto.' });
});

// ── GET /api/contacts (protegido con clave) ──
app.get('/api/contacts', (req, res) => {
  const key = req.headers['x-admin-key'];
  if (key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  res.json({ total: contacts.length, contacts });
});

// ── Health check ────────────────────────
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', service: 'noxo-api', timestamp: new Date().toISOString() });
});

// ── Catch-all → frontend ────────────────
app.get('*', (_, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Arrancar servidor ───────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Noxo API corriendo en http://localhost:${PORT}`);
  console.log(`📄 Frontend en        http://localhost:${PORT}`);
  console.log(`🔍 Health check:      http://localhost:${PORT}/api/health\n`);
});
