# Loyiha rejasi (2026-yil 22-dekabr holati)

## 1. Qisqa xulosa

O'qituvchi va o'quvchi uchun brauzerda ishlaydigan fizika, kimyo va biologiya laboratoriyasi.
Mahsulot ko'rsatishga tayyor. Hali yo'q narsa: foydalanuvchi, pilot natijasi va ishlaydigan to'lov.

## 2. Hozir nima haqiqiy, nima yo'q

| Qism | Holat |
|---|---|
| Kimyo laboratoriyasi | Ishlaydi. Matnlari faqat o'zbekcha |
| Fizika va biologiya (8 tajriba, 24 savol) | Ishlaydi, o'qituvchi hali tekshirmagan |
| Ro'yxatdan o'tish, kirish, natija saqlash | Ishlaydi |
| Telegram orqali kirish | Kod tayyor, haqiqiy bot bilan sinalmagan |
| Sinf, tajriba topshirig'i, bajarganlar hisoboti, CSV | Ishlaydi (brauzerda sinaldi) |
| Xavfsizlik | Asosiy teshiklar yopildi; mustaqil audit qilinmagan |
| AI ustoz | `GEMINI_API_KEY` kerak; kalitsiz "ulanmagan" deydi |
| To'lov | Yo'q; saytda "tez kunda" deb yozilgan |
| Pullik va bepul tarif farqi | Yo'q, hammasi ochiq |
| Kurslar | Namuna (6 ta kurs kartasi) |
| `server/` (FastAPI) | Ikkinchi backend. Sayt asosan `client/` ichidagi API bilan ishlaydi |

## 3. Demodan oldin shart (1-hafta)

1. AI ustozga haqiqiy kalit ulash.
2. `APP_URL` va email xizmatini (Resend) sozlash.
3. Nom tanlash va bosh sahifa matnlarini moslash: "KimyoLab" fizika va biologiyani qamramaydi (masalan, VirtLab). Nomni band emasligini tekshiring.
4. Kodni git'ga saqlash.
5. Bir kimyo, bir fizika, bir biologiya o'qituvchisiga tajribalarni tekshirtirish.

## 4. Muammo, yechim, MVP

**Muammo.** Maktablarda laboratoriya jihozi va reaktiv yetishmaydi, ayrim tajribalar xavfli. O'quvchi tajribani o'zi qilmay, faqat nazariya o'qiydi.
*Buni raqam bilan isbotlang: 10 ta o'qituvchidan "bu chorakda nechta laboratoriya ishi o'tkazildi?" deb so'rang.*

**Yechim.** Telefon yoki kompyuterda o'zbek tilida tajriba: o'quvchi o'zi bajaradi, xato qilsa sababini ko'radi, o'qituvchi natijani ko'radi.

**MVP (birinchi versiya) faqat shu:**
- Bitta fan (kimyo), 7–9-sinf darsligidagi 8–10 ta laboratoriya ishi.
- O'qituvchi sinf ochadi, o'quvchi kod bilan qo'shiladi.
- O'qituvchi tajriba topshiradi va kim bajarganini, necha ball olganini ko'radi.
- Kirish: Telegram.

Fizika va biologiya demoda "keyingi bosqich tayyor" sifatida ko'rsatiladi. Pilotda fokus bitta.

## 5. Qo'shiladigan funksiyalar

**Hozir (pilot uchun)**
1. Darslik bo'yicha tajribalar ro'yxati: sinf, mavzu, sahifa.
2. Topshiriq berish va o'qituvchi hisoboti (Excel yuklab olish bilan).
3. Tajriba hisoboti: maqsad, o'lchovlar, xulosa; PDF.
4. Telegram bot xabarlari: yangi topshiriq, natija.
5. Sekin internet: 3D yuklanishini tezlashtirish, arzon telefonda sinash.

