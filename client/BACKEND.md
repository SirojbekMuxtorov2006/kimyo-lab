# MOLARYA UZ — Backend

The backend runs inside the Next.js app as route handlers (`src/app/api/**`).
Data lives in SQLite through Node's built-in `node:sqlite` (Node ≥ 22.5; no extra packages).
The database file and schema are created automatically on first request.

## Environment variables (all optional)

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `DATABASE_PATH` | `./data/molarya.db` | SQLite file location (`/data/` is git-ignored) |
| `APP_URL` | request origin | Base URL used in emailed links, e.g. `https://molarya.uz` |
| `ADMIN_EMAILS` | — | Comma-separated emails that get the `admin` role at registration |
| `RESEND_API_KEY` | — | Sends real email via Resend. Without it, emails are logged to the console + `email_outbox` table, and in development the link is shown on screen |
| `MAIL_FROM` | `Molarya <no-reply@molarya.uz>` | Sender address |
| `CONTACT_INBOX` | — | Contact-form messages are also emailed here |

## Endpoints

All responses are `{ ok: true, data }` or `{ ok: false, error: { code, details? } }`.

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| GET | `/api/health` | — | Health check (touches the DB) |
| POST | `/api/auth/register` | — | `{ fullName, email, password, role: student\|teacher, locale }` → creates user, signs in, sends verify link |
| POST | `/api/auth/login` | — | `{ email, password, remember }` |
| POST | `/api/auth/logout` | — | Ends the session |
| GET | `/api/auth/me` | — | Current user or `null` |
| POST | `/api/auth/verify-email` | — | `{ token }` |
| POST | `/api/auth/resend-verification` | user | Sends a new verify link |
| POST | `/api/auth/forgot-password` | — | `{ email, locale }` — same answer whether the account exists or not |
| POST | `/api/auth/reset-password` | — | `{ token, password }` — signs out all sessions |
| GET / PATCH / DELETE | `/api/me` | user | Profile + stats / update name, locale, password / delete account (password required) |
| GET / POST / DELETE | `/api/lab/journal` | user | Virtual-lab reaction journal |
| GET / POST | `/api/lab/results` | user | Virtual-lab experiment results (score, steps, mistakes) |
| POST | `/api/contact` | — | Contact form |
| POST | `/api/newsletter` | — | Newsletter subscription (idempotent) |
| GET | `/api/admin/overview` | admin | Counts, latest users, messages, subscribers |

## Security

- Passwords: scrypt (N=16384) with per-user salt, constant-time compare.
- Sessions: random 256-bit token in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production); only its SHA-256 is stored.
- Email/reset tokens: single-use, hashed, expire (48 h / 1 h).
- State-changing requests from a foreign `Origin` are rejected (CSRF).
- Per-IP rate limits on login, register, password reset, contact and newsletter.
- Input validated with zod on every endpoint.

## Deploying

SQLite needs a persistent disk, so deploy to a Node server or VPS (`npm run build && npm start`), or a
platform with a persistent volume, and point `DATABASE_PATH` at it. Serverless hosts with ephemeral
filesystems (e.g. Vercel) would lose data. On those, swap `src/server/db.ts` for a hosted database.
