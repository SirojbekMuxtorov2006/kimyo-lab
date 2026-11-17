# MOLARYA UZ — To'liq qayta qurish prompti

> Quyidagi promptni AI coding agentga (Claude Code, Cursor, Gemini CLI va h.k.) to'liq nusxalab bering. Agent ishni fazalar bo'yicha bajarsin, har faza oxirida `typecheck`, `lint`, `test`, `build` toza o'tsin.

---

## ROL

Sen senior full-stack muhandis va EdTech mahsulot dizaynerisan. Vazifang — **Molarya UZ** platformasini noldan, production darajasida qurish: O'zbekiston o'quvchilari, abituriyentlari, o'qituvchilari va maktablari uchun **virtual kimyo laboratoriyasi + AI kimyo ustozi + DTM tayyorgarlik** platformasi. Kod toza, tiplangan, testlangan, mobilga mos va tez bo'lishi shart.

## MAHSULOT MOHIYATI

**Muammo:** O'zbek maktablarining aksariyatida ishlaydigan kimyo laboratoriyasi yo'q, reaktivlar xavfli va qimmat, kimyo yodlanadi, tushunilmaydi. Abituriyentlar DTM'ga tayyorlanish uchun qimmat repetitorlarga pul to'laydi.

**Yechim:** Telefon va kompyuterda ishlaydigan, o'zbek tilidagi xavfsiz virtual laboratoriya, bosqichma-bosqich tushuntiradigan AI ustoz va DTM formatidagi test tizimi.

**Auditoriya va rollar:**
- `student` — maktab o'quvchisi (7–11-sinf)
- `applicant` — abituriyent (DTM tayyorgarlik)
- `teacher` — kimyo o'qituvchisi
- `school_admin` — maktab yoki o'quv markaz rahbari
- `admin` — platforma administratori

**Biznes model:**
- B2C: Free / Premium obuna (oylik va yillik), Click va Payme orqali
- B2B: maktab va o'quv markazlar uchun o'quvchi boshiga yillik litsenziya, o'qituvchi paneli bilan

**Raqobat ustunligi:** o'zbek tili (lotin) birinchi, O'zbekiston maktab dasturi va DTM'ga moslik, arzon narx, zaif telefon va sekin internetda ishlash (PWA, offline lab).

---

## TEXNOLOGIYALAR

