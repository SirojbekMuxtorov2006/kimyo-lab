"use client";

import * as React from "react";
import {
  AtomIcon,
  BookMarkedIcon,
  FlameIcon,
  FlaskConicalIcon,
  GaugeIcon,
  LayersIcon,
  SearchIcon,
  ShieldAlertIcon,
} from "lucide-react";
import { elements } from "@/data/elements";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface EncyclopediaSubstance {
  id: string;
  formula: string;
  name: string;
  molarMass: number;
  category: "Kislota" | "Asos" | "Tuz" | "Oksid" | "Organik" | "Oddiy modda";
  state: string;
  physical: string;
  chemical: string;
  production: string;
  uses: string;
  safety: string;
}

const ENCYCLOPEDIA_SUBSTANCES: EncyclopediaSubstance[] = [
  {
    id: "h2so4",
    formula: "H₂SO₄",
    name: "Sulfat kislota",
    molarMass: 98.08,
    category: "Kislota",
    state: "Moysimon rangsiz suyuqlik (ρ = 1.84 g/sm³)",
    physical: "Suv bilan har qanday nisbatda aralashadi, kuchli gigroskopik, qaynash harorati 337 °C.",
    chemical: "Ikki negizli kuchli kislota. Suyultirilgani vodorodgacha bo‘lgan metallar bilan H₂ chiqaradi; konsentrlangani kuchli oksidlovchi (Cu bilan SO₂ chiqaradi).",
    production: "Kontakt usulida: FeS₂ → SO₂ → SO₃ (V₂O₅ katalizator) → H₂SO₄.",
    uses: "Mineral o‘g‘itlar (superfosfat), akkumulyator elektroliti, neftni tozalash, bo‘yoqlar ishlab chiqarish.",
    safety: "Kuchli kuydiruvchi! Har doim kislotani suvga ingichka oqim bilan quyish shart.",
  },
  {
    id: "hcl",
    formula: "HCl",
    name: "Xlorid kislota",
    molarMass: 36.46,
    category: "Kislota",
    state: "Rangsiz, o‘tkir hidli suvli eritma (maks. ~37%)",
    physical: "Vodord xlorid gazining suvdagi eritmasi, havoda konsentrlangani 'tutaydi'.",
    chemical: "Bir negizli kuchli kislota. Metallar, asosli oksidlar, ishqorlar va karbonatlar bilan faol reaksiyaga kirishadi. AgNO₃ bilan oq tvorogsimon AgCl↓ beradi.",
    production: "Vodorod va xlor gazlarini sintez qilib suvda yuttirish: H₂ + Cl₂ → 2HCl.",
    uses: "Metall sirtini tozalash, oshqozon shirasi tarkibiy qismi (0.3–0.5%), xlorid tuzlar olish.",
    safety: "Bug‘lari nafas yo‘llarini ta’sirlaydi, mo‘rili shkafda ishlash tavsiya etiladi.",
  },
  {
    id: "naoh",
    formula: "NaOH",
    name: "Natriy gidroksid (Kaustik soda)",
    molarMass: 40.0,
    category: "Asos",
    state: "Oq kristall modda, gigroskopik",
    physical: "Suvda juda yaxshi eriydi va ko‘p issiqlik chiqaradi, qo‘lga sovunsimon tuyuladi.",
    chemical: "Kuchli ishqor. Fenolftaleinni to‘q pushti, lakmusni ko‘k rangga bo‘yaydi. Kislotalar, kislotali oksidlar va amfoter birikmalar (Al, Zn) bilan ta’sirlashadi.",
    production: "Osh tuzi (NaCl) suvli eritmasini elektroliz qilish: 2NaCl + 2H₂O → 2NaOH + H₂↑ + Cl₂↑.",
    uses: "Sovun, qog‘oz, sun’iy tolalar, neft-kimyo va biodizel sanoatida.",
    safety: "Teri va ko‘zni og‘ir kuydiradi. Himoya ko‘zoynagi va qo‘lqop shart!",
  },
  {
    id: "cuso4",
    formula: "CuSO₄·5H₂O",
    name: "Mis(II) sulfat pentagidrat (Mis kuporosi)",
    molarMass: 249.68,
    category: "Tuz",
    state: "Moviy kristall (suvsiz CuSO₄ — oq kukun)",
    physical: "Suvda yaxshi eriydi, moviy eritma hosil qiladi. Qizdirilganda suvini yo‘qotib oqaradi.",
    chemical: "Ishqorlar bilan havorang jelesimon Cu(OH)₂↓ cho‘kmasi beradi. Temir yoki rux bilan siqib chiqariladi: Fe + CuSO₄ → FeSO₄ + Cu↓.",
    production: "Mis oksidini sulfat kislotada eritish yoki misni kons. H₂SO₄ bilan qizdirish.",
    uses: "Qishloq xo‘jaligida fungitsid (bordo suyuqligi), galvanotexnika, suvsizlantiruvchi indikator.",
    safety: "Yutilganda zaharli, qo‘lni yuvish zarur.",
  },
  {
    id: "caco3",
    formula: "CaCO₃",
    name: "Kalsiy karbonat (Marmar, Ohaktosh, Bo‘r)",
    molarMass: 100.09,
    category: "Tuz",
    state: "Oq qattiq kristall yoki amorf modda",
    physical: "Suvda deyarli erimaydi, ammo CO₂ ga boy suvda gidrokarbonat Ca(HCO₃)₂ bo‘lib eriydi.",
    chemical: "900–1000 °C da so‘ndirilmagan ohak va CO₂ ga parchalanadi: CaCO₃ → CaO + CO₂↑. Kislotalar bilan shiddatli CO₂ pufakchalari chiqaradi.",
    production: "Tabiiy ohaktosh va marmar konlaridan qazib olinadi.",
    uses: "Qurilish (sement, ohak), shisha sanoati, qog‘oz va tish pastasi to‘ldiruvchisi.",
    safety: "Xavfsiz tabiiy mineral.",
  },
  {
    id: "kmno4",
    formula: "KMnO₄",
    name: "Kaliy permanganat (Margansovka)",
    molarMass: 158.03,
    category: "Tuz",
    state: "To‘q binafsha, metall yaltiroqligiga ega kristallar",
    physical: "Suvda erib, och pushtidan to‘q binafshagacha rangli eritma beradi.",
    chemical: "Kuchli oksidlovchi (Mn⁺⁷). Qizdirilganda kislorod chiqaradi: 2KMnO₄ → K₂MnO₄ + MnO₂ + O₂↑. Muhitga qarab Mn²⁺ (kislotali), MnO₂ (neytral), MnO₄²⁻ (ishqoriy) ga o‘tadi.",
    production: "MnO₂ ni KOH va oksidlovchi bilan eritib, hosil bo‘lgan K₂MnO₄ ni elektrolitik oksidlash.",
    uses: "Tibbiyotda antiseptik, laboratoriyada kislorod va xlor olish, organik sintez.",
    safety: "Kuchli oksidlovchi: glitserin yoki organik moddalar bilan quruq aralashtirilsa o‘z-o‘zidan alangalanishi mumkin.",
  },
  {
    id: "nh3",
    formula: "NH₃",
    name: "Ammiak",
    molarMass: 17.03,
    category: "Asos",
    state: "Rangsiz, o‘tkir novshadil hidli gaz",
    physical: "Havodan deyarli 2 marta yengil. 1 hajm suvda 700 hajm NH₃ eriydi.",
    chemical: "Suvda erib kuchsiz asos (NH₄OH) hosil qiladi, fenolftaleinni pushti qiladi. Kislotalar bilan oq tutun — ammoniy tuzlarini beradi: NH₃ + HCl → NH₄Cl.",
    production: "Gaber-Bosh sanoat usuli: N₂ + 3H₂ ⇄ 2NH₃ (450 °C, 30 MPa, Fe katalizator).",
    uses: "Azotli o‘g‘itlar (karbamid, ammoniy selitrasi), nitrat kislota ishlab chiqarish.",
    safety: "Ko‘z va nafas yo‘llarini achishtiradi.",
  },
  {
    id: "c2h5oh",
    formula: "C₂H₅OH",
    name: "Etil spirti (Etanol)",
    molarMass: 46.07,
    category: "Organik",
    state: "Rangsiz, uchuvchan, o‘ziga xos hidli suyuqlik",
    physical: "Qaynash harorati 78.3 °C, suv bilan istalgan nisbatda aralashadi.",
    chemical: "Moviy alanga bilan yonadi: C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O. Ishqoriy metallar bilan vodorod chiqaradi, CuO bilan oksidlanib sirka aldegidiga (CH₃CHO) aylanadi.",
    production: "Shakarli moddalarni bijg‘itish yoki etilenni katalitik gidratlash: C₂H₄ + H₂O → C₂H₅OH.",
    uses: "Tibbiyotda antiseptik va erituvchi, organik sintez, yoqilg‘i qo‘shimchasi.",
    safety: "Tez alangalanuvchi suyuqlik! Ochiq olovdan uzoq tuting.",
  },
];

