"use client";

import * as React from "react";
import { AtomIcon, BeakerIcon, LayersIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type OrganicClassId =
  | "alkane"
  | "alkene"
  | "alkyne"
  | "alcohol"
  | "aldehyde"
  | "ketone"
  | "acid"
  | "amine"
  | "arene";

interface OrganicClassInfo {
  id: OrganicClassId;
  label: string;
  generalFormula: string;
  groupName: string;
  suffix: string;
  minC: number;
  maxC: number;
  hybridization: string;
  characteristicReaction: string;
}

const ORGANIC_CLASSES: OrganicClassInfo[] = [
  {
    id: "alkane",
    label: "Alkanlar",
    generalFormula: "CₙH₂ₙ₊₂",
    groupName: "C–C yakka bog‘",
    suffix: "an",
    minC: 1,
    maxC: 10,
    hybridization: "sp³ (109.5°, tetraedrik)",
    characteristicReaction: "Radikal o‘rin olish (Cl₂, hν) va to‘liq yonish",
  },
  {
    id: "alkene",
    label: "Alkenlar",
    generalFormula: "CₙH₂ₙ",
    groupName: "C=C qo‘sh bog‘",
    suffix: "en",
    minC: 2,
    maxC: 10,
    hybridization: "sp² (120°, yassi trigonal)",
    characteristicReaction: "Bromli suvni va KMnO₄ ni rangsizlantirish (AdE), polimerlanish",
  },
  {
    id: "alkyne",
    label: "Alkinlar",
    generalFormula: "CₙH₂ₙ₋₂",
    groupName: "C≡C uch bog‘",
    suffix: "in",
    minC: 2,
    maxC: 10,
    hybridization: "sp (180°, chiziqli)",
    characteristicReaction: "Kucherov reaksiyasi (H₂O, Hg²⁺), gidrogenlash, bromli suvni rangsizlantirish",
  },
  {
    id: "alcohol",
    label: "Spirtlar",
    generalFormula: "CₙH₂ₙ₊₁OH",
    groupName: "–OH gidroksil",
    suffix: "anol",
    minC: 1,
    maxC: 8,
    hybridization: "sp³ (uglerod va kislorod)",
    characteristicReaction: "Natriy bilan H₂ chiqarish, degidratatsiya, kislotalar bilan eterifikatsiya",
  },
  {
    id: "aldehyde",
    label: "Aldegidlar",
    generalFormula: "CₙH₂ₙO (R–CHO)",
    groupName: "–CHO aldegid",
    suffix: "anal",
    minC: 1,
    maxC: 8,
    hybridization: "sp² (karbonil uglerodi)",
    characteristicReaction: "«Kumush ko‘zgu» (Tollens) va Cu(OH)₂ bilan qizil Cu₂O↓ hosil qilish",
  },
  {
    id: "ketone",
    label: "Ketonlar",
    generalFormula: "CₙH₂ₙO (R–CO–R')",
    groupName: "–CO– karbonil",
    suffix: "anon",
    minC: 3,
    maxC: 8,
    hybridization: "sp² (karbonil uglerodi)",
    characteristicReaction: "Ikkilamchi spirtlargacha qaytarilish (H₂/Ni); kumush ko‘zgu bermaydi",
  },
  {
    id: "acid",
    label: "Karbon kislotalar",
    generalFormula: "CₙH₂ₙO₂ (R–COOH)",
    groupName: "–COOH karboksil",
    suffix: "an kislota",
    minC: 1,
    maxC: 8,
    hybridization: "sp² (karboksil uglerodi)",
    characteristicReaction: "Ishqorlar, karbonatlar bilan tuz berish; spirtlar bilan murakkab efir (eterifikatsiya)",
  },
  {
    id: "amine",
    label: "Aminlar",
    generalFormula: "CₙH₂ₙ₊₁NH₂",
    groupName: "–NH₂ amino",
    suffix: "ilamin",
    minC: 1,
    maxC: 6,
    hybridization: "sp³ (azotda bo‘linmagan juft)",
    characteristicReaction: "Asosli xossa: kislotalar bilan alkilammoniy tuzlari hosil qiladi",
  },
  {
    id: "arene",
    label: "Arenlar (Benzol)",
    generalFormula: "CₙH₂ₙ₋₆",
    groupName: "Aromatik halqa (6π)",
    suffix: "benzol",
    minC: 6,
    maxC: 8,
    hybridization: "sp² (delokallashgan π-tizim)",
    characteristicReaction: "Elektrofil o‘rin olish: nitrolash (HNO₃/H₂SO₄), bromlash (FeBr₃)",
  },
];

const ROOTS = ["", "Met", "Et", "Prop", "But", "Pent", "Geks", "Gept", "Okt", "Non", "Dek"];
const ALKANE_ISOMERS: Record<number, number> = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 5, 7: 9, 8: 18, 9: 35, 10: 75 };

