# Deployment

## Install

Use `pnpm install` from the repository root. The root `postinstall` script generates the Prisma client automatically.

## Build

Use `pnpm build` from the repository root.

## Test

Use `pnpm test` from the repository root.

## Vercel

Deploy the frontend workspace `apps/frontend`.

Required environment variables:

- `NEXT_PUBLIC_API_URL=https://<your-backend-domain>/api`
- `BACKEND_INTERNAL_URL=https://<your-backend-domain>/api`
- `NEXT_PUBLIC_SITE_URL=https://<your-frontend-domain>`

Recommended Vercel settings:

- Framework preset: `Next.js`
- Install command: `pnpm install`
- Build command: `pnpm --filter @lyn/frontend build`

## Railway

Deploy the backend workspace and database.

Required environment variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `CORS_ORIGIN=https://<your-frontend-domain>`
- `FRONTEND_URL=https://<your-frontend-domain>`
- `WHATSAPP_NUMBER`

Optional hardening variables:

- `DATABASE_CONNECT_RETRIES=5`
- `DATABASE_CONNECT_RETRY_DELAY_MS=3000`
- `PAYMENT_SIMULATION_MODE=false`
- `PAYMENT_SIMULATION_AUTO_CAPTURE=false`

Recommended Railway settings:

- Start command: `pnpm --filter @lyn/backend start`
- Build command: `pnpm --filter @lyn/backend build`
- Migration command: `pnpm db:deploy`

## Release Order

1. Provision PostgreSQL and set `DATABASE_URL`.
2. Run `pnpm db:deploy`.
3. Deploy the backend and verify `/api/products`.
4. Deploy the frontend with `NEXT_PUBLIC_API_URL` and `BACKEND_INTERNAL_URL`.
