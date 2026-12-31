# Kimyo-Lab Backend (FastAPI + PostgreSQL + Google OAuth + Telegram Bot)

O‘zbekiston uchun zamonaviy AI Kimyo Ta'lim platformasining production-ready backend xizmati.

## Texnologiyalar
- **FastAPI** (async), **SQLAlchemy 2.0**, **PostgreSQL**, **Alembic**, **Pydantic v2**
- **Argon2id** parol xeshlash, **JWT** (Access + Refresh Token Rotation + Reuse Detection)
- **Google OAuth 2.0** (PKCE + State + ID Token tekshiruvi)
- **Telegram Bot API (`@KimyoLabBot`)** (HMAC-SHA256 Login Widget tekshiruvi + Webhook + Notification)
- **Deterministic Python Chemistry Engine** (Molar massa, Stexiometriya, Gaz qonunlari, pH, Gaussian RREF Tenglama balanslagich)
- **Payments** (Click MD5, Payme Basic Auth, Uzum HMAC-SHA256)
- **Docker Compose + Nginx + Pytest**

## Ishga tushirish (Docker)
```bash
cp .env.example .env
# .env ichiga Google, Telegram, AI va Payment kalitlarini kiriting
docker compose up --build
```
Swagger / OpenAPI hujjatlari: `http://localhost:8000/docs`

## Mahalliy ishga tushirish (Python venv)
```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m app.database.seed
.venv/bin/uvicorn app.main:app --reload --port 8000
```

## Database Backup & Restore (PostgreSQL)
```bash
# Backup
pg_dump -U kimyolab -h localhost kimyolab > backup_$(date +%F).sql
# Restore
psql -U kimyolab -h localhost kimyolab < backup_YYYY-MM-DD.sql
```

## Testlar
```bash
.venv/bin/pytest -v
```
