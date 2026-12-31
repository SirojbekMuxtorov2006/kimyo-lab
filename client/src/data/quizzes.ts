export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  /** Index into `options`. */
  answer: number;
  explanation: string;
}

export type QuizTrack = "school" | "dtm" | "milliy" | "olympiad";

export interface Quiz {
  id: string;
  title: string;
  description: string;
  level: "Boshlang‘ich" | "O‘rta" | "Yuqori" | "Olimpiada";
  track?: QuizTrack;
  /** Optional timed exam duration in minutes */
  timeMinutes?: number;
  /** Accent gradient for the topic card. */
  accent: string;
  /** Platform page that teaches the topic. */
  related: { href: string; label: string };
  questions: QuizQuestion[];
}

export const quizzes: Quiz[] = [
  {
    id: "atom",
    title: "Atom tuzilishi va davriy jadval",
    description: "Proton, neytron, elektron qavatlar va davriy qonuniyatlar.",
    level: "Boshlang‘ich",
    accent: "from-emerald-500 to-fuchsia-500",
    related: { href: "/periodic-table", label: "Davriy jadvalni ochish" },
    questions: [
      {
        question: "Atom yadrosi qanday zarrachalardan tashkil topgan?",
        options: ["Proton va elektronlar", "Proton va neytronlar", "Neytron va elektronlar", "Faqat elektronlar"],
        answer: 1,
        explanation: "Yadroda musbat protonlar va zaryadsiz neytronlar bo‘ladi; elektronlar yadro atrofida harakatlanadi.",
      },
      {
        question: "Elementning davriy jadvaldagi tartib raqami nimani bildiradi?",
        options: ["Neytronlar sonini", "Atom massasini", "Yadrodagi protonlar sonini", "Elektron qavatlar sonini"],
        answer: 2,
        explanation: "Tartib raqami (Z) — yadro zaryadi, ya’ni protonlar soni. Neytral atomda elektronlar soni ham shunga teng.",
      },
      {
        question: "Natriy (Na, Z = 11) atomida nechta elektron qavat bor?",
        options: ["1", "2", "3", "4"],
        answer: 2,
        explanation: "Natriyning elektronlari 2 · 8 · 1 bo‘lib taqsimlanadi — uchta qavat. Shuning uchun u 3-davrda joylashgan.",
      },
      {
        question: "Xlor (Cl, Z = 17) atomining tashqi qavatida nechta elektron bor?",
        options: ["1", "5", "7", "8"],
        answer: 2,
        explanation: "Taqsimot 2 · 8 · 7. Tashqi qavatda 7 elektron — shuning uchun xlor VII guruhda va bitta elektron qabul qilishga moyil.",
      },
      {
        question: "Quyidagilardan qaysi biri olijanob (inert) gaz?",
        options: ["Azot", "Kislorod", "Argon", "Xlor"],
        answer: 2,
        explanation: "Argon 18-guruhda: tashqi qavati to‘lgan (8 elektron), shuning uchun deyarli reaksiyaga kirishmaydi.",
      },
      {
        question: "¹⁸O izotopining yadrosida nechta neytron bor (kislorodning Z = 8)?",
        options: ["8", "10", "18", "26"],
        answer: 1,
        explanation: "Neytronlar soni = massa soni − protonlar soni = 18 − 8 = 10.",
      },
      {
        question: "Davr bo‘ylab chapdan o‘ngga atom radiusi odatda qanday o‘zgaradi?",
        options: ["Kamayadi", "Ortadi", "O‘zgarmaydi", "Avval ortadi, keyin kamayadi"],
        answer: 0,
        explanation: "Qavatlar soni bir xil qoladi, yadro zaryadi esa ortadi — elektronlar kuchliroq tortiladi va atom kichrayadi.",
      },
      {
        question: "Kaliy (K, Z = 19) ning elektron konfiguratsiyasi qaysi?",
        options: ["1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹", "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹", "1s² 2s² 2p⁶ 3s² 3p⁷", "1s² 2s² 2p⁶ 3s² 3p⁵ 4s²"],
        answer: 1,
        explanation: "4s pog‘onacha 3d dan oldin to‘ladi, shuning uchun 19-elektron 4s ga joylashadi.",
      },
    ],
  },
  {
    id: "bonding",
    title: "Kimyoviy bog‘lanish va molekulalar",
    description: "Ion va kovalent bog‘lar, molekula shakli va qutbliligi.",
    level: "O‘rta",
    accent: "from-teal-400 to-emerald-500",
    related: { href: "/molecules", label: "Molekulalarni ko‘rish" },
    questions: [
      {
        question: "Osh tuzi (NaCl) da qanday bog‘ mavjud?",
        options: ["Kovalent qutbsiz", "Kovalent qutbli", "Ion bog‘", "Metall bog‘"],
        answer: 2,
        explanation: "Natriy elektronini xlorga beradi: Na⁺ va Cl⁻ ionlari elektrostatik kuch bilan tortiladi.",
      },
      {
        question: "H₂ molekulasidagi bog‘ turi qaysi?",
        options: ["Ion bog‘", "Kovalent qutbsiz", "Kovalent qutbli", "Vodorod bog‘"],
        answer: 1,
        explanation: "Bir xil atomlar umumiy elektron juftini teng bo‘lishadi — bu kovalent qutbsiz bog‘.",
      },
      {
        question: "Suv molekulasi qanday shaklga ega?",
        options: ["Chiziqli", "Burchakli", "Tetraedr", "Yassi uchburchak"],
        answer: 1,
        explanation: "Kislorodning ikki bo‘linmagan elektron jufti molekulani bukadi: H–O–H burchagi ≈ 104,5°.",
      },
      {
        question: "Metan (CH₄) molekulasida H–C–H burchagi taxminan nechaga teng?",
        options: ["90°", "104,5°", "109,5°", "120°"],
        answer: 2,
        explanation: "To‘rtta bog‘ bir-biridan imkon qadar uzoqlashib, tetraedr hosil qiladi — burchak 109,5°.",
      },
      {
        question: "N₂ molekulasida azot atomlari qanday bog‘ bilan bog‘langan?",
        options: ["Bir karrali", "Ikki karrali", "Uch karrali", "Ion bog‘"],
        answer: 2,
        explanation: "Har bir azotda 3 ta juftlashmagan elektron bor — ular uch karrali bog‘ hosil qiladi. Shu sababli N₂ juda barqaror.",
      },
      {
        question: "Bog‘lari qutbli bo‘lsa ham, qaysi molekula qutbsiz?",
        options: ["H₂O", "NH₃", "CO₂", "HCl"],
        answer: 2,
        explanation: "CO₂ chiziqli: ikki C=O bog‘ining qutbliligi qarama-qarshi yo‘nalgan va bir-birini yo‘qqa chiqaradi.",
      },
      {
        question: "Suvning qaynash harorati nisbatan yuqori bo‘lishiga asosan nima sabab?",
        options: ["Ion bog‘lar", "Molekulalararo vodorod bog‘lar", "Metall bog‘", "Katta molyar massa"],
        answer: 1,
        explanation: "Suv molekulalari bir-biri bilan vodorod bog‘lari orqali bog‘lanadi; ularni uzish uchun qo‘shimcha energiya kerak.",
      },
      {
        question: "Elektromanfiyligi eng yuqori element qaysi?",
        options: ["Kislorod", "Xlor", "Ftor", "Azot"],
        answer: 2,
        explanation: "Ftor (Poling shkalasi bo‘yicha ≈ 4,0) elektronlarni eng kuchli tortadigan element.",
      },
    ],
  },
  {
    id: "reactions",
    title: "Kimyoviy reaksiya turlari",
    description: "Birikish, parchalanish, o‘rin olish, almashinish va reaksiya belgilari.",
    level: "O‘rta",
    accent: "from-emerald-400 to-teal-500",
    related: { href: "/virtual-lab", label: "Laboratoriyada sinab ko‘rish" },
    questions: [
      {
        question: "Zn + 2HCl → ZnCl₂ + H₂↑ reaksiyasi qaysi turga kiradi?",
        options: ["Birikish", "Parchalanish", "O‘rin olish", "Almashinish"],
        answer: 2,
        explanation: "Oddiy modda (Zn) murakkab moddadagi vodorodning o‘rnini egallaydi — o‘rin olish reaksiyasi.",
      },
      {
        question: "CaCO₃ →(t°) CaO + CO₂↑ qaysi reaksiya turi?",
        options: ["Birikish", "Parchalanish", "O‘rin olish", "Almashinish"],
        answer: 1,
        explanation: "Bitta murakkab moddadan ikki yangi modda hosil bo‘lmoqda — parchalanish.",
      },
      {
        question: "AgNO₃ + NaCl → AgCl + NaNO₃ reaksiyasi borganini qanday bilamiz?",
        options: ["Gaz ajraladi", "Oq cho‘kma tushadi", "Eritma rangsizlanadi", "Yorug‘lik chiqadi"],
        answer: 1,
        explanation: "AgCl suvda erimaydi va oq “pishloqsimon” cho‘kma bo‘lib tushadi — bu xlorid ioniga sifat reaksiyasi.",
      },
      {
        question: "Katalizator nima?",
        options: [
          "Reaksiyada butunlay sarflanadigan modda",
          "Reaksiyani tezlashtirib, o‘zi sarflanmaydigan modda",
          "Reaksiyani to‘xtatuvchi modda",
          "Reaksiyaning asosiy mahsuloti",
        ],
        answer: 1,
        explanation: "Masalan, MnO₂ vodorod peroksidning parchalanishini tezlashtiradi, lekin reaksiyadan keyin o‘zgarmay qoladi.",
      },
      {
        question: "Fe + CuSO₄ → FeSO₄ + Cu reaksiyasi nima uchun boradi?",
        options: ["Mis temirdan faolroq", "Temir misdan faolroq", "CuSO₄ kuchli kislota", "Temir oksidlanmaydi"],
        answer: 1,
        explanation: "Faollik qatorida temir misdan oldin turadi, shuning uchun u misni tuzidan siqib chiqaradi.",
      },
      {
        question: "Eritmada sulfat ionini (SO₄²⁻) aniqlash uchun qaysi reaktiv ishlatiladi?",
        options: ["AgNO₃", "BaCl₂", "Fenolftalein", "NaOH"],
        answer: 1,
        explanation: "Ba²⁺ + SO₄²⁻ → BaSO₄↓ — kislotalarda ham erimaydigan oq cho‘kma.",
      },
      {
        question: "_H₂ + O₂ → _H₂O tenglamasida bo‘sh joylarga qaysi koeffitsientlar qo‘yiladi?",
        options: ["1 va 1", "2 va 2", "2 va 1", "1 va 2"],
        answer: 1,
        explanation: "2H₂ + O₂ → 2H₂O: chapda ham, o‘ngda ham 4 ta H va 2 ta O atomi.",
      },
      {
        question: "Quyidagi jarayonlardan qaysi biri issiqlik chiqaradi (ekzotermik)?",
        options: ["Ohaktoshni kuydirish", "HCl va NaOH ning neytrallanishi", "Suvning elektrolizi", "Cu(OH)₂ ni qizdirib parchalash"],
        answer: 1,
        explanation: "Neytrallanishda eritma isiydi. Qolgan uchtasi energiya talab qiladi (endotermik).",
      },
    ],
  },
  {
    id: "acids",
    title: "Kislotalar, asoslar va tuzlar",
    description: "pH, indikatorlar, neytrallanish va eruvchanlik.",
    level: "Boshlang‘ich",
    accent: "from-rose-400 to-pink-500",
    related: { href: "/virtual-lab?exp=neutralization", label: "Neytrallanish tajribasi" },
    questions: [
      {
        question: "Fenolftalein ishqoriy muhitda qanday rangga kiradi?",
        options: ["Rangsiz qoladi", "Pushti (malina rang)", "Sariq", "Ko‘k"],
        answer: 1,
        explanation: "Fenolftalein kislotali va neytral muhitda rangsiz, ishqoriy muhitda pushti bo‘ladi.",
      },
      {
        question: "pH = 2 bo‘lgan eritmaning muhiti qanday?",
        options: ["Kuchli kislotali", "Neytral", "Kuchsiz ishqoriy", "Kuchli ishqoriy"],
        answer: 0,
        explanation: "pH < 7 — kislotali muhit; 2 juda past qiymat, ya’ni kuchli kislotali.",
      },
      {
        question: "Quyidagilardan qaysi biri ishqor?",
        options: ["HCl", "NaOH", "NaCl", "H₂SO₄"],
        answer: 1,
        explanation: "Natriy gidroksid suvda yaxshi eriydigan asos, ya’ni ishqor; eritmada OH⁻ ionlari beradi.",
      },
      {
        question: "Kislota va asos reaksiyasidan nima hosil bo‘ladi?",
        options: ["Tuz va vodorod", "Tuz va suv", "Oksid va suv", "Faqat tuz"],
        answer: 1,
        explanation: "Neytrallanish: H⁺ + OH⁻ → H₂O, eritmada esa tuz qoladi (masalan, HCl + NaOH → NaCl + H₂O).",
      },
      {
        question: "Sulfat kislota (H₂SO₄) necha negizli kislota?",
        options: ["Bir negizli", "Ikki negizli", "Uch negizli", "To‘rt negizli"],
        answer: 1,
        explanation: "Molekulada metallga almashinishi mumkin bo‘lgan 2 ta vodorod atomi bor.",
      },
      {
        question: "Qaysi tuz suvda deyarli erimaydi?",
        options: ["NaCl", "KNO₃", "BaSO₄", "CuSO₄"],
        answer: 2,
        explanation: "Bariy sulfat erimaydi — shuning uchun u rentgen tekshiruvida xavfsiz kontrast modda sifatida ishlatiladi.",
      },
      {
        question: "Toza suvning pH qiymati (25 °C da) nechaga teng?",
        options: ["0", "5", "7", "14"],
        answer: 2,
        explanation: "Toza suvda H⁺ va OH⁻ ionlari teng miqdorda — muhit neytral, pH = 7.",
      },
      {
        question: "Faol metall (masalan, rux) xlorid kislotada eriganda qaysi gaz ajraladi?",
        options: ["Kislorod", "Vodorod", "Karbonat angidrid", "Azot"],
        answer: 1,
        explanation: "Metall kislotadagi vodorodni siqib chiqaradi: Zn + 2HCl → ZnCl₂ + H₂↑.",
      },
    ],
  },
  {
    id: "calculations",
    title: "Mol va kimyoviy hisoblashlar",
    description: "Molyar massa, mol, gaz hajmi va massa ulushi.",
    level: "Yuqori",
    accent: "from-amber-400 to-orange-500",
    related: { href: "/tools", label: "Molyar massa kalkulyatori" },
    questions: [
      {
        question: "Suvning (H₂O) molyar massasi qancha? (Ar: H = 1, O = 16)",
        options: ["16 g/mol", "17 g/mol", "18 g/mol", "20 g/mol"],
        answer: 2,
        explanation: "M(H₂O) = 2 · 1 + 16 = 18 g/mol.",
      },
      {
        question: "2 mol CO₂ ning massasi qancha? (Ar: C = 12, O = 16)",
        options: ["44 g", "56 g", "88 g", "22 g"],
        answer: 2,
        explanation: "M(CO₂) = 12 + 2 · 16 = 44 g/mol; m = n · M = 2 · 44 = 88 g.",
      },
      {
        question: "Normal sharoitda (n.sh.) 1 mol istalgan gaz qancha hajmni egallaydi?",
        options: ["11,2 l", "22,4 l", "24,5 l", "1 l"],
        answer: 1,
        explanation: "Avogadro qonuniga ko‘ra n.sh.da (0 °C, 1 atm) gazning molyar hajmi 22,4 l/mol.",
      },
      {
        question: "1 mol moddada nechta struktura birligi (atom, molekula) bor?",
        options: ["6,02 · 10²³", "3,01 · 10²³", "6,02 · 10²²", "1,6 · 10⁻¹⁹"],
        answer: 0,
        explanation: "Bu Avogadro doimiysi: Nₐ ≈ 6,02 · 10²³ mol⁻¹.",
      },
      {
        question: "4 g NaOH necha molga teng? (Ar: Na = 23, O = 16, H = 1)",
        options: ["0,1 mol", "0,4 mol", "1 mol", "4 mol"],
        answer: 0,
        explanation: "M(NaOH) = 23 + 16 + 1 = 40 g/mol; n = 4 / 40 = 0,1 mol.",
      },
      {
        question: "200 g eritmada 20 g tuz erigan. Tuzning massa ulushi qancha?",
        options: ["5%", "10%", "20%", "18%"],
        answer: 1,
        explanation: "w = m(tuz) / m(eritma) · 100% = 20 / 200 · 100% = 10%.",
      },
      {
        question: "CaCO₃ tarkibidagi kalsiyning massa ulushi qancha? (Ar: Ca = 40, C = 12, O = 16)",
        options: ["12%", "40%", "48%", "60%"],
        answer: 1,
        explanation: "M(CaCO₃) = 40 + 12 + 48 = 100 g/mol; w(Ca) = 40 / 100 = 40%.",
      },
      {
        question: "Normal sharoitda 11,2 l vodorod necha molga teng?",
        options: ["0,25 mol", "0,5 mol", "1 mol", "2 mol"],
        answer: 1,
        explanation: "n = V / Vₘ = 11,2 / 22,4 = 0,5 mol.",
      },
    ],
  },
  {
    id: "organic",
    title: "Organik kimyo asoslari",
    description: "Uglevodorodlar, funksional guruhlar va organik moddalar.",
    level: "O‘rta",
    accent: "from-emerald-500 to-emerald-600",
    related: { href: "/molecules", label: "Organik molekulalar" },
    questions: [
      {
        question: "Metanning kimyoviy formulasi qaysi?",
        options: ["C₂H₆", "CH₄", "C₂H₄", "CH₃OH"],
        answer: 1,
        explanation: "Metan — eng oddiy alkan: bitta uglerod va to‘rtta vodorod atomi.",
      },
      {
        question: "Alkanlarning umumiy formulasi qaysi?",
        options: ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙH₂ₙ₋₆"],
        answer: 1,
        explanation: "To‘yingan uglevodorodlar: masalan, n = 2 da C₂H₆ (etan).",
      },
      {
        question: "Etilen (C₂H₄) molekulasida uglerod atomlari orasida qanday bog‘ bor?",
        options: ["Bir karrali", "Ikki karrali", "Uch karrali", "Ion bog‘"],
        answer: 1,
        explanation: "Etilen alkenlarning birinchi vakili: C=C qo‘sh bog‘ tufayli molekula yassi.",
      },
      {
        question: "Spirtlarning funksional guruhi qaysi?",
        options: ["–COOH", "–CHO", "–OH", "–NH₂"],
        answer: 2,
        explanation: "Gidroksil guruh (–OH) spirtlarga xos: metanol CH₃OH, etanol C₂H₅OH.",
      },
      {
        question: "Sirka kislotaning formulasi qaysi?",
        options: ["CH₃OH", "HCOOH", "CH₃COOH", "C₂H₅OH"],
        answer: 2,
        explanation: "Sirka kislota karboksil guruhi (–COOH) tutadi: CH₃COOH.",
      },
      {
        question: "Benzol (C₆H₆) molekulasi qanday shaklga ega?",
        options: ["Chiziqli", "Tetraedr", "Yassi olti burchakli halqa", "Piramida"],
        answer: 2,
        explanation: "Oltita uglerod atomi yassi halqa hosil qiladi, π-elektronlar butun halqa bo‘ylab tarqalgan.",
      },
      {
        question: "Etanol to‘liq yonganda qanday moddalar hosil bo‘ladi?",
        options: ["CO va H₂", "CO₂ va H₂O", "C va H₂O", "CH₄ va O₂"],
        answer: 1,
        explanation: "C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O — organik moddalar to‘liq yonganda CO₂ va suv beradi.",
      },
      {
        question: "1828-yilda F. Vyoler noorganik moddadan qaysi organik moddani sintez qilgan?",
        options: ["Glyukoza", "Mochevina (karbamid)", "Etanol", "Benzol"],
        answer: 1,
        explanation: "Mochevina sintezi organik moddalarni faqat tirik organizm hosil qiladi degan qarashni rad etdi.",
      },
    ],
  },
  {
    id: "dtm-mock",
    title: "DTM / BMB Imtihon Simulyatsiyasi",
    description: "Abituriyentlar uchun vaqtli DTM/BMB bloki: stexiometriya, muvozanat, elektroliz va eritmalar.",
    level: "Yuqori",
    track: "dtm",
    timeMinutes: 15,
    accent: "from-emerald-600 to-teal-500",
    related: { href: "/tools", label: "Kalkulyator Pro ni ochish" },
    questions: [
      {
        question: "N₂ + 3H₂ ⇌ 2NH₃ + Q tizimida bosim 2 marta oshirilsa, to‘g‘ri reaksiya tezligi necha marta ortadi?",
        options: ["4 marta", "8 marta", "16 marta", "2 marta"],
        answer: 2,
        explanation: "v = k·[N₂]·[H₂]³. Bosim 2 marta oshganda konsentratsiyalar 2 marta ortadi: 2¹ · 2³ = 16 marta.",
      },
      {
        question: "200 g 15% li NaCl eritmasiga 100 g suv qo‘shilsa, hosil bo‘lgan eritmaning massa ulushi necha foiz bo‘ladi?",
        options: ["5%", "10%", "12%", "7.5%"],
        answer: 1,
        explanation: "m(tuz) = 200 · 0.15 = 30 g. Yangi m(eritma) = 300 g. ω = (30 / 300) · 100% = 10%.",
      },
      {
        question: "CuSO₄ suvli eritmasini inert elektrodlarda elektroliz qilganda katod va anodda qaysi moddalar ajraladi?",
        options: ["H₂ va O₂", "Cu va O₂", "Cu va SO₂", "H₂ va SO₃"],
        answer: 1,
        explanation: "Katodda aktivligi vodoroddan past Cu²⁺ qaytarilib Cu ajraladi; anodda kislorodli kislota qoldig‘i o‘rniga suv oksidlanib O₂ ajraladi.",
      },
      {
        question: "3Cu + 8HNO₃(suyul.) → 3Cu(NO₃)₂ + 2NO + 4H₂O reaksiyasida jami koeffitsiyentlar yig‘indisi nechaga teng?",
        options: ["15", "18", "20", "22"],
        answer: 2,
        explanation: "3 + 8 + 3 + 2 + 4 = 20.",
      },
      {
        question: "0.5 mol metan (CH₄) to‘liq yonganda normal sharoitda necha litr CO₂ hosil bo‘ladi?",
        options: ["5.6 L", "11.2 L", "22.4 L", "44.8 L"],
        answer: 1,
        explanation: "CH₄ + 2O₂ → CO₂ + 2H₂O. 0.5 mol CH₄ dan 0.5 mol CO₂ chiqadi: 0.5 · 22.4 = 11.2 L.",
      },
      {
        question: "Qaysi tuz suvda gidrolizlanganda eritma muhiti ishqoriy (pH > 7) bo‘ladi?",
        options: ["FeCl₃", "NaCl", "Na₂CO₃", "NH₄NO₃"],
        answer: 2,
        explanation: "Na₂CO₃ kuchli asos (NaOH) va kuchsiz kislota (H₂CO₃) tuzi bo‘lgani uchun anion bo‘yicha gidrolizlanib ishqoriy muhit beradi.",
      },
      {
        question: "Reaksiyaning harorat koeffitsiyenti γ = 3 bo‘lsa, harorat 20 °C dan 50 °C gacha oshirilganda reaksiya tezligi necha marta ortadi?",
        options: ["9 marta", "18 marta", "27 marta", "81 marta"],
        answer: 2,
        explanation: "Vant-Goff qoidasi: v₂/v₁ = γ^((T₂−T₁)/10) = 3^((50−20)/10) = 3³ = 27 marta.",
      },
      {
        question: "Quyidagi oksidlardan qaysi biri amfoter xossaga ega?",
        options: ["Na₂O", "SO₃", "ZnO", "CaO"],
        answer: 2,
        explanation: "ZnO (rux oksidi) ham kislotalar, ham ishqorlar bilan reaksiyaga kirishuvchi amfoter oksiddir.",
      },
    ],
  },
  {
    id: "milliy-sertifikat",
    title: "Milliy Sertifikat Markazi (A+ / A / B+)",
    description: "Milliy sertifikat standartidagi murakkab hisoblashlar, OQR, gibridlanish va organik sintez.",
    level: "Yuqori",
    track: "milliy",
    timeMinutes: 20,
    accent: "from-emerald-600 to-teal-500",
    related: { href: "/ai-tutor", label: "AI DTM/BMB Mentor" },
    questions: [
      {
        question: "11.2 g temir (Fe) va mis (Cu) aralashmasi ortiqcha HCl bilan ta’sirlashganda 2.24 L (n.sh.) H₂ ajraldi. Aralashmadagi misning massasini toping.",
        options: ["5.6 g", "2.8 g", "6.4 g", "8.4 g"],
        answer: 0,
        explanation: "Cu HCl bilan reaksiyaga kirishmaydi. n(H₂) = 2.24/22.4 = 0.1 mol → n(Fe) = 0.1 mol → m(Fe) = 5.6 g. Demak m(Cu) = 11.2 − 5.6 = 5.6 g.",
      },
      {
        question: "Propen (CH₃–CH=CH₂) molekulasida sp² va sp³ gibridlangan uglerod atomlari nisbati qanday?",
        options: ["1 : 2", "2 : 1", "3 : 0", "1 : 1"],
        answer: 1,
        explanation: "Qo‘sh bog‘dagi 2 ta uglerod sp², metil guruhidagi 1 ta uglerod sp³ gibridlangan. Nisbat 2 : 1.",
      },
      {
        question: "2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O reaksiyasida 16 mol HCl dan necha moli oksidlanish-qaytarilish (qaytaruvchi) vazifasini bajaradi?",
        options: ["6 mol", "8 mol", "10 mol", "16 mol"],
        answer: 2,
        explanation: "5 mol Cl₂ hosil bo‘lishi uchun 10 mol Cl⁻ elektron beradi (qaytaruvchi), qolgan 6 mol HCl esa tuz (2KCl + 2MnCl₂) hosil qiladi.",
      },
      {
        question: "pH = 3 bo‘lgan kuchli bir negizli kislota eritmasi suv bilan 100 marta suyultirilsa, yangi pH nechaga teng bo‘ladi?",
        options: ["1", "4", "5", "6"],
        answer: 2,
        explanation: "100 = 10² marta suyultirilganda [H⁺] 10⁻³ dan 10⁻⁵ M ga tushadi, demak pH = −lg(10⁻⁵) = 5.",
      },
      {
        question: "Alkanning bug‘lari bo‘yicha vodorodga nisbatan zichligi 29 ga teng. Bu alkanning nechta struktura izomeri bor?",
        options: ["1", "2", "3", "5"],
        answer: 1,
        explanation: "Mr = 29 · 2 = 58 g/mol → C₄H₁₀ (butan). Butanning 2 ta izomeri mavjud: n-butan va izobutan (2-metilpropan).",
      },
      {
        question: "Fe³⁺ ionining asosiy holatdagi elektron konfiguratsiyasi qaysi (Fe, Z = 26)?",
        options: ["[Ar] 3d⁶ 4s²", "[Ar] 3d⁵", "[Ar] 3d³ 4s²", "[Ar] 3d⁶"],
        answer: 1,
        explanation: "Ionlashishda avval 4s² dan 2 ta, so‘ngra 3d⁶ dan 1 ta elektron chiqib ketadi: Fe³⁺ = [Ar] 3d⁵ (barqaror yarim to‘lgan pog‘onacha).",
      },
      {
        question: "50 g CaCO₃ to‘liq parchalanganda 80% unum bilan necha litr (n.sh.) CO₂ olinadi?",
        options: ["11.2 L", "8.96 L", "5.6 L", "22.4 L"],
        answer: 1,
        explanation: "n(CaCO₃) = 50/100 = 0.5 mol → nazariy V(CO₂) = 11.2 L. 80% unumda: 11.2 · 0.8 = 8.96 L.",
      },
      {
        question: "Sirka kislota va etanol o‘rtasidagi eterifikatsiya reaksiyasida qaysi modda hosil bo‘ladi?",
        options: ["Dietil efir", "Etilatsetat", "Atsetaldegid", "Metilatsetat"],
        answer: 1,
        explanation: "CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ (etilatsetat) + H₂O.",
      },
    ],
  },
  {
    id: "olympiad-arena",
    title: "Kimyo Olimpiada Arenasi (Respublika / IChO)",
    description: "Termodinamika, kimyoviy kinetika, kristallokimyo va murakkab organik mexanizmlar bo‘yicha olimpiada sinovi.",
    level: "Olimpiada",
    track: "olympiad",
    timeMinutes: 25,
    accent: "from-emerald-600 to-fuchsia-600",
    related: { href: "/ai-tutor", label: "AI Olimpiada Ustozi" },
    questions: [
      {
        question: "Reaksiyaning standart entalpiyasi ΔH° < 0 va entropiyasi ΔS° < 0 bo‘lsa, jarayon qanday haroratda o‘z-o‘zidan boradi (ΔG° < 0)?",
        options: ["Barcha haroratlarda", "Faqat past haroratlarda", "Faqat yuqori haroratlarda", "Hech qanday haroratda"],
        answer: 1,
        explanation: "ΔG° = ΔH° − TΔS°. ΔH° manfiy, −TΔS° musbat bo‘lgani uchun |ΔH°| > |TΔS°| sharti faqat past haroratlarda bajariladi.",
      },
      {
        question: "Birinchi tartibli reaksiyaning yarim yemirilish davri t₁/₂ = 20 daqiqa. 60 daqiqadan keyin boshlang‘ich moddaning necha foizi qoladi?",
        options: ["50%", "25%", "12.5%", "6.25%"],
        answer: 2,
        explanation: "60 / 20 = 3 ta yarim yemirilish davri o‘tadi: (1/2)³ = 1/8 = 12.5% qoladi.",
      },
      {
        question: "Benzol halqasida qaysi o‘rinbosar elektrofil o‘rin olish (SE) reaksiyalarida meta-yo‘naltiruvchi (II tur) hisoblanadi?",
        options: ["–OH", "–CH₃", "–NO₂", "–NH₂"],
        answer: 2,
        explanation: "–NO₂ kuchli elektron-akseptor (−M, −I effekt) bo‘lib, halqani passivlashtiradi va meta-holatga yo‘naltiradi.",
      },
      {
        question: "0.1 M CH₃COOH (Ka = 1.8·10⁻⁵) va 0.1 M CH₃COONa teng hajmda aralashtirilgan bufer eritmaning pH qiymati qaysi songa eng yaqin?",
        options: ["2.87", "4.74", "7.00", "8.72"],
        answer: 1,
        explanation: "Genderson-Xasselbax tenglamasi: pH = pKa + lg([tuz]/[kislota]) = −lg(1.8·10⁻⁵) + lg(1) = 4.74.",
      },
      {
        question: "Toluolni (C₆H₅CH₃) kislotali muhitda KMnO₄ bilan qizdirib oksidlaganda qaysi asosiy organik mahsulot hosil bo‘ladi?",
        options: ["Benzil spirt", "Benzaldegid", "Benzoy kislota (C₆H₅COOH)", "Fenol"],
        answer: 2,
        explanation: "Alkilbenzollarning yon zanjiri KMnO₄/H⁺ ta’sirida to‘liq oksidlanib benzoy kislota (C₆H₅COOH) hosil qiladi.",
      },
      {
        question: "Xyukkel qoidasiga (4n + 2 π-elektron) ko‘ra, quyidagilardan qaysi biri aromatik hisoblanadi?",
        options: ["Siklobutadiyen (4π)", "Siklopentadienil anioni C₅H₅⁻ (6π)", "Siklooktatetrayen (8π)", "Siklopentadienil kationi C₅H₅⁺ (4π)"],
        answer: 1,
        explanation: "C₅H₅⁻ yassi, uzluksiz tutashgan va 6 ta (4·1 + 2) π-elektronga ega bo‘lgani uchun kuchli aromatikdir.",
      },
      {
        question: "K₂[PtCl₆] kompleks birikmasida markaziy platina atomining oksidlanish darajasi va koordinatsion soni nechaga teng?",
        options: ["+2 va 4", "+4 va 6", "+6 va 6", "+4 va 4"],
        answer: 1,
        explanation: "2(+1) + x + 6(−1) = 0 → x = +4. Oltita Cl⁻ ligand bilan bog‘langani uchun koordinatsion soni 6.",
      },
      {
        question: "AgCl ning eruvchanlik ko‘paytmasi Ksp = 1.8·10⁻¹⁰. Toza suvda AgCl ning molyar eruvchanligi taxminan nechaga teng?",
        options: ["1.8·10⁻¹⁰ M", "1.34·10⁻⁵ M", "9.0·10⁻¹¹ M", "3.6·10⁻⁵ M"],
        answer: 1,
        explanation: "Ksp = s² → s = √(1.8·10⁻¹⁰) ≈ 1.34·10⁻⁵ mol/L.",
      },
    ],
  },
];

export const quizById = (id: string) => quizzes.find((q) => q.id === id);
