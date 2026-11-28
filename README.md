# Mini Marketplace · ProductStore

Marketplace web de la Semana 15. Incluye catálogo con búsqueda y categorías, detalle de productos, registro e inicio de sesión, y administración protegida por rol.

## Estructura

- `frontend-marketplace`: Next.js 16, interfaz y rutas de sesión.
- `backend-marketplace`: Express, Sequelize y MySQL.
- `render.yaml`: configuración del backend en Render.
- `DEPLOYMENT.md`: variables necesarias y pasos de despliegue.

## Desarrollo local

1. Configura `backend-marketplace/.env` a partir de `.env.example`.
2. Configura `frontend-marketplace/.env.local` a partir de `.env.example`.
3. En cada carpeta ejecuta `npm ci` y `npm run dev`.

El backend escucha en el puerto 3001 y el frontend en el 3000. Las credenciales y secretos se configuran como variables de entorno; no se publican en este repositorio.
