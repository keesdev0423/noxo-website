# Noxo — Web Completa

> Your problem, our code, real solutions.

## Estructura del proyecto

```
noxo/
├── frontend/
│   └── index.html        ← Landing page completa
└── backend/
    ├── server.js          ← API Node.js + Express
    ├── package.json
    ├── .env.example       ← Copiar como .env
    └── README.md
```

---

## 🚀 Cómo correr el proyecto

### 1. Instalar dependencias

```bash
cd backend
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Edita .env con tus valores
```

### 3. Correr en desarrollo

```bash
npm run dev
```

Abre http://localhost:3000 — verás la landing page de Noxo.

---

## 📡 Endpoints API

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/contact | Recibe formulario de contacto |
| GET | /api/contacts | Lista todos los contactos (requiere ADMIN_KEY) |
| GET | /api/health | Estado del servidor |

### Ejemplo: consultar contactos

```bash
curl http://localhost:3000/api/contacts \
  -H "x-admin-key: tu_clave_admin"
```

---

## 🛠️ Próximos pasos sugeridos

### Base de datos real
Reemplaza el array `contacts[]` en `server.js` por:
- **PostgreSQL** con `pg` o Prisma
- **MongoDB** con Mongoose
- **Supabase** (PostgreSQL + API lista)

### Autenticación
Agrega JWT para proteger rutas admin:
```bash
npm install jsonwebtoken bcryptjs
```

### Deploy
- **Frontend**: Vercel, Netlify (gratis)
- **Backend**: Railway, Render, Fly.io (gratis tier)
- **Dominio**: noxo.io → apunta a tu servidor

### Email mejorado
Usa **Resend** o **SendGrid** en lugar de nodemailer directo para mejor entregabilidad.

---

## 🎨 Colores de marca

| Color | Hex | Uso |
|-------|-----|-----|
| Púrpura principal | `#4C43C0` | CTAs, logo, acentos |
| Púrpura medio | `#7F77DD` | Texto de acento, hover |
| Púrpura claro | `#EEEDFE` | Fondos sutiles |
| Oscuro principal | `#0d0c14` | Fondo hero |
| Oscuro 2 | `#13111e` | Secciones alternas |

---

Hecho con 💜 por el equipo Noxo.