// Orbital subshells in Aufbau order
const AUFBAU_SUBSHELLS: { label: string; l: number; capacity: number; boxes: number }[] = [
  { label: "1s", l: 0, capacity: 2, boxes: 1 },
  { label: "2s", l: 0, capacity: 2, boxes: 1 },
  { label: "2p", l: 1, capacity: 6, boxes: 3 },
  { label: "3s", l: 0, capacity: 2, boxes: 1 },
  { label: "3p", l: 1, capacity: 6, boxes: 3 },
  { label: "4s", l: 0, capacity: 2, boxes: 1 },
  { label: "3d", l: 2, capacity: 10, boxes: 5 },
  { label: "4p", l: 1, capacity: 6, boxes: 3 },
  { label: "5s", l: 0, capacity: 2, boxes: 1 },
  { label: "4d", l: 2, capacity: 10, boxes: 5 },
  { label: "5p", l: 1, capacity: 6, boxes: 3 },
  { label: "6s", l: 0, capacity: 2, boxes: 1 },
  { label: "4f", l: 3, capacity: 14, boxes: 7 },
  { label: "5d", l: 2, capacity: 10, boxes: 5 },
  { label: "6p", l: 1, capacity: 6, boxes: 3 },
  { label: "7s", l: 0, capacity: 2, boxes: 1 },
  { label: "5f", l: 3, capacity: 14, boxes: 7 },
  { label: "6d", l: 2, capacity: 10, boxes: 5 },
  { label: "7p", l: 1, capacity: 6, boxes: 3 },
];

