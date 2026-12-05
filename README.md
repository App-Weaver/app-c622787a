# Brewprint

Custom coffee drink builder: save homemade syrup recipes, start from standard base drinks, dial in every ingredient by the gram, and see a proportional, physically ordered layer visualization of the drink.

## Stack

- Next.js App Router (Vercel defaults)
- Neon Postgres via `@neondatabase/serverless` (server-only `DATABASE_URL`)
- Neon Auth (`@neondatabase/auth`): email/password and Google (`signIn.social`)
- Server-side AI tasting notes via the App Generator inference endpoint

## Environment (server-only)

See `.env.example`: `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `APP_GENERATOR_AI_URL`, `APP_GENERATOR_AI_TOKEN`.

## Database migrations

App-owned migrations live in `src/db/migrations.mjs` and are tracked in the `app_migrations` table. They run during `npm run build` (when `DATABASE_URL` is set) and lazily on first database access at runtime. The managed `neon_auth` schema is never modified.

## Development

```bash
npm install
npm run dev
```