function sub(n: number) {
  if (n <= 1) return "";
  return String(n)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)] ?? d)
    .join("");
}

function buildOrganicMolecule(cls: OrganicClassId, n: number) {
  const root = ROOTS[n] ?? `C${n}`;
  let c = n;
  let h = 2 * n + 2;
  let o = 0;
  let nAtom = 0;
  let iupac = "";
  let semi = "";

  if (cls === "alkane") {
    h = 2 * n + 2;
    iupac = `${root}an`;
    semi = n === 1 ? "CH₄" : n === 2 ? "CH₃–CH₃" : `CH₃–(CH₂)${sub(n - 2)}–CH₃`;
  } else if (cls === "alkene") {
    h = 2 * n;
    iupac = n <= 3 ? `${root}en` : `${root}-1-en`;
    semi = n === 2 ? "CH₂=CH₂" : n === 3 ? "CH₂=CH–CH₃" : `CH₂=CH–(CH₂)${sub(n - 3)}–CH₃`;
  } else if (cls === "alkyne") {
    h = 2 * n - 2;
    iupac = n <= 3 ? `${root}in` : `${root}-1-in`;
    semi = n === 2 ? "CH≡CH" : n === 3 ? "CH≡C–CH₃" : `CH≡C–(CH₂)${sub(n - 3)}–CH₃`;
  } else if (cls === "alcohol") {
    h = 2 * n + 2;
    o = 1;
    iupac = n <= 2 ? `${root}anol` : `${root}an-1-ol`;
    semi = n === 1 ? "CH₃–OH" : n === 2 ? "CH₃–CH₂–OH" : `CH₃–(CH₂)${sub(n - 2)}–CH₂–OH`;
  } else if (cls === "aldehyde") {
    h = 2 * n;
    o = 1;
    iupac = `${root}anal`;
    semi = n === 1 ? "H–CHO" : n === 2 ? "CH₃–CHO" : `CH₃–(CH₂)${sub(n - 2)}–CHO`;
  } else if (cls === "ketone") {
    h = 2 * n;
    o = 1;
    iupac = n === 3 ? "Propanon (Atseton)" : `${root}an-2-on`;
    semi = n === 3 ? "CH₃–CO–CH₃" : `CH₃–CO–(CH₂)${sub(n - 3)}–CH₃`;
  } else if (cls === "acid") {
    h = 2 * n;
    o = 2;
    iupac = n === 1 ? "Metan kislota (Chumoli)" : n === 2 ? "Etan kislota (Sirka)" : `${root}an kislota`;
    semi = n === 1 ? "H–COOH" : n === 2 ? "CH₃–COOH" : `CH₃–(CH₂)${sub(n - 2)}–COOH`;
  } else if (cls === "amine") {
    h = 2 * n + 3;
    nAtom = 1;
    iupac = `${root}ilamin`;
    semi = n === 1 ? "CH₃–NH₂" : `CH₃–(CH₂)${sub(n - 2)}–CH₂–NH₂`;
  } else if (cls === "arene") {
    c = n;
    h = 2 * n - 6;
    iupac = n === 6 ? "Benzol" : n === 7 ? "Metilbenzol (Toluol)" : "Etilbenzol / Ksilol";
    semi = n === 6 ? "C₆H₆ (halqa)" : n === 7 ? "C₆H₅–CH₃" : "C₆H₅–C₂H₅";
  }

  const formula = `C${sub(c)}H${sub(h)}${o > 0 ? `O${sub(o)}` : ""}${nAtom > 0 ? `N${sub(nAtom)}` : ""}`;
  const molarMass = (c * 12.011 + h * 1.008 + o * 15.999 + nAtom * 14.007).toFixed(2);
  const isomerNote =
    cls === "alkane"
      ? `Struktura izomerlari soni: ${ALKANE_ISOMERS[n] ?? "ko‘p"} ta`
      : cls === "alkene"
        ? "Zanjir, qo‘sh bog‘ o‘rni, sinflararo (sikloalkan) va geometrik (sis-/trans-) izomeriya mavjud."
        : cls === "alcohol"
          ? "Zanjir, –OH o‘rni va sinflararo (oddiy efirlar) izomeriya mavjud."
          : cls === "aldehyde" || cls === "ketone"
            ? "Aldegid va ketonlar bir-biriga sinflararo izomer hisoblanadi (CₙH₂ₙO)."
            : cls === "acid"
              ? "Karbon kislotalar murakkab efirlar bilan sinflararo izomerdir (CₙH₂ₙO₂)."
              : "Tuzilish va o‘rinbosar joylashuvi bo‘yicha izomerlar hosil qiladi.";

  return { iupac, formula, semi, molarMass, isomerNote, c };
}

