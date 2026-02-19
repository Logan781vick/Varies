
# VAULT-GUARD-BACKEND

Secure Node.js + Express backend for Teller system. Uses PostgreSQL for persistent storage and includes JWT auth, refresh tokens, role-based access, and secure middleware.

API Endpoints
- POST /api/register — register new user
- POST /api/login — login (returns access token, sets refresh token cookie)
- POST /api/logout — logout (clears refresh token)
- POST /api/refresh — exchange refresh token for new access token
- GET /api/profile — get authenticated user profile

Teller endpoints (require `Authorization: Bearer <accessToken>`)
- POST /api/teller/create — create teller record (body: `tellerType` = 'teller1'|'teller2', `data` = JSON)
- GET /api/teller/all?tellerType=teller1 — get records (admin sees all)
- PUT /api/teller/update/:id — update record (body: `data`)
- DELETE /api/teller/delete/:id?tellerType=teller1 — delete record

Database
- See `sql/schema.sql` for schema and table creation scripts. Run these once against your PostgreSQL instance.

Connecting the frontend (Lovable)
- Use environment variable `CORS_ORIGINS` to allow your frontend domain.
- Authenticate: POST `/api/login` with JSON `{ email, password }` → response contains `accessToken` (JWT). Store the access token in memory (never localStorage). The refresh token is sent as a secure HttpOnly cookie.
- For authenticated requests, include header: `Authorization: Bearer <accessToken>`.
- When access token expires, call `POST /api/refresh` (cookie sent automatically) to obtain a new access token.

Deployment
- See `DEPLOYMENT.md` for Render or Railway steps. Both provide HTTPS and managed Postgres options.

