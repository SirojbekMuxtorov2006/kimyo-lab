"use client";

import * as React from "react";
import {
  BookOpenIcon,
  BriefcaseIcon,
  CheckCircle2Icon,
  CompassIcon,
  GitBranchIcon,
  GraduationCapIcon,
  LanguagesIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AcademyProblem {
  id: string;
  level: "Boshlang‘ich" | "O‘rta" | "DTM / BMB" | "Olimpiada";
  title: string;
  condition: string;
  given: string;
  find: string;
  formula: string;
  steps: string[];
  answerNumeric: string;
  answerUnit: string;
}

const PROBLEMS: AcademyProblem[] = [
  {
    id: "p1",
    level: "Boshlang‘ich",
    title: "Gazning normal sharoitdagi hajmini hisoblash",
    condition: "8.8 gramm karbonat angidrid (CO₂) normal sharoitda (n.sh.) necha litr hajmni egallaydi?",
    given: "m(CO₂) = 8.8 g, M(CO₂) = 44 g/mol, Vm = 22.4 l/mol",
    find: "V(CO₂) = ?",
    formula: "n = m / M;  V = n · Vm",
    steps: [
      "1) CO₂ ning molyar massasini topamiz: M = 12 + 2·16 = 44 g/mol.",
      "2) Modda miqdorini hisoblaymiz: n = 8.8 / 44 = 0.2 mol.",
      "3) Hajmni topamiz: V = 0.2 × 22.4 = 4.48 litr.",
    ],
    answerNumeric: "4.48",
    answerUnit: "litr",
  },
  {
    id: "p2",
    level: "O‘rta",
    title: "Eritmalarni aralashtirish (Diagonal / Massa saqlanish)",
    condition: "150 g 20% li NaCl eritmasiga 50 g toza suv qo‘shildi. Hosil bo‘lgan eritmaning foiz konsentratsiyasini (%) toping.",
    given: "m₁ = 150 g, w₁ = 20%, m(H₂O) = 50 g",
    find: "w₂(%) = ?",
    formula: "m(tuz) = m₁ · w₁ / 100%;  w₂ = m(tuz) / (m₁ + m(H₂O)) · 100%",
    steps: [
      "1) Erigan tuz massasi: m(NaCl) = 150 × 0.20 = 30 g.",
      "2) Yangi eritma massasi: m₂ = 150 + 50 = 200 g.",
      "3) Yangi konsentratsiya: w₂ = (30 / 200) × 100% = 15%.",
    ],
    answerNumeric: "15",
    answerUnit: "%",
  },
  {
    id: "p3",
    level: "DTM / BMB",
    title: "Cheklovchi reagent va cho‘kma massasi",
    condition: "Tarkibida 0.2 mol BaCl₂ bo‘lgan eritmaga 0.3 mol Na₂SO₄ eritmasi quyildi. Tushgan BaSO₄ cho‘kmasining massasini (g) hisoblang (M(BaSO₄) = 233 g/mol).",
    given: "n(BaCl₂) = 0.2 mol, n(Na₂SO₄) = 0.3 mol, M(BaSO₄) = 233 g/mol",
    find: "m(BaSO₄↓) = ?",
    formula: "BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl",
    steps: [
      "1) Tenglamaga ko‘ra 1 mol BaCl₂ va 1 mol Na₂SO₄ 1:1 nisbatda ta’sirlashadi.",
      "2) n(BaCl₂) = 0.2 mol < n(Na₂SO₄) = 0.3 mol, demak BaCl₂ cheklovchi reagent (kam miqdorda).",
      "3) n(BaSO₄) = n(BaCl₂) = 0.2 mol.",
      "4) m(BaSO₄) = 0.2 × 233 = 46.6 g.",
    ],
    answerNumeric: "46.6",
    answerUnit: "g",
  },
  {
    id: "p4",
    level: "Olimpiada",
    title: "Binar aralashma tarkibini gaz hajmi orqali topish",
    condition: "Massasi 10 g bo‘lgan Cu va Zn qotishmasiga mo‘l miqdorda xlorid kislota (HCl) ta’sir ettirilganda 2.24 l (n.sh.) vodorod ajraldi. Qotishmadagi misning (Cu) massasini (g) toping (Ar(Zn)=65).",
    given: "m(Cu + Zn) = 10 g, V(H₂) = 2.24 l (n.sh.)",
    find: "m(Cu) = ?",
    formula: "Zn + 2HCl → ZnCl₂ + H₂↑ (Cu HCl bilan reaksiyaga kirishmaydi)",
    steps: [
      "1) Mis faollik qatorida vodoroddan keyin turgani sababli HCl bilan ta’sirlashmaydi.",
      "2) Ajralgan H₂ faqat ruxdan chiqadi: n(H₂) = 2.24 / 22.4 = 0.1 mol.",
      "3) Tenglamaga ko‘ra n(Zn) = n(H₂) = 0.1 mol.",
      "4) m(Zn) = 0.1 × 65 = 6.5 g.",
      "5) Qotishmadagi mis massasi: m(Cu) = 10 − 6.5 = 3.5 g.",
    ],
    answerNumeric: "3.5",
    answerUnit: "g",
  },
];

const TEXTBOOKS = [
  {
    grade: "7-sinf",
    title: "Kimyo — Dastlabki tushunchalar",
    chapters: "Modda va uning xossalari, Toza modda va aralashmalar, Atom-molekulyar ta’limot, Kislorod, Vodorod, Suv.",
    labLink: "/virtual-lab",
  },
  {
    grade: "8-sinf",
    title: "Umumiy va Anorganik Kimyo Asoslari",
    chapters: "Davriy qonun va atom tuzilishi, Kimyoviy bog‘lanish, Oksidlar, Asoslar, Kislotalar, Tuzlar, Stexiometriya.",
    labLink: "/periodic-table",
  },
  {
    grade: "9-sinf",
    title: "Elektrolitlar va Elementlar Kimyosi",
    chapters: "Elektrolitik dissotsiatsiya, Ion almashinish va sifat reaksiyalari, Galogenlar, Oltingugurt, Azot, Uglerod, Metallar.",
    labLink: "/virtual-lab",
  },
  {
    grade: "10-sinf",
    title: "Organik Kimyo",
    chapters: "Butlerov nazariyasi, Izomeriya, Alkanlar, Alkenlar, Alkinlar, Arenlar, Spirtlar, Aldegidlar, Karbon kislotalar.",
    labLink: "/molecules",
  },
  {
    grade: "11-sinf",
    title: "Umumiy Kimyo va DTM Intensiv",
    chapters: "Kimyoviy kinetika, Muvozanat (Le-Shatelye), Redoks va Elektroliz, Yuqori molekulyar birikmalar, BMB test tahlili.",
    labLink: "/quizzes",
  },
];

const KNOWLEDGE_MAP = [
  { step: 1, title: "Atom tuzilishi", desc: "Proton, neytron, elektron va izotoplar", href: "/periodic-table" },
  { step: 2, title: "Elektron konfiguratsiya", desc: "s, p, d, f orbitallar, Aufbau va Hund qoidasi", href: "/tools" },
  { step: 3, title: "Valentlik va Bog‘lanish", desc: "Ion, kovalent qutbli/qutbsiz va vodorod bog‘", href: "/molecules" },
  { step: 4, title: "Anorganik moddalar sinflari", desc: "Oksid, asos, kislota va tuzlar genetik qatori", href: "/virtual-lab" },
  { step: 5, title: "Kimyoviy reaksiyalar va OVR", desc: "Tenglama muvozanatlash, ionli reaksiyalar", href: "/tools" },
  { step: 6, title: "Eritmalar va Stexiometriya", desc: "Molyarlik, foiz ulush, pH va DTM masalalari", href: "/quizzes" },
];

const FLASHCARDS = [
  { front: "Sulfat ionini (SO₄²⁻) aniqlovchi sifat reaktivi qaysi?", back: "Ba²⁺ tuzlari (BaCl₂, Ba(NO₃)₂) → kislotalarda erimaydigan oq cho‘kma BaSO₄↓" },
  { front: "Xlorid ionini (Cl⁻) aniqlovchi sifat reaktivi qaysi?", back: "AgNO₃ (Kumush nitrat) → oq tvorogsimon cho‘kma AgCl↓" },
  { front: "Avogadro doimiysi (N_A) va gazning molyar hajmi (V_m, n.sh.)?", back: "N_A = 6.022 × 10²³ mol⁻¹  |  V_m = 22.4 l/mol (0 °C, 101.325 kPa)" },
  { front: "Fenolftalein indikatorining ishqoriy muhitdagi rangi?", back: "To‘q pushti / malina rang (kislotali va neytral muhitda — rangsiz)" },
  { front: "Alkanlar, Alkenlar va Alkinlarning umumiy formulalari?", back: "Alkan: CₙH₂ₙ₊₂  |  Alken: CₙH₂ₙ  |  Alkin: CₙH₂ₙ₋₂" },
  { front: "Mis(II) ionini (Cu²⁺) ishqor bilan aniqlash reaksiyasi?", back: "Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ (moviy cho‘kma; qizdirilsa qora CuO ga o‘tadi)" },
];

const DICTIONARY = [
  { uz: "Eruvchanlik", ru: "Растворимость", en: "Solubility", formula: "s (g/100g H₂O)", def: "Moddaning ma’lum haroratda erituvchida erib to‘yingan eritma hosil qilish xossasi." },
  { uz: "Oksidlanish darajasi", ru: "Степень окисления", en: "Oxidation state", formula: "Mn⁺⁷, S⁺⁶", def: "Birikmadagi barcha bog‘lar ionli deb faraz qilingandagi atomning shartli zaryadi." },
  { uz: "Molyar konsentratsiya", ru: "Молярная концентрация", en: "Molarity", formula: "C_M = n / V (mol/l)", def: "1 litr eritmada erigan moddaning mollar soni." },
  { uz: "Izomeriya", ru: "Изомерия", en: "Isomerism", formula: "C₄H₁₀ (n-butan va izobutan)", def: "Tarkibi va molekulyar massasi bir xil, ammo tuzilishi va xossalari farq qiluvchi moddalar hodisasi." },
  { uz: "Neytrallanish", ru: "Нейтрализация", en: "Neutralization", formula: "H⁺ + OH⁻ → H₂O", def: "Kislota va asos orasida tuz hamda suv hosil bo‘lishi bilan boradigan ekzotermik reaksiya." },
  { uz: "Elektroliz", ru: "Электролиз", en: "Electrolysis", formula: "Katod (−) / Anod (+)", def: "Elektr toki ta’sirida elektrolit eritmasi yoki suyuqlanmasida boradigan oksidlanish-qaytarilish jarayoni." },
];

const ISOMERS = [
  {
    formula: "C₄H₁₀ (Butan izomerlari)",
    items: [
      { name: "n-Butan (Normal zanjir)", structure: "CH₃ — CH₂ — CH₂ — CH₃", bp: "−0.5 °C", type: "Zanjir izomeri" },
      { name: "Izobutan (2-metilpropan)", structure: "CH₃ — CH(CH₃) — CH₃", bp: "−11.7 °C", type: "Tarmoqlangan zanjir izomeri" },
    ],
  },
  {
    formula: "C₂H₆O (Sinfiy / Funksional izomerlar)",
    items: [
      { name: "Etil spirti (Etanol)", structure: "CH₃ — CH₂ — OH", bp: "+78.3 °C", type: "Bir atomli spirt (vodorod bog‘li)" },
      { name: "Dimetil efir", structure: "CH₃ — O — CH₃", bp: "−24.8 °C", type: "Oddiy efir (gaz)" },
    ],
  },
  {
    formula: "C₅H₁₂ (Pentanning 3 ta strukturaviy izomeri)",
    items: [
      { name: "n-Pentan", structure: "CH₃ — CH₂ — CH₂ — CH₂ — CH₃", bp: "+36.1 °C", type: "Chiziqli zanjir" },
      { name: "Izopentan (2-metilbutan)", structure: "CH₃ — CH(CH₃) — CH₂ — CH₃", bp: "+27.8 °C", type: "Bitta tarmoqli" },
      { name: "Neopentan (2,2-dimetilpropan)", structure: "C(CH₃)₄", bp: "+9.5 °C", type: "Simmetrik to‘rtlamchi uglerod" },
    ],
  },
];

const CAREERS = [
  { title: "Farmatsevt va Dori-darmon texnologi", uni: "Toshkent Farmatsevtika Instituti (FarMI)", subjects: "Kimyo (3.1 ball) + Biologiya (2.1 ball)" },
  { title: "Shifokor va Biokimyogar", uni: "Toshkent Tibbiyot Akademiyasi (TMA), SamDTU", subjects: "Biologiya (3.1 ball) + Kimyo (2.1 ball)" },
  { title: "Neft-gaz va Kimyo muhandisi", uni: "Toshkent Kimyo-Texnologiya Instituti (TKTI)", subjects: "Kimyo (3.1 ball) + Matematika (2.1 ball)" },
];

export function AcademyHubTool() {
  const [selectedProbId, setSelectedProbId] = React.useState("p1");
  const [userAnswer, setUserAnswer] = React.useState("");
  const [showSolution, setShowSolution] = React.useState(false);

  // Flashcards state
  const [cardIndex, setCardIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  const prob = PROBLEMS.find((p) => p.id === selectedProbId) ?? PROBLEMS[0];

  const checkUserAnswer = () => {
    const clean = userAnswer.trim().replace(",", ".");
    if (clean === prob.answerNumeric) {
      toast.success(`To‘g‘ri! Javob: ${prob.answerNumeric} ${prob.answerUnit}`);
      setShowSolution(true);
    } else {
      toast.error("Javob mos kelmadi. Bosqichma-bosqich yechimni ko‘rib chiqing.");
      setShowSolution(true);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="problems" className="w-full">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto p-1.5 bg-muted/60 rounded-2xl">
          <TabsTrigger value="problems" className="py-2.5 text-xs sm:text-sm gap-1.5 rounded-xl">
            <GraduationCapIcon className="size-4" />
            Masalalar Akademiyasi
          </TabsTrigger>
          <TabsTrigger value="library" className="py-2.5 text-xs sm:text-sm gap-1.5 rounded-xl">
            <BookOpenIcon className="size-4" />
            7–11 Kitoblar & Xarita
          </TabsTrigger>
          <TabsTrigger value="flashcards" className="py-2.5 text-xs sm:text-sm gap-1.5 rounded-xl">
            <LanguagesIcon className="size-4" />
            Flashcards & Lug‘at
          </TabsTrigger>
          <TabsTrigger value="isomers" className="py-2.5 text-xs sm:text-sm gap-1.5 rounded-xl">
            <GitBranchIcon className="size-4" />
            Izomerlar & Oliygohlar
          </TabsTrigger>
        </TabsList>

        {/* 1. MASALALAR AKADEMIYASI */}
        <TabsContent value="problems" className="space-y-5 pt-4">
          <div className="grid gap-3 sm:grid-cols-4">
            {PROBLEMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProbId(p.id);
                  setUserAnswer("");
                  setShowSolution(false);
                }}
                className={cn(
                  "p-4 rounded-2xl border text-left transition-all",
                  selectedProbId === p.id
                    ? "border-primary bg-primary/10 shadow-sm"
                    : "border-border/70 bg-card hover:border-primary/40"
                )}
              >
                <Badge variant="outline" className="text-[10px]">
                  {p.level}
                </Badge>
                <h4 className="font-bold text-xs sm:text-sm text-foreground mt-2 line-clamp-2">
                  {p.title}
                </h4>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
              <div>
                <Badge variant="accentGradient">{prob.level}</Badge>
                <h3 className="font-display font-bold text-lg sm:text-xl text-foreground mt-1">
                  {prob.title}
                </h3>
              </div>
            </div>

            <div className="rounded-xl bg-muted/40 p-4 border border-border/60 text-sm text-foreground leading-relaxed">
              <b>Masala sharti:</b> {prob.condition}
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs font-mono">
              <div className="rounded-xl border border-border/60 p-3 bg-background">
                <span className="text-muted-foreground block font-sans font-semibold">Berilgan:</span>
                <span className="text-foreground">{prob.given}</span>
              </div>
              <div className="rounded-xl border border-border/60 p-3 bg-background">
                <span className="text-muted-foreground block font-sans font-semibold">Topish kerak:</span>
                <span className="text-primary font-bold">{prob.find}</span>
              </div>
              <div className="rounded-xl border border-border/60 p-3 bg-background">
                <span className="text-muted-foreground block font-sans font-semibold">Asosiy formula:</span>
                <span className="text-foreground">{prob.formula}</span>
              </div>
            </div>

            {/* Answer verification bar */}
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center pt-2">
              <Input
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder={`Javobingizni kiriting (${prob.answerUnit})...`}
                className="h-11 font-mono max-w-xs"
              />
              <Button onClick={checkUserAnswer} variant="accentGradient" className="h-11 rounded-xl">
                Javobni tekshirish
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowSolution((s) => !s)}
                className="h-11 rounded-xl"
              >
                {showSolution ? "Yechimni yashirish" : "Bosqichma-bosqich yechimni ko‘rish"}
              </Button>
            </div>

            {showSolution && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2 text-xs sm:text-sm">
                <div className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2Icon className="size-4" />
                  To‘liq yechim bosqichlari:
                </div>
                <ul className="space-y-1.5 font-mono text-foreground pl-2">
                  {prob.steps.map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ul>
                <p className="font-bold text-foreground pt-2">
                  Yakuniy javob: <span className="font-mono text-emerald-600 dark:text-emerald-400">{prob.answerNumeric} {prob.answerUnit}</span>
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* 2. 7-11 DIGITAL LIBRARY & KNOWLEDGE MAP */}
        <TabsContent value="library" className="space-y-6 pt-4">
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
            <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <BookOpenIcon className="size-5 text-primary" />
              7–11-sinf Raqamli Kimyo O‘quv Dasturi va Qo‘llanmalar
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TEXTBOOKS.map((b) => (
                <div key={b.grade} className="rounded-2xl border border-border/70 bg-background p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <Badge variant="accentGradient">{b.grade}</Badge>
                    <h4 className="font-bold text-sm text-foreground">{b.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{b.chapters}</p>
                  </div>
                  <Link
                    href={b.labLink}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 pt-2"
                  >
                    Amaliyotga o‘tish →
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
            <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <CompassIcon className="size-5 text-emerald-500" />
              Interaktiv Kimyo Xaritasi (Mavzular Zanjiri)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {KNOWLEDGE_MAP.map((node) => (
                <Link
                  key={node.step}
                  href={node.href}
                  className="group rounded-2xl border border-border/70 bg-muted/30 p-4 hover:border-primary/50 hover:bg-card transition-all flex items-start gap-3"
                >
                  <span className="size-8 rounded-xl bg-primary text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {node.step}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                      {node.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{node.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* 3. SMART FLASHCARDS & 3-LANGUAGE DICTIONARY */}
        <TabsContent value="flashcards" className="space-y-6 pt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Smart Flashcard Flipper */}
            <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-6 shadow-card flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <SparklesIcon className="size-4" />
                  Smart Flashcards ({cardIndex + 1} / {FLASHCARDS.length})
                </span>
                <Badge variant="outline" className="text-xs">
                  Kartani bosing
                </Badge>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="min-h-[160px] rounded-2xl border border-border/80 bg-card p-6 text-center flex flex-col items-center justify-center shadow-sm hover:border-primary/50 transition-all"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  {flipped ? "Javob va Formula" : "Savol"}
                </span>
                <p className="font-display font-bold text-base sm:text-lg text-foreground leading-snug">
                  {flipped ? FLASHCARDS[cardIndex].back : FLASHCARDS[cardIndex].front}
                </p>
              </button>

              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                  }}
                >
                  ← Oldingi
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFlipped((f) => !f)}
                  className="gap-1.5"
                >
                  <RotateCcwIcon className="size-3.5" />
                  Aylantirish
                </Button>
                <Button
                  type="button"
                  variant="accentGradient"
                  size="sm"
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((i) => (i + 1) % FLASHCARDS.length);
                  }}
                >
                  Keyingi →
                </Button>
              </div>
            </div>

            {/* 3-Language Chemistry Dictionary */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-3">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <LanguagesIcon className="size-5 text-primary" />
                Kimyo Lug‘ati (O‘zbek — Rus — Ingliz)
              </h3>
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {DICTIONARY.map((term) => (
                  <div key={term.uz} className="rounded-xl border border-border/60 bg-muted/30 p-3 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-foreground">
                        🇺🇿 {term.uz} · 🇷🇺 {term.ru} · 🇬🇧 {term.en}
                      </span>
                      <span className="font-mono text-primary font-semibold">{term.formula}</span>
                    </div>
                    <p className="text-muted-foreground">{term.def}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* 4. ISOMERS CONSTRUCTOR & UNIVERSITY / CAREERS */}
        <TabsContent value="isomers" className="space-y-6 pt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Isomers Explorer */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <GitBranchIcon className="size-5 text-primary" />
                Organik Kimyo Izomerlar Konstruktori
              </h3>
              <div className="space-y-4">
                {ISOMERS.map((group) => (
                  <div key={group.formula} className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-2.5">
                    <div className="font-mono font-bold text-sm text-primary">{group.formula}</div>
                    <div className="grid gap-2">
                      {group.items.map((iso) => (
                        <div key={iso.name} className="rounded-lg bg-card border border-border/50 p-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div>
                            <b className="text-foreground">{iso.name}</b>{" "}
                            <span className="text-muted-foreground">({iso.type})</span>
                            <div className="font-mono text-primary mt-0.5">{iso.structure}</div>
                          </div>
                          <Badge variant="outline" className="font-mono shrink-0">
                            T_qayn = {iso.bp}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Careers & Universities in Uzbekistan */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <BriefcaseIcon className="size-5 text-emerald-500" />
                Kimyo Kasblari va O‘zbekiston Oliygohlariga Tayyorgarlik
              </h3>
              <div className="space-y-3">
                {CAREERS.map((c) => (
                  <div key={c.title} className="rounded-xl border border-border/60 bg-muted/30 p-4 space-y-1.5 text-xs">
                    <h4 className="font-bold text-sm text-foreground">{c.title}</h4>
                    <p className="text-muted-foreground">
                      <b>Oliygohlar:</b> {c.uni}
                    </p>
                    <p className="text-primary font-semibold">
                      Imtihon bloki: {c.subjects}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