export function OrganicStudioTool() {
  const [cls, setCls] = React.useState<OrganicClassId>("alkene");
  const [carbons, setCarbons] = React.useState<number>(3);

  const info = ORGANIC_CLASSES.find((item) => item.id === cls) ?? ORGANIC_CLASSES[0];
  const safeC = Math.min(Math.max(carbons, info.minC), info.maxC);
  const mol = buildOrganicMolecule(cls, safeC);

  function selectClass(id: OrganicClassId) {
    const nextInfo = ORGANIC_CLASSES.find((item) => item.id === id) ?? ORGANIC_CLASSES[0];
    setCls(id);
    setCarbons((prev) => Math.min(Math.max(prev, nextInfo.minC), nextInfo.maxC));
  }

  // Generate 2D zigzag skeletal SVG points
  const points = React.useMemo(() => {
    if (cls === "arene") {
      const cx = 140;
      const cy = 70;
      const r = 40;
      return Array.from({ length: 6 }, (_, i) => {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
      });
    }
    const stepX = Math.min(46, 260 / Math.max(safeC, 2));
    const startX = 40;
    return Array.from({ length: safeC }, (_, i) => ({
      x: startX + i * stepX,
      y: i % 2 === 0 ? 85 : 52,
    }));
  }, [cls, safeC]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-violet-500/5 p-6 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-400">
              <SparklesIcon className="size-3.5" />
              Organic Chemistry Studio
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
              Interaktiv Organik Konstruktor & IUPAC Nomlash
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Organik sinf va uglerod zanjiri uzunligini tanlang — tizim 2D struktura, IUPAC nomi, formula, gibridlanish va reaksiyalarni darhol aniqlaydi.
            </p>
          </div>
          <Link
            href="/molecules"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <AtomIcon className="size-4" /> 3D Molekula Studiyasi →
          </Link>
        </div>

        {/* Organic class selector */}
        <div className="mt-5 flex flex-wrap gap-2">
          {ORGANIC_CLASSES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectClass(item.id)}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                cls === item.id
                  ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                  : "border-border bg-background text-muted-foreground hover:border-violet-500/40 hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Carbon chain length slider */}
        <div className="mt-5 rounded-2xl border border-border/70 bg-muted/40 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Uglerod atomlari soni (n)
            </span>
            <span className="rounded-lg bg-primary px-2.5 py-0.5 font-mono text-sm font-bold text-primary-foreground">
              C = {safeC}
            </span>
          </div>
          <input
            type="range"
            min={info.minC}
            max={info.maxC}
            value={safeC}
            onChange={(e) => setCarbons(Number(e.target.value))}
            aria-label="Uglerod atomlari soni"
            className="mt-3 h-2 w-full cursor-pointer accent-violet-600"
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>C{info.minC}</span>
            <span>Umumiy formula: {info.generalFormula}</span>
            <span>C{info.maxC}</span>
          </div>
        </div>
      </div>

      {/* Main Output Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 2D Skeletal Structure Canvas */}
        <div className="flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-6 shadow-card lg:col-span-6">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="font-mono text-xs">
              2D Struktura
            </Badge>
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {info.groupName}
            </span>
          </div>

          <div className="my-4 flex min-h-[170px] items-center justify-center rounded-2xl border border-border/60 bg-muted/30 p-4">
            <svg viewBox="0 0 380 140" className="h-36 w-full max-w-md" role="img" aria-label={mol.iupac}>
              {cls === "arene" ? (
                <>
                  <polygon
                    points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-primary"
                  />
                  <circle
                    cx="140"
                    cy="70"
                    r="23"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    className="text-violet-500"
                  />
                  {safeC >= 7 && (
                    <>
                      <line x1={points[0].x} y1={points[0].y} x2={points[0].x + 42} y2={points[0].y} stroke="currentColor" strokeWidth="3" className="text-primary" />
                      <text x={points[0].x + 48} y={points[0].y + 5} className="fill-foreground font-mono text-[13px] font-bold">
                        {safeC === 7 ? "CH₃" : "C₂H₅"}
                      </text>
                    </>
                  )}
                </>
              ) : (
                <>
                  {points.map((p, idx) => {
                    if (idx === points.length - 1) return null;
                    const next = points[idx + 1];
                    const isDouble = (cls === "alkene" && idx === 0);
                    const isTriple = (cls === "alkyne" && idx === 0);
                    return (
                      <g key={idx}>
                        <line x1={p.x} y1={p.y} x2={next.x} y2={next.y} stroke="currentColor" strokeWidth="3" className="text-primary" />
                        {isDouble && (
                          <line x1={p.x} y1={p.y - 6} x2={next.x} y2={next.y - 6} stroke="currentColor" strokeWidth="2.5" className="text-cyan-500" />
                        )}
                        {isTriple && (
                          <>
                            <line x1={p.x} y1={p.y - 6} x2={next.x} y2={next.y - 6} stroke="currentColor" strokeWidth="2.2" className="text-cyan-500" />
                            <line x1={p.x} y1={p.y + 6} x2={next.x} y2={next.y + 6} stroke="currentColor" strokeWidth="2.2" className="text-cyan-500" />
                          </>
                        )}
                      </g>
                    );
                  })}
                  {points.map((p, idx) => (
                    <g key={`node-${idx}`}>
                      <circle cx={p.x} cy={p.y} r="10" className="fill-card stroke-primary" strokeWidth="2" />
                      <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-foreground font-mono text-[10px] font-bold">
                        C{idx + 1}
                      </text>
                    </g>
                  ))}
                  {/* Functional group terminal badge */}
                  {points.length > 0 && (cls === "alcohol" || cls === "aldehyde" || cls === "acid" || cls === "amine") && (
                    <g>
                      <line
                        x1={points[points.length - 1].x + 10}
                        y1={points[points.length - 1].y}
                        x2={points[points.length - 1].x + 36}
                        y2={points[points.length - 1].y}
                        stroke="currentColor"
                        strokeWidth="3"
                        className="text-violet-500"
                      />
                      <text
                        x={points[points.length - 1].x + 42}
                        y={points[points.length - 1].y + 5}
                        className="fill-violet-600 dark:fill-violet-400 font-mono text-[13px] font-extrabold"
                      >
                        {cls === "alcohol" ? "OH" : cls === "aldehyde" ? "=O (H)" : cls === "acid" ? "OOH" : "NH₂"}
                      </text>
                    </g>
                  )}
                  {cls === "ketone" && points[1] && (
                    <g>
                      <line x1={points[1].x - 3} y1={points[1].y - 10} x2={points[1].x - 3} y2={points[1].y - 30} stroke="currentColor" strokeWidth="2.5" className="text-rose-500" />
                      <line x1={points[1].x + 3} y1={points[1].y - 10} x2={points[1].x + 3} y2={points[1].y - 30} stroke="currentColor" strokeWidth="2.5" className="text-rose-500" />
                      <text x={points[1].x} y={points[1].y - 34} textAnchor="middle" className="fill-rose-500 font-mono text-[13px] font-extrabold">
                        O
                      </text>
                    </g>
                  )}
                </>
              )}
            </svg>
          </div>

          <div className="rounded-xl bg-muted/50 px-4 py-3 font-mono text-sm font-bold text-foreground">
            Yarim struktura: <span className="text-primary">{mol.semi}</span>
          </div>
        </div>

        {/* Scientific Properties */}
        <div className="space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-card lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">IUPAC Nomi</p>
              <h3 className="mt-0.5 text-2xl font-black text-foreground">{mol.iupac}</h3>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-black text-primary">{mol.formula}</p>
              <p className="text-xs text-muted-foreground">Mr = {mol.molarMass} g/mol</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border/70 bg-muted/30 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <LayersIcon className="size-3.5 text-primary" /> Gibridlanish & Geometriya
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">{info.hybridization}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/30 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <BeakerIcon className="size-3.5 text-violet-500" /> Funksional guruh
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">{info.groupName}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Xarakterli reaksiyalar
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{info.characteristicReaction}</p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Izomeriya</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{mol.isomerNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