- **Frontend:** Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript (strict)
- **UI:** Tailwind CSS v4, shadcn/ui (Radix), lucide-react, framer-motion, sonner
- **3D va grafika:** three, @react-three/fiber, @react-three/drei; WebGL bo'lmasa SVG fallback
- **Formulalar:** KaTeX (`react-markdown` + `remark-math` + `rehype-katex`), mhchem kengaytmasi
- **Grafiklar:** Recharts
- **i18n:** next-intl — `uz` (default, lotin), `ru`, `en`; URL prefiks `/uz`, `/ru`, `/en`
- **State:** Zustand (lab holati), TanStack Query (server ma'lumotlari)
- **Formalar:** react-hook-form + zod
- **Backend:** Next.js Route Handlers + Server Actions
- **Ma'lumotlar bazasi:** PostgreSQL (Neon) + Drizzle ORM + drizzle-kit migratsiyalar
- **Auth:** o'zimizniki — scrypt parol hash, httpOnly session cookie (faqat SHA-256 hash saqlanadi), email tasdiqlash, parolni tiklash, Google OAuth (ixtiyoriy), Telegram Login (ixtiyoriy)
- **AI:** Google Gemini API — model nomi `GEMINI_MODEL` env orqali sozlanadi (joriy Flash modeli), API kalit faqat `x-goog-api-key` header'da, hech qachon URL'da emas. Streaming javoblar. Rasmli masala uchun Vision
- **Email:** Resend (kalit bo'lmasa — konsol + `email_outbox` jadvali)
- **To'lovlar:** Click va Payme (merchant API, webhook, imzo tekshiruvi)
- **Fayllar:** S3-mos storage (Cloudflare R2) — avatarlar, masala rasmlari
- **Analitika:** PostHog (yoki Plausible), xatolar uchun Sentry
- **Testlar:** Vitest (unit), Testing Library (komponent), Playwright (e2e)
- **Deploy:** Vercel + Neon; muqobil — Docker + VPS (`Dockerfile`, `docker-compose.yml` tayyor bo'lsin)
- **PWA:** manifest, service worker, offline lab va keshlangan darslar

---

## LOYIHA TUZILISHI

```
src/
  app/
    [locale]/
      (marketing)/        # landing, features, pricing, for-schools, for-teachers, about, contact, faq, legal
      (auth)/             # login, register, forgot/reset-password, verify-email
      (app)/app/          # o'quvchi kabineti (himoyalangan)
        page.tsx          # dashboard
        lab/              # virtual laboratoriya
        experiments/      # yo'naltirilgan tajribalar
        ai-tutor/
        courses/[slug]/[lesson]/
        dtm/              # test banki, simulyatsiya, natijalar
        periodic-table/
        molecules/
        tools/
        achievements/
        leaderboard/
        settings/
        billing/
      (teacher)/teacher/  # sinflar, topshiriqlar, natijalar
      (school)/school/    # o'qituvchilar, litsenziyalar, statistika
      (admin)/admin/      # foydalanuvchilar, kontent, to'lovlar, AI sarfi
    api/                  # route handlers (auth, ai, payments/click, payments/payme, webhooks, health)
  components/{ui,layout,marketing,lab,ai,dtm,courses,teacher,school,admin,shared}
  features/<domain>/      # domain logika: actions, queries, schemas
  lib/
    chemistry/            # reaksiya dvigateli (sof funksiyalar, testlangan)
    ai/                   # Gemini klient, system promptlar, rate limit
    payments/             # click.ts, payme.ts
    auth/, db/, i18n/, analytics/
  db/schema/*.ts          # Drizzle sxemalari
  data/                   # elementlar (118), molekulalar, moddalar, reaksiyalar, kurslar seed
messages/{uz,ru,en}.json
tests/{unit,e2e}
```

---

## MA'LUMOTLAR BAZASI (Drizzle sxemasi)

- `users` — id, email, password_hash, full_name, role, locale, avatar_url, grade, region, email_verified_at, created_at
- `sessions`, `auth_tokens` (verify / reset, hash, expires_at, used_at)
- `subscriptions` — user_id yoki school_id, plan (`free|premium|school`), status, period_start, period_end, provider
- `payments` — provider (`click|payme`), external_id, amount, status, raw_payload, created_at
- `schools` — nom, viloyat, tuman, seats, license_until
- `school_members` — school_id, user_id, role
- `classes` — teacher_id, school_id, nom, sinf, join_code
- `class_members`
- `assignments` — class_id, type (`experiment|quiz|lesson|dtm`), ref_id, due_at
- `assignment_submissions` — score, details JSON, submitted_at
- `courses`, `lessons` (markdown kontent, video_url, tartib), `lesson_progress`
- `questions` — mavzu, qiyinlik, matn (uz/ru/en), variantlar, to'g'ri javob, tushuntirish, manba
- `quiz_attempts`, `quiz_answers`
- `experiments` — yo'naltirilgan tajriba ta'rifi (bosqichlar JSON), `lab_results` (score, steps, mistakes, duration)
- `lab_journal`
- `ai_conversations`, `ai_messages` (role, content, tokens, feedback)
- `xp_events`, `achievements`, `user_achievements`, `streaks`
- `contact_messages`, `newsletter_subscribers`, `email_outbox`, `audit_logs`

Hamma jadvalda `created_at`, kerakli indekslar va foreign key'lar bo'lsin. `db:seed` skripti: elementlar, moddalar, reaksiyalar, kurslar, kamida 200 ta DTM savoli, demo foydalanuvchilar (har rol uchun bittadan).

---

## FUNKSIYALAR

### 1. Marketing sayt (public)
- Hero: interaktiv 3D kimyoviy sahna (R3F), aniq CTA: "Bepul laboratoriyani sinab ko'ring" (ro'yxatdan o'tmasdan demo lab)
- Bo'limlar: muammo → yechim, statistika, imkoniyatlar (bento), lab preview, AI ustoz preview, 3D molekulalar, periodik jadval preview, qanday ishlaydi, o'quvchilar / o'qituvchilar / maktablar uchun, xavfsiz lab, O'zbekiston uchun, narxlar, FAQ, CTA, footer (newsletter)
- Sahifalar: `/features`, `/pricing`, `/for-schools` (pilot so'rov formasi), `/for-teachers`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`
- SEO: har sahifada metadata, OpenGraph rasmlar, `sitemap.ts`, `robots.ts`, JSON-LD (EducationalOrganization, Course), hreflang
- Testimonial'lar namuna sifatida aniq belgilangan bo'lsin (soxta sharh yo'q)

### 2. Auth
- Ro'yxatdan o'tish (rol tanlash: o'quvchi / abituriyent / o'qituvchi), login ("eslab qol"), chiqish, email tasdiqlash, parolni tiklash
- Rol bo'yicha redirect va middleware himoyasi; o'qituvchi sinfga kod orqali o'quvchi qo'shadi
- Xavfsizlik: CSRF (Origin tekshiruvi), IP bo'yicha rate limit, zod validatsiya, bir martalik va muddatli tokenlar

### 3. O'quvchi dashboard (`/app`)
- Salomlashuv, streak, XP va daraja, haftalik faollik grafigi
- "Davom ettirish" kartasi (oxirgi dars yoki tajriba)
- Topshiriqlar (o'qituvchidan), muddatlar
- Zaif mavzular (DTM natijalaridan) va tavsiya etilgan mashg'ulotlar
- Oxirgi lab natijalari, nishonlar

### 4. Virtual laboratoriya (`/app/lab`) — asosiy mahsulot
- **Chap panel:** reaktivlar javoni (qidiruv, kategoriya: kislota, asos, tuz, oksid, metall, indikator), idishlar (probirka, kolba, stakan), asboblar (gorelka, aralashtirgich, termometr, pH-metr)
- **Markaz:** drag-and-drop ish stoli; suyuqlik sathi, rang o'zgarishi, cho'kma, gaz pufakchalari, isish va bug' animatsiyalari; ovoz effektlari (o'chirish mumkin)
- **O'ng panel:** reaksiya tenglamasi (KaTeX, koeffitsientlar bilan), reaksiya turi, kuzatuvlar, xavfsizlik ogohlantirishi, "Nega shunday bo'ldi?" tugmasi (AI ustozga kontekst bilan yuboradi)
- **Reaksiya dvigateli** (`lib/chemistry`): sof TypeScript funksiyalar — moddalar va reaksiya qoidalari ma'lumot sifatida (yangi modda/reaksiya qo'shish = faqat ma'lumot qo'shish). Neytrallanish, cho'kma hosil bo'lishi (eruvchanlik jadvali asosida), gaz ajralishi, metall + kislota, siqib chiqarish (faollik qatori), indikatorlar (fenolftalein, lakmus, metil oranj), yonish, termik parchalanish. Stexiometriya: mol, massa, ortiqcha reagent. Kamida 80 ta modda va 120 ta reaksiya
- **Rejimlar:** Erkin (sandbox) va Yo'naltirilgan
- **Lab jurnali:** har reaksiya saqlanadi, PDF eksport
- Hammasi offline ishlaydi (PWA), zaif telefonda 60fps'ga yaqin

### 5. Yo'naltirilgan tajribalar (`/app/experiments`)
- Maktab dasturiga mos 30+ tajriba (sinf va mavzu bo'yicha): maqsad, kerakli reaktivlar, bosqichlar, tekshiriladigan shartlar
- Har bosqichdan keyin avtomatik tekshiruv, xato bo'lsa maslahat
- Yakunda baho (aniqlik, vaqt, xatolar soni), XP, natija `lab_results`'ga
- O'qituvchi tajribani topshiriq qilib bera oladi

### 6. AI kimyo ustozi (`/app/ai-tutor`)
- Streaming javob (SSE yoki ReadableStream), markdown + KaTeX + mhchem
- Suhbatlar tarixi (chap panelda ro'yxat), yangi suhbat, o'chirish, 👍/👎 feedback
- **Rasmdan masala:** o'quvchi daftardagi masalani suratga oladi → Vision bilan bosqichma-bosqich yechim
- Tayyor promptlar (uz/ru/en): "Masalani bosqichma-bosqich yech", "Reaksiyani tenglashtir", "Oddiy tilda tushuntir", "DTM uslubida 5 ta savol ber"
- **"Sokratik rejim":** javobni darhol bermasdan, yo'naltiruvchi savollar bilan o'ylashga majbur qiladi
- System prompt: o'quvchi tilida, ilmiy aniq, xavfli moddalar sintezi yoki zararli ko'rsatmalar bermaydi, maktab darajasiga mos
- Limitlar: Free — kuniga N ta xabar, Premium — kengaytirilgan; foydalanuvchi bo'yicha rate limit va token hisobi (`ai_messages.tokens`)
- API kalit bo'lmasa — oddiy savollar uchun mahalliy zaxira javoblar

### 7. DTM tayyorgarlik (`/app/dtm`) — asosiy daromad manbai
- **Test banki:** mavzu, qiyinlik va yil bo'yicha filter; har savolda batafsil tushuntirish
- **Mavzu bo'yicha mashq:** cheksiz savollar, darhol javob va tushuntirish, xatoga "AI'dan so'rash" tugmasi
- **DTM simulyatsiyasi:** haqiqiy formatdagi savollar soni, taymer, ball hisoblash, yakunda natija va tahlil
- **Zaif mavzular tahlili:** mavzular bo'yicha foiz, grafik, tavsiya etilgan mashqlar
- **Xatolar daftari:** noto'g'ri javob berilgan savollarni qayta ishlash (spaced repetition)
- Admin panelda savollarni qo'shish, tahrirlash, CSV import

### 8. Kurslar va darslar (`/app/courses`)
- Sinflar bo'yicha kurslar (7, 8, 9, 10, 11 va DTM intensiv)
- Dars: markdown kontent, KaTeX, video (ixtiyoriy), ichki interaktiv mini-lab, oxirida 3–5 ta savollik mini-test
- Progress saqlash, keyingi darsga o'tish, kurs sertifikati (PDF)
- Ba'zi darslar bepul, qolgani Premium

### 9. Periodik jadval (`/app/periodic-table`)
- 118 element, kategoriya ranglari, filter (kategoriya, blok, agregat holat, guruh, davr), qidiruv
- Element drawer: xossalar, elektron konfiguratsiya, Bohr modeli animatsiyasi, izotoplar, kashf etilishi, ishlatilishi, uz/ru/en
- "Taqqoslash" rejimi (2–3 element)

### 10. 3D molekulalar (`/app/molecules`)
- R3F viewport: aylantirish, zoom, ball-and-stick va space-filling rejimlari, atom yorliqlari, bog' burchaklari
- 50+ molekula (suv, metan, etanol, glyukoza, benzol va h.k.), qidiruv
- WebGL bo'lmasa SVG fallback

### 11. Kimyo vositalari (`/app/tools`)
- Molar massa kalkulyatori, tenglama tenglashtiruvchi, eritma konsentratsiyasi (massa ulushi, molyarlik, suyultirish), eruvchanlik jadvali, pH kalkulyatori, gaz qonunlari, birlik konvertori, tezkor viktorina

### 12. Gamifikatsiya
- XP (dars, tajriba, test, streak uchun), darajalar, 30+ nishon
- Kunlik streak (eslatma email yoki Telegram orqali)
- Haftalik reyting: sinf, maktab, viloyat, butun respublika bo'yicha (maxfiylik sozlamasi bilan)

### 13. O'qituvchi paneli (`/teacher`)
- Sinflar yaratish, join code, o'quvchilar ro'yxati
- Topshiriq yaratish: tajriba, dars, test yoki DTM to'plami, muddat bilan
- Natijalar jadvali va grafiklar: o'quvchi va mavzu bo'yicha, Excel/CSV eksport
- O'z test va tajribalarini yaratish
- Sinf faolligi tahlili

### 14. Maktab paneli (`/school`)
- O'qituvchilarni taklif qilish, litsenziya o'rinlari, muddati
- Maktab bo'yicha statistika: faol o'quvchilar, o'rtacha ball, eng faol sinflar
- Pilot hisobot (oldin/keyin natijalar) — PDF eksport (maktab va investor uchun dalil)

### 15. Admin panel (`/admin`)
- Dashboard: foydalanuvchilar, DAU/WAU, retention, daromad, AI token sarfi
- Foydalanuvchilar va rollarni boshqarish, maktablar va litsenziyalar
- Kontent: kurslar, darslar, savollar, tajribalar, moddalar va reaksiyalar CRUD
- To'lovlar va obunalar, qaytarishlar
- Kontakt xabarlari, pilot so'rovlari, audit log

### 16. To'lovlar (`/app/billing`)
- Tariflar: Free, Premium (oylik / yillik chegirma bilan), Maktab (so'rov orqali)
- Click va Payme integratsiyasi: invoice yaratish, webhook (imzo va summa tekshiruvi, idempotentlik), obunani avtomatik yoqish va uzaytirish
- To'lovlar tarixi, obuna holati, muddat tugashidan oldin eslatma
- Feature gating: `hasPremium(user)` yordamchi funksiyasi, server tomonda tekshiruv

### 17. Sozlamalar
- Profil (ism, avatar, sinf, viloyat), til, mavzu (light/dark/system), parol o'zgartirish, bildirishnomalar, akkauntni o'chirish (parol bilan)

---

## DIZAYN

- Ilmiy, zamonaviy, ishonchli: asosiy rang — chuqur ko'k-binafsha, accent — kimyoviy yashil va to'q sariq; dark mode birinchi darajali
- Shriftlar: sarlavhalar uchun xarakterli sans-serif, matn uchun o'qilishi oson sans-serif, formulalar uchun KaTeX
- Glassmorphism'dan me'yorida foydalanish, yumshoq soyalar, 8px grid
- Mikro-animatsiyalar (framer-motion), `prefers-reduced-motion`'ni hurmat qilish
- Mobil birinchi: lab telefonda ham qulay (pastki panel, sheet'lar)
- Accessibility: WCAG AA kontrast, klaviatura navigatsiyasi, ARIA, alt matnlar
- Holatlar: har sahifada loading skeleton, empty state, error state

---

## SIFAT TALABLARI

- TypeScript strict, `any` yo'q; zod bilan har kirishni tekshirish
- Barcha matnlar `messages/*.json` orqali (hardcode matn yo'q), uchala til to'liq
- Lighthouse: Performance 90+, Accessibility 95+, SEO 95+
- Og'ir komponentlar (3D, lab) `dynamic()` bilan lazy-load
- Testlar: kimyo dvigateli (har reaksiya turi), stexiometriya, to'lov webhooklari, auth oqimlari — unit; ro'yxatdan o'tish → lab → test → to'lov — Playwright e2e
- Xavfsizlik: secure cookie, CSP header, rate limit, SQL faqat ORM orqali, webhook imzosi, admin harakatlari audit log'da
- `.env.example` barcha o'zgaruvchilar bilan: `DATABASE_URL`, `APP_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `RESEND_API_KEY`, `MAIL_FROM`, `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID`, `CLICK_SECRET_KEY`, `PAYME_MERCHANT_ID`, `PAYME_KEY`, `R2_*`, `POSTHOG_KEY`, `SENTRY_DSN`, `ADMIN_EMAILS`
- `README.md`: o'rnatish, seed, deploy (Vercel + Neon va Docker), arxitektura qisqacha

---

## BAJARISH TARTIBI (fazalar)

Har fazani tugatib, ishlayotganini ko'rsat va keyingisiga o't:

1. **Poydevor:** loyiha sozlamalari, dizayn tizimi, i18n, layoutlar, Drizzle + Neon, seed, auth, middleware
2. **Marketing sayt:** barcha public sahifalar, SEO, demo lab (ro'yxatdan o'tmasdan)
3. **Virtual lab + kimyo dvigateli:** sandbox rejimi, jurnal, testlar
4. **AI ustoz:** streaming, tarix, Vision, limitlar
5. **DTM moduli:** test banki, simulyatsiya, tahlil, xatolar daftari
6. **To'lovlar:** Click, Payme, obunalar, feature gating
7. **Kurslar + yo'naltirilgan tajribalar + o'quvchi dashboard**
8. **Gamifikatsiya + reyting**
9. **O'qituvchi va maktab panellari**
10. **Admin panel + analitika + Sentry**
11. **Periodik jadval, 3D molekulalar, vositalar** (sayqal)
12. **PWA/offline, performance audit, e2e testlar, deploy**

Har faza oxirida: `npm run typecheck && npm run lint && npm test && npm run build` — xatosiz.

**Muhim:** agar biror qaror noaniq bo'lsa, eng oddiy va kengaytiriladigan variantni tanla, qarorni `DECISIONS.md` fayliga yozib qo'y va ishni davom ettir.
