# KimyoLab — Virtual Kimyo Laboratoriyasi

Zamonaviy AI kimyo ta'lim platformasi.

## Loyiha tuzilishi

```text
kimyo-lab/
├── client/   # Frontend — Next.js 16, React 19, Tailwind CSS v4, TypeScript
└── server/   # Backend  — FastAPI, SQLAlchemy 2.0, PostgreSQL, Alembic
```

## Ishga tushirish

### Frontend (`client/`)
```bash
cd client
npm install
npm run dev        # http://localhost:3000
```

### Backend (`server/`)
```bash
cd server
cp .env.example .env
docker compose up --build
# yoki mahalliy venv orqali:
# python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
# .venv/bin/uvicorn app.main:app --reload --port 8000
```
