# App Control de Gastos

## 1. Base de datos
- **Base nueva:** correr `backend/database/schema.sql`
- **Base ya creada:** correr una sola vez `backend/database/migracion_001.sql`
  (agrega `categorias.tipo`, carga ARS/USD e índices)

> Si `pnpm dev` tira `Cannot find package 'rolldown'` (o cualquier paquete), borrá la carpeta
> `node_modules` y corré `pnpm install` de nuevo. Pasa cuando el proyecto se instaló en otra
> carpeta y después se movió/renombró: pnpm guarda rutas absolutas a la carpeta vieja.

## 2. Backend (`/backend`)
Agregar al `.env` (ver `.env.example`):
```
PORT=3001
JWT_SECRET=un_texto_largo_y_aleatorio
```
```
pnpm dev      # node --watch index.js (se reinicia solo al guardar)
```

## 3. Frontend (`/frontend`)
```
pnpm dev      # http://localhost:5173
```
Si la API no está en `http://localhost:3001/api`, crear `frontend/.env` con `VITE_API_URL=...`

## Endpoints (todos bajo /api, con `Authorization: Bearer <token>` salvo auth)
| Método | Ruta | Descripción |
|---|---|---|
| POST | /auth/register, /auth/login | Devuelven `{ token, usuario }` |
| GET | /auth/me | Usuario logueado |
| GET | /monedas | ARS / USD |
| GET/POST/PUT/DELETE | /categorias | `?tipo=GASTO\|INGRESO` |
| GET | /gastos | Filtros: `desde, hasta, categoria_id, moneda_id, q, en_cuotas=si\|no, estado_pago=pendiente\|pagado` |
| GET/POST/PUT/DELETE | /gastos/:id | Alta/edición regenera las cuotas |
| PATCH | /cuotas/estado | `{ ids: [..], pagada: true\|false, fecha_pago? }` |
| GET/POST/PUT/DELETE | /ingresos | `?mes=YYYY-MM&moneda_id=` |
| POST | /ingresos/copiar-mes | `{ desde_mes, hacia_mes }` |
| GET | /reportes/por-categoria | `?moneda_id=&desde=&hasta=` |
| GET | /reportes/evolucion | `?moneda_id=&meses=6` |
| GET | /reportes/conciliacion | `?mes=YYYY-MM` |


## Capturas

| Resumen | Conciliación |
|---|---|
| ![Resumen](docs/screenshots/02-resumen.png) | ![Conciliación](docs/screenshots/06-conciliacion.png) |

| Gastos y filtros | Plan de cuotas |
|---|---|
| ![Gastos](docs/screenshots/03-gastos-filtros.png) | ![Cuotas](docs/screenshots/04-detalle-cuotas.png) |