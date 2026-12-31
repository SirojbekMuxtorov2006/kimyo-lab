# Serverga joylash

## Talablar
- Docker, yoki Node.js 22.13 va undan yuqori.
- **Doimiy disk**: baza (SQLite) va yuklangan videolar `/data` papkasida turadi.
  Diski har safar tozalanadigan hosting (masalan, oddiy Vercel) to‘g‘ri kelmaydi.
- Faqat **bitta** server nusxasi (SQLite bir nechta nusxa orasida ulashilmaydi).
- HTTPS (domen oldida reverse proxy yoki hostingning o‘z SSL’i).

## Sozlamalar
`.env.example` faylidagi nomlar bo‘yicha serverda muhit o‘zgaruvchilarini kiriting.
Kalitlarni git’ga yozmang.

| O‘zgaruvchi | Nima uchun |
|---|---|
| `APP_URL`, `NEXT_PUBLIC_SITE_URL` | Sayt manzili, masalan `https://sizning-domen.uz` |
| `RESEND_API_KEY`, `MAIL_FROM` | Tasdiqlash va parol tiklash xatlari |
| `GEMINI_API_KEY` | AI ustoz |
| `ADMIN_EMAILS` | Admin pochtasi (o‘zingiz egalik qiladigan) |
| `TELEGRAM_*` | Telegram orqali kirish (ixtiyoriy) |

`EXPOSE_DEV_LINKS` serverda bo‘sh qolishi shart.

## Docker bilan
```bash
docker build -t fanxona --build-arg NEXT_PUBLIC_SITE_URL=https://sizning-domen.uz .
```
```bash
docker run -d --name fanxona --restart unless-stopped -p 3000:3000 --env-file .env.production -v fanxona-data:/data fanxona
```
`.env.production` faylini serverda o‘zingiz yarating. Uning ichiga `DATABASE_PATH` va
`VIDEO_DIR` yozmang — ular image’da tayyor. Qo‘shtirnoq ishlatmang.

## Docker’siz
```bash
npm ci
```
```bash
npm run build
```
```bash
npm run start
```

## Joylagandan keyin tekshirish
1. `/api/health` — `ok` qaytarishi kerak.
2. Ro‘yxatdan o‘ting va tasdiqlash xati kelishini tekshiring.
3. `/data` diskidan muntazam zaxira nusxa oling.
