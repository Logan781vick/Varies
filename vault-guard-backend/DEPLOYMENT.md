# Deployment guide (Render / Railway)

1) Provision a Postgres database on your chosen provider (Render, Railway, Supabase). Note the connection string (DATABASE_URL).

2) Create a new Web Service (Node) on Render or Railway and point the repo to this project folder.

3) Set environment variables from `.env.example` in the service settings, especially `DATABASE_URL`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and `CORS_ORIGINS`.

4) Add a startup command: `npm install && npm run start`.

5) For SSL: managed hosts (Render/Railway) provide HTTPS automatically. Ensure `NODE_ENV=production` and `DB_SSL=true` if required by the provider.

6) Run the SQL schema against your database (see `sql/schema.sql`). You can run via psql or the provider's db console.

7) After deployment, your API will be reachable over HTTPS at the assigned domain.

Notes on persistence: the DB is cloud-hosted and permanent unless you drop it. All tokens are stored hashed and entries persist until deleted by authenticated users.
