# ProductStore: configuración y despliegue

## Variables locales

1. Copia `backend-marketplace/.env.example` como `backend-marketplace/.env` y agrega las credenciales MySQL de Clever Cloud.
2. Copia `frontend-marketplace/.env.example` como `frontend-marketplace/.env.local`.
3. `JWT_SECRET` debe tener al menos 32 caracteres y ser idéntico en ambos proyectos. En local, si se deja vacío, las dos aplicaciones usan una clave solo de desarrollo.
4. Para habilitar una cuenta administradora, configura `ADMIN_EMAIL` y `ADMIN_PASSWORD` en el backend. Al iniciar, esa cuenta queda con rol `ADMIN`; el registro público solo crea `CUSTOMER`.

## Render

El archivo `render.yaml` configura el backend desde `backend-marketplace`, usa `npm ci` y `npm start`, y verifica `/api/health`. Al crear el servicio, Render solicitará las variables marcadas `sync: false`: copia las cinco variables de Clever Cloud, `JWT_SECRET`, `FRONTEND_URL` y las credenciales iniciales de administrador. No guardes esos valores en el repositorio.

El arranque ejecuta migraciones idempotentes: crea `users` y `categories`, agrega `CategoryId` y `ImageUrl` si faltan, y agrega las categorías iniciales. No ejecuta `sync({ alter: true })`.

## Vercel

Importa el repositorio como un proyecto independiente de Vercel y selecciona `frontend-marketplace` como **Root Directory**. Configura `BACKEND_URL` con la URL pública del backend de Render terminada en `/api`, y configura el mismo `JWT_SECRET` usado por el backend. Para publicar cambios del monorepo, conserva el directorio raíz de este proyecto.

Después de conocer la URL de Vercel, establece en Render `FRONTEND_URL` con el origen de producción (sin ruta) y, opcionalmente, `FRONTEND_URLS` con los orígenes adicionales permitidos separados por coma.

## Roles y rutas

- `CUSTOMER`: `/` y `/products/[id]`.
- `ADMIN`: `/`, `/products/[id]` y `/admin`.
- `/login` y `/register` permanecen públicas. El registro siempre crea clientes.
- El frontend valida la sesión con `src/proxy.ts` (en Next.js 16, reemplaza la convención antigua `middleware.ts`); la API vuelve a validar JWT y rol en cada ruta protegida.