function fillOrbitals(atomicNumber: number) {
  let rem = atomicNumber;
  const filled: { label: string; electrons: number; boxes: number; spins: ("up" | "pair" | "empty")[] }[] = [];

  for (const sub of AUFBAU_SUBSHELLS) {
    if (rem <= 0) break;
    const e = Math.min(rem, sub.capacity);
    rem -= e;

    // Hund's rule: fill each box with "up" spin first, then pair with "down"
    const spins: ("up" | "pair" | "empty")[] = new Array(sub.boxes).fill("empty");
    for (let i = 0; i < sub.boxes && i < e; i++) {
      spins[i] = "up";
    }
    for (let i = sub.boxes; i < e; i++) {
      spins[i - sub.boxes] = "pair";
    }
    filled.push({ label: sub.label, electrons: e, boxes: sub.boxes, spins });
  }
  return filled;
}

export function SubstancesEncyclopediaTool() {
  const [search, setSearch] = React.useState("");
  const [catFilter, setCatFilter] = React.useState<string>("Barchasi");
  const [selectedId, setSelectedId] = React.useState<string>("h2so4");
  const [compareId, setCompareId] = React.useState<string>("naoh");

  // Orbital Lab state
  const [zNumber, setZNumber] = React.useState<number>(26); // Fe by default

  // Gas Law & Stoichiometry state
  const [gasP, setGasP] = React.useState("101.325"); // kPa
  const [gasV, setGasV] = React.useState("22.4"); // L
  const [gasT, setGasT] = React.useState("273.15"); // K
  const [theoMass, setTheoMass] = React.useState("50");
  const [actualMass, setActualMass] = React.useState("42.5");

  const filteredSubstances = ENCYCLOPEDIA_SUBSTANCES.filter((s) => {
    const matchesCat = catFilter === "Barchasi" || s.category === catFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.formula.toLowerCase().includes(search.toLowerCase()) ||
      s.uses.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const currentSub = ENCYCLOPEDIA_SUBSTANCES.find((s) => s.id === selectedId) ?? ENCYCLOPEDIA_SUBSTANCES[0];
  const compareSub = ENCYCLOPEDIA_SUBSTANCES.find((s) => s.id === compareId) ?? ENCYCLOPEDIA_SUBSTANCES[2];

  const currentElement = elements.find((el) => el.atomicNumber === zNumber) ?? elements[25];
  const orbitals = fillOrbitals(currentElement.atomicNumber);
  const unpairedCount = orbitals.reduce(
    (sum, o) => sum + o.spins.filter((sp) => sp === "up").length,
    0
  );

  // PV = nRT => n = PV / (R*T), where R = 8.314 J/(mol*K)
  const pVal = parseFloat(gasP) || 0;
  const vVal = parseFloat(gasV) || 0;
  const tVal = parseFloat(gasT) || 273.15;
  const gasMoles = tVal > 0 ? (pVal * vVal) / (8.314 * tVal) : 0;
  const gasMolecules = gasMoles * 6.022; // * 10^23

  const mTheo = parseFloat(theoMass) || 0;
  const mAct = parseFloat(actualMass) || 0;
  const yieldPercent = mTheo > 0 ? (mAct / mTheo) * 100 : 0;

  return (
    <div className="space-y-6">
      <Tabs defaultValue="encyclopedia" className="w-full">
        <TabsList className="grid grid-cols-1 sm:grid-cols-3 h-auto p-1.5 bg-muted/60 rounded-2xl">
          <TabsTrigger value="encyclopedia" className="py-2.5 text-xs sm:text-sm gap-2 rounded-xl">
            <BookMarkedIcon className="size-4" />
            Moddalar Ensiklopediyasi
          </TabsTrigger>
          <TabsTrigger value="orbitals" className="py-2.5 text-xs sm:text-sm gap-2 rounded-xl">
            <LayersIcon className="size-4" />
            Elektron Orbitallar (s, p, d, f)
          </TabsTrigger>
          <TabsTrigger value="gas_stoich" className="py-2.5 text-xs sm:text-sm gap-2 rounded-xl">
            <GaugeIcon className="size-4" />
            Gaz Qonunlari & Unum (η%)
          </TabsTrigger>
        </TabsList>

        {/* 1. SUBSTANCES ENCYCLOPEDIA */}
        <TabsContent value="encyclopedia" className="space-y-6 pt-4">
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1">
                <SearchIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Modda nomi, formulasi yoki ishlatilishi bo‘yicha qidiring..."
                  className="pl-9 h-11 rounded-xl"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Barchasi", "Kislota", "Asos", "Tuz", "Organik"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all",
                      catFilter === cat
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/50 text-muted-foreground border-border/60 hover:text-foreground"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Substance chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {filteredSubstances.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedId(sub.id)}
                  className={cn(
                    "p-3 rounded-xl border text-left transition-all",
                    selectedId === sub.id
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-border/60 bg-background hover:border-primary/40"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-sm text-primary">{sub.formula}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {sub.category}
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-foreground mt-1 truncate">{sub.name}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">M = {sub.molarMass} g/mol</p>
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Substance Card + Comparison */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-primary/25 bg-card p-6 shadow-card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-2xl sm:text-3xl font-black text-primary">
                      {currentSub.formula}
                    </span>
                    <Badge variant="accentGradient">{currentSub.category}</Badge>
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground mt-1">
                    {currentSub.name}
                  </h3>
                </div>
                <div className="text-right font-mono text-xs text-muted-foreground">
                  <div>Molyar massa:</div>
                  <div className="text-base font-bold text-foreground">{currentSub.molarMass} g/mol</div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
                <div className="rounded-xl bg-muted/40 p-3.5 border border-border/50">
                  <span className="font-bold text-foreground block mb-1">Agregat holati va fizik xossalari:</span>
                  <p className="text-muted-foreground leading-relaxed">{currentSub.state}. {currentSub.physical}</p>
                </div>
                <div className="rounded-xl bg-muted/40 p-3.5 border border-border/50">
                  <span className="font-bold text-foreground block mb-1">Olinishi (Sanoat va laboratoriya):</span>
                  <p className="text-muted-foreground leading-relaxed">{currentSub.production}</p>
                </div>
                <div className="rounded-xl bg-muted/40 p-3.5 border border-border/50 sm:col-span-2">
                  <span className="font-bold text-foreground block mb-1">Kimyoviy xossalari va sifat reaksiyalari:</span>
                  <p className="text-muted-foreground leading-relaxed">{currentSub.chemical}</p>
                </div>
                <div className="rounded-xl bg-muted/40 p-3.5 border border-border/50">
                  <span className="font-bold text-foreground block mb-1">Qo‘llanilishi:</span>
                  <p className="text-muted-foreground leading-relaxed">{currentSub.uses}</p>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-3.5 border border-amber-500/30">
                  <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-1">
                    <ShieldAlertIcon className="size-4" /> Xavfsizlik qoidasi:
                  </span>
                  <p className="text-muted-foreground leading-relaxed">{currentSub.safety}</p>
                </div>
              </div>
            </div>

            {/* Side-by-side comparison box */}
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-sm text-foreground">Moddalarni Taqqoslash</h4>
                <select
                  value={compareId}
                  onChange={(e) => setCompareId(e.target.value)}
                  className="text-xs rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono"
                >
                  {ENCYCLOPEDIA_SUBSTANCES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.formula} ({s.name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-muted/40">
                  <div>
                    <span className="text-muted-foreground block">1-modda</span>
                    <b className="font-mono text-primary text-sm">{currentSub.formula}</b>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">2-modda</span>
                    <b className="font-mono text-cyan-600 dark:text-cyan-400 text-sm">{compareSub.formula}</b>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl border border-border/50">
                  <div>
                    <span className="text-muted-foreground block">Sinfi:</span>
                    <b>{currentSub.category}</b>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Sinfi:</span>
                    <b>{compareSub.category}</b>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl border border-border/50">
                  <div>
                    <span className="text-muted-foreground block">Molyar massasi:</span>
                    <b className="font-mono">{currentSub.molarMass} g/mol</b>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Molyar massasi:</span>
                    <b className="font-mono">{compareSub.molarMass} g/mol</b>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl border border-border/50">
                  <span className="text-muted-foreground block mb-1">Massalar nisbati:</span>
                  <span className="font-mono font-bold text-foreground">
                    1 : {(compareSub.molarMass / currentSub.molarMass).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* 2. ELECTRON CONFIGURATION & ORBITAL LAB */}
        <TabsContent value="orbitals" className="space-y-6 pt-4">
          <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
                  <AtomIcon className="size-5 text-primary" />
                  Elektron Konfiguratsiyasi Laboratoriyasi (Aufbau, Hund, Pauli)
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  118 ta elementdan istalganini tanlang — kvant katakchalari va toq elektronlar avtomatik quriladi
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Element:</label>
                <select
                  value={zNumber}
                  onChange={(e) => setZNumber(Number(e.target.value))}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-xs sm:text-sm font-semibold"
                >
                  {elements.map((el) => (
                    <option key={el.atomicNumber} value={el.atomicNumber}>
                      #{el.atomicNumber} {el.symbol} — {el.name.uz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected element banner */}
            <div className="grid gap-4 sm:grid-cols-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan/10 p-5">
              <div>
                <span className="text-xs text-muted-foreground">Element va Zaryadi</span>
                <div className="font-mono text-2xl font-black text-foreground mt-0.5">
                  {currentElement.symbol} (Z = {currentElement.atomicNumber})
                </div>
                <span className="text-xs text-primary font-semibold">{currentElement.name.uz}</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Elektron konfiguratsiya</span>
                <div className="font-mono text-sm font-bold text-foreground mt-1">
                  {currentElement.electronConfiguration}
                </div>
                <span className="text-[11px] text-muted-foreground">Blok: {currentElement.block}-element</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Qavatlar bo‘yicha (Bohr)</span>
                <div className="font-mono text-sm font-bold text-foreground mt-1">
                  {currentElement.shells.join(" · ")}
                </div>
                <span className="text-[11px] text-muted-foreground">{currentElement.period}-davr</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Toq elektronlar (Hund qoidasi)</span>
                <div className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {unpairedCount} ta
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {unpairedCount > 0 ? "Paramagnit xossali" : "Diamagnit (barchasi juft)"}
                </span>
              </div>
            </div>

            {/* Quantum Boxes Visualization */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Kvant katakchalari (↑ — birinchi spin, ↑↓ — Pauli juftligi)
              </h4>
              <div className="flex flex-wrap gap-3">
                {orbitals.map((orb) => (
                  <div
                    key={orb.label}
                    className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-mono font-bold">
                      <span className="text-primary">{orb.label}</span>
                      <span className="text-muted-foreground">{orb.electrons}e⁻</span>
                    </div>
                    <div className="flex gap-1">
                      {orb.spins.map((sp, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "size-8 rounded-lg border flex items-center justify-center font-mono text-xs font-extrabold",
                            sp === "pair"
                              ? "border-primary/50 bg-primary/15 text-primary"
                              : sp === "up"
                              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "border-border/50 bg-background text-muted-foreground/30"
                          )}
                        >
                          {sp === "pair" ? "↑↓" : sp === "up" ? "↑" : "·"}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* 3. GAS LAWS & REACTION YIELD */}
        <TabsContent value="gas_stoich" className="space-y-6 pt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Ideal Gas Law PV = nRT */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <FlameIcon className="size-5 text-primary" />
                Mendeleyev-Klapeyron Gaz Qonuni (PV = nRT)
              </h3>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Bosim P (kPa)</label>
                  <Input
                    type="number"
                    value={gasP}
                    onChange={(e) => setGasP(e.target.value)}
                    className="mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Hajm V (litr)</label>
                  <Input
                    type="number"
                    value={gasV}
                    onChange={(e) => setGasV(e.target.value)}
                    className="mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Harorat T (Kelvin)</label>
                  <Input
                    type="number"
                    value={gasT}
                    onChange={(e) => setGasT(e.target.value)}
                    className="mt-1 font-mono"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1">
                <div className="text-xs text-muted-foreground">Gazning modda miqdori (n = PV / RT):</div>
                <div className="font-mono text-2xl font-black text-primary">
                  {gasMoles.toFixed(4)} mol
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  Molekulalar soni N ≈ {gasMolecules.toFixed(3)} × 10²³ ta (R = 8.314 J/mol·K)
                </div>
              </div>
            </div>

            {/* Reaction Yield Calculator */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card space-y-4">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <FlaskConicalIcon className="size-5 text-emerald-500" />
                Reaksiya Unumi (η%) va Stexiometriya
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">
                    Nazariy maksimal massa (m_nazariy, g)
                  </label>
                  <Input
                    type="number"
                    value={theoMass}
                    onChange={(e) => setTheoMass(e.target.value)}
                    className="mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">
                    Amalda olingan massa (m_amaliy, g)
                  </label>
                  <Input
                    type="number"
                    value={actualMass}
                    onChange={(e) => setActualMass(e.target.value)}
                    className="mt-1 font-mono"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 space-y-1">
                <div className="text-xs text-muted-foreground">
                  Reaksiya unumi (η = m_amaliy / m_nazariy × 100%):
                </div>
                <div className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {yieldPercent.toFixed(2)} %
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  Yo‘qotish (isrof): {Math.max(0, mTheo - mAct).toFixed(2)} g
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