**Keyin (pilot natijasidan so'ng)**
- To'lov (Click yoki Payme, bittasidan boshlang).
- Fizika va biologiyani darslik bo'yicha kengaytirish.
- Rus tilida to'liq kimyo laboratoriyasi.
- Oflayn rejim.

**Hozircha qilmang**
- Mobil ilova, VR, yangi AI rejimlar, kurs videolari, ikkinchi backendni rivojlantirish.

## 6. Bosqichlar

| Muddat | Ish | Tayyor mezoni |
|---|---|---|
| 23–31 dekabr | 3-bo'limdagi tuzatishlar | Demo 5 daqiqada xatosiz o'tadi |
| Yanvar, 1–2-hafta | 10 o'qituvchi bilan suhbat, 2–3 maktab topish, serverga joylash | 2 ta rozilik |
| Yanvar, 3-haftadan fevral oxirigacha | Pilot | 100+ o'quvchi, har biri 3+ tajriba |
| Mart | Natijani o'lchash, hisobot, grant arizasi | Oldin/keyin test farqi |
| Aprel–may | To'lov sinovi | Kamida 1 ta pul to'lagan muassasa |

**Serverga joylash:** baza SQLite fayli, shuning uchun doimiy diskli server (VPS) kerak; Vercel kabi serverless mos emas. O'zbekiston fuqarolarining shaxsiy ma'lumotlarini mamlakat ichida saqlash talabi bor: yurist bilan tekshiring va shunga mos hosting tanlang. O'quvchilar voyaga yetmagan, maktab yoki ota-ona roziligini oling.

## 7. O'lchovlar

- Ro'yxatdan o'tgan va 1-tajribani tugatgan o'quvchi ulushi.
- Haftada qaytib kelgan o'quvchilar.
- Har o'quvchiga bajarilgan tajribalar.
- Tajribadan oldingi va keyingi test farqi.
- Topshiriq bergan o'qituvchilar soni.

## 8. Pul modeli

- Asosiy xaridor: xususiy maktab va o'quv markazi (tez qaror qiladi).
- Keyin: davlat maktablari (uzoq jarayon).
- O'quvchi obunasi: qo'shimcha daromad.
- Saytdagi narxlar (39 000 va 79 000 so'm/oy) hali sinalmagan taxmin.

## 9. Raqobat va farq

IlmLab (o'zbek tilida, uch fan), PhET (bepul), Labster (xalqaro, pullik).
"3D laboratoriya" yolg'iz o'zi ustunlik emas. Farq shunday bo'lsin: **o'qituvchining dars ishi** — darslikka mos topshiriq, avtomatik tekshirish, sinf hisoboti, Telegram. IlmLab'da bular bor-yo'qligini o'zingiz sinab ko'ring.

## 10. Birinchi tur uchun tayyor matn

**Muammo:** Ko'p maktablarda laboratoriya ishlari jihoz, reaktiv yetishmasligi va xavfsizlik sababli to'liq o'tkazilmaydi.

**Yechim:** Brauzerda ishlaydigan o'zbekcha virtual laboratoriya. O'quvchi tajribani o'zi bajaradi, o'qituvchi natijani ko'radi.

**Hozirgi holat:** Ishlaydigan prototip: kimyo laboratoriyasi, 4 ta fizika va 4 ta biologiya tajribasi. Pilot bosqichiga tayyorlanmoqda.

**Mijoz:** Xususiy maktablar, o'quv markazlari, abituriyentlar.

**Daromad:** Muassasa uchun yillik obuna, o'quvchi uchun oylik tarif.

**So'rov:** Pilot, o'qituvchi-metodist va server xarajati uchun grant. *(Summani xarajat jadvalidan keyin yozing.)*

**Jamoa:** *(ism, rol, tajriba)*

## 11. Pitch (10 slayd)

1. Nom va bir jumla. 2. Muammo (o'qituvchilar so'rovi raqamlari). 3. Yechim. 4. Jonli demo. 5. Bozor (manbali raqamlar). 6. Traksiya (pilot). 7. Daromad modeli. 8. Raqobat va farq. 9. Jamoa. 10. So'rov va 12 oylik reja.

## 12. Grant

President Tech Award (2026-yilda inkubatsiya grantlari $40 000, akseleratsiya investitsiyasi $100 000). Keyingi tanlov muddati va shartlarini rasmiy saytdan tekshiring. Jamoada kimyo o'qituvchisi va maktablar bilan ishlaydigan odam bo'lsin.

## 13. Asosiy xavflar

| Xavf | Chora |
|---|---|
| O'qituvchi ishlatmaydi | Darslikka moslash, 5 daqiqalik qo'llanma, pilotda har hafta suhbat |
| Ilmiy xato | Fan o'qituvchisi tekshiruvi |
| Sekin telefon va internet | Real arzon telefonda sinash |
| Juda keng qamrov | Pilotgacha yangi fan qo'shmaslik |
