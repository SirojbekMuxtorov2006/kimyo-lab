import { elements, type ChemicalElement } from "../../data/elements";
import { calculateMolarMass, parseFormula } from "./calculator";
import { ELEMENT_BY_SYMBOL, getElementValenceInfo } from "./elements-lab";

export type ProblemType = "stoichiometry" | "atom" | "moles" | "mass-fraction" | "solution";
export type ProblemDifficulty = "easy" | "medium" | "hard";

export interface ProblemStep {
  id: string;
  title: string;
  formulaHint: string;
  question: string;
  unit: string;
  expected: number;
  /** True for exact integer answers like proton/neutron/shell counts. */
  exactInteger?: boolean;
  explanation: string;
}

export interface ChemistryProblem {
  id: string;
  type: ProblemType;
  difficulty: ProblemDifficulty;
  title: string;
  badge: string;
  statement: string;
  given: string[];
  find: string[];
  equation?: string;
  elementSymbol?: string;
  steps: ProblemStep[];
  finalSummary: string;
}

export interface StoichiometryTemplate {
  reactionId: string;
  title: string;
  equation: string;
  reactantFormula: string;
  reactantDisplay: string;
  reactantName: string;
  reactantCoeff: number;
  productFormula: string;
  productDisplay: string;
  productName: string;
  productCoeff: number;
  isGasProduct: boolean;
  defaultMass: number;
}

export const STOICHIOMETRY_TEMPLATES: StoichiometryTemplate[] = [
  {
    reactionId: "zinc-hcl",
    title: "Rux va xlorid kislota reaksiyasi",
    equation: "Zn + 2HCl → ZnCl₂ + H₂↑",
    reactantFormula: "Zn",
    reactantDisplay: "Zn",
    reactantName: "rux",
    reactantCoeff: 1,
    productFormula: "H2",
    productDisplay: "H₂",
    productName: "vodorod gazi",
    productCoeff: 1,
    isGasProduct: true,
    defaultMass: 13,
  },
  {
    reactionId: "carbonate-marble",
    title: "Marmardan CO₂ olish",
    equation: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑",
    reactantFormula: "CaCO3",
    reactantDisplay: "CaCO₃",
    reactantName: "kalsiy karbonat",
    reactantCoeff: 1,
    productFormula: "CO2",
    productDisplay: "CO₂",
    productName: "karbonat angidrid gazi",
    productCoeff: 1,
    isGasProduct: true,
    defaultMass: 20,
  },
  {
    reactionId: "sodium-water",
    title: "Natriyning suv bilan reaksiyasi",
    equation: "2Na + 2H₂O → 2NaOH + H₂↑",
    reactantFormula: "Na",
    reactantDisplay: "Na",
    reactantName: "natriy",
    reactantCoeff: 2,
    productFormula: "NaOH",
    productDisplay: "NaOH",
    productName: "natriy gidroksid",
    productCoeff: 2,
    isGasProduct: false,
    defaultMass: 4.6,
  },
  {
    reactionId: "potassium-water",
    title: "Kaliyning suv bilan reaksiyasi",
    equation: "2K + 2H₂O → 2KOH + H₂↑",
    reactantFormula: "K",
    reactantDisplay: "K",
    reactantName: "kaliy",
    reactantCoeff: 2,
    productFormula: "H2",
    productDisplay: "H₂",
    productName: "vodorod gazi",
    productCoeff: 1,
    isGasProduct: true,
    defaultMass: 7.8,
  },
  {
    reactionId: "aluminium-hcl",
    title: "Alyuminiy va xlorid kislota",
    equation: "2Al + 6HCl → 2AlCl₃ + 3H₂↑",
    reactantFormula: "Al",
    reactantDisplay: "Al",
    reactantName: "alyuminiy",
    reactantCoeff: 2,
    productFormula: "H2",
    productDisplay: "H₂",
    productName: "vodorod gazi",
    productCoeff: 3,
    isGasProduct: true,
    defaultMass: 5.4,
  },
  {
    reactionId: "copper-silver",
    title: "“Kumush daraxti” (Cu + AgNO₃)",
    equation: "Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag↓",
    reactantFormula: "Cu",
    reactantDisplay: "Cu",
    reactantName: "mis",
    reactantCoeff: 1,
    productFormula: "Ag",
    productDisplay: "Ag",
    productName: "kumush cho‘kmasi",
    productCoeff: 2,
    isGasProduct: false,
    defaultMass: 6.35,
  },
  {
    reactionId: "neutralization-hcl",
    title: "Kislota va ishqor neytrallanishi",
    equation: "HCl + NaOH → NaCl + H₂O",
    reactantFormula: "NaOH",
    reactantDisplay: "NaOH",
    reactantName: "natriy gidroksid",
    reactantCoeff: 1,
    productFormula: "NaCl",
    productDisplay: "NaCl",
    productName: "natriy xlorid tuzi",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 8,
  },
  {
    reactionId: "silver-chloride",
    title: "Kumush xlorid cho‘kmasi olish",
    equation: "AgNO₃ + NaCl → AgCl↓ + NaNO₃",
    reactantFormula: "NaCl",
    reactantDisplay: "NaCl",
    reactantName: "natriy xlorid",
    reactantCoeff: 1,
    productFormula: "AgCl",
    productDisplay: "AgCl",
    productName: "kumush xlorid cho‘kmasi",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 11.7,
  },
  {
    reactionId: "barium-sulfate",
    title: "Bariy sulfat cho‘kmasi olish",
    equation: "BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl",
    reactantFormula: "H2SO4",
    reactantDisplay: "H₂SO₄",
    reactantName: "sulfat kislota",
    reactantCoeff: 1,
    productFormula: "BaSO4",
    productDisplay: "BaSO₄",
    productName: "bariy sulfat cho‘kmasi",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 19.6,
  },
  {
    reactionId: "copper-hydroxide",
    title: "Mis(II) gidroksid cho‘kmasi olish",
    equation: "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄",
    reactantFormula: "CuSO4",
    reactantDisplay: "CuSO₄",
    reactantName: "mis(II) sulfat",
    reactantCoeff: 1,
    productFormula: "Cu(OH)2",
    productDisplay: "Cu(OH)₂",
    productName: "mis(II) gidroksid cho‘kmasi",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 16,
  },
  {
    reactionId: "iron-copper",
    title: "Temir yordamida misni siqib chiqarish",
    equation: "Fe + CuSO₄ → FeSO₄ + Cu",
    reactantFormula: "Fe",
    reactantDisplay: "Fe",
    reactantName: "temir",
    reactantCoeff: 1,
    productFormula: "Cu",
    productDisplay: "Cu",
    productName: "ajralgan mis",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 11.2,
  },
  {
    reactionId: "peroxide-decomposition",
    title: "Vodorod peroksiddan kislorod olish",
    equation: "2H₂O₂ →(MnO₂) 2H₂O + O₂↑",
    reactantFormula: "H2O2",
    reactantDisplay: "H₂O₂",
    reactantName: "vodorod peroksid",
    reactantCoeff: 2,
    productFormula: "O2",
    productDisplay: "O₂",
    productName: "kislorod gazi",
    productCoeff: 1,
    isGasProduct: true,
    defaultMass: 6.8,
  },
  {
    reactionId: "iron-sulfur",
    title: "Temir va oltingugurt birikishi",
    equation: "Fe + S →(t°) FeS",
    reactantFormula: "Fe",
    reactantDisplay: "Fe",
    reactantName: "temir",
    reactantCoeff: 1,
    productFormula: "FeS",
    productDisplay: "FeS",
    productName: "temir(II) sulfid",
    productCoeff: 1,
    isGasProduct: false,
    defaultMass: 14,
  },
  {
    reactionId: "magnesium-oxygen",
    title: "Magniyning kislorodda yonishi",
    equation: "2Mg + O₂ →(t°) 2MgO",
    reactantFormula: "Mg",
    reactantDisplay: "Mg",
    reactantName: "magniy",
    reactantCoeff: 2,
    productFormula: "MgO",
    productDisplay: "MgO",
    productName: "magniy oksid",
    productCoeff: 2,
    isGasProduct: false,
    defaultMass: 4.8,
  },
];

export const PROBLEM_TYPE_LABELS: Record<ProblemType, { label: string; short: string; description: string }> = {
  stoichiometry: {
    label: "Reaksiya tenglamasi bo‘yicha",
    short: "Tenglama",
    description: "Laboratoriya reaksiyasi asosida hosil bo‘lgan modda massasi yoki gaz hajmini topish.",
  },
  atom: {
    label: "Atom tuzilishi (118 element)",
    short: "Atom",
    description: "Proton, neytron, elektron, energetik pog‘ona va modda miqdorini hisoblash.",
  },
  moles: {
    label: "Mol, massa va hajm (n, m, V)",
    short: "Mol va hajm",
    description: "Berilgan massadan mol miqdori, atomlar soni yoki gaz hajmini (22.4 L) topish.",
  },
  "mass-fraction": {
    label: "Birikmadagi massa ulushi (ω%)",
    short: "Massa ulushi",
    description: "Molyar massa, elementning massa ulushi (%) va birikmadagi element massasini topish.",
  },
  solution: {
    label: "Eritma konsentratsiyasi (ω%)",
    short: "Eritma",
    description: "Tuz/ishqor va suv massasidan eritmaning foiz konsentratsiyasini hisoblash.",
  },
};

export interface ProblemBuildConfig {
  type: ProblemType;
  difficulty?: ProblemDifficulty;
  elementSymbol?: string;
  reactionId?: string;
  massGrams?: number;
  waterMassGrams?: number;
  yieldPercent?: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function resolveElement(symbol?: string): ChemicalElement {
  if (symbol && ELEMENT_BY_SYMBOL[symbol]) return ELEMENT_BY_SYMBOL[symbol];
  return ELEMENT_BY_SYMBOL.Fe;
}

function buildDynamicElementTemplate(el: ChemicalElement): StoichiometryTemplate | null {
  if (el.category === "noble" || el.atomicNumber >= 104) return null;
  const v = getElementValenceInfo(el).typicalValence || 2;
  if (
    el.category === "alkali" ||
    el.category === "alkaline" ||
    el.category === "lanthanide" ||
    el.category === "actinide" ||
    el.category === "transition" ||
    el.category === "postTransition"
  ) {
    const rCoeff = v === 1 || v === 3 ? 2 : 1;
    const h2Coeff = v === 1 ? 1 : v === 2 ? 1 : v === 3 ? 3 : 2;
    const hclCoeff = v === 1 ? 2 : v === 2 ? 2 : v === 3 ? 6 : 4;
    const clSub = v === 1 ? "" : v === 2 ? "₂" : v === 3 ? "₃" : "₄";
    return {
      reactionId: `dyn-${el.symbol.toLowerCase()}-hcl`,
      title: `${el.name.uz} va kislota reaksiyasi`,
      equation: `${rCoeff > 1 ? rCoeff : ""}${el.symbol} + ${hclCoeff}HCl → ${rCoeff > 1 ? rCoeff : ""}${el.symbol}Cl${clSub} + ${h2Coeff > 1 ? h2Coeff : ""}H₂↑`,
      reactantFormula: el.symbol,
      reactantDisplay: el.symbol,
      reactantName: el.name.uz.toLowerCase(),
      reactantCoeff: rCoeff,
      productFormula: "H2",
      productDisplay: "H₂",
      productName: "vodorod gazi",
      productCoeff: h2Coeff,
      isGasProduct: true,
      defaultMass: round2(el.atomicMass * 0.2),
    };
  }
  const ox = getElementValenceInfo(el).sampleCompound;
  return {
    reactionId: `dyn-${el.symbol.toLowerCase()}-oxygen`,
    title: `${el.name.uz}ning oksidlanishi`,
    equation: `${el.symbol} + O₂ →(t°) ${ox.displayFormula}`,
    reactantFormula: el.symbol,
    reactantDisplay: el.symbol,
    reactantName: el.name.uz.toLowerCase(),
    reactantCoeff: parseFormula(ox.formula)[el.symbol] || 1,
    productFormula: ox.formula,
    productDisplay: ox.displayFormula,
    productName: ox.nameUz.toLowerCase(),
    productCoeff: 1,
    isGasProduct: el.symbol === "C" || el.symbol === "S",
    defaultMass: round2(el.atomicMass * 0.25),
  };
}

export function buildChemistryProblem(config: ProblemBuildConfig): ChemistryProblem {
  const difficulty = config.difficulty ?? "medium";
  const el = resolveElement(config.elementSymbol);

  if (config.type === "atom") {
    const massNumber = Math.round(el.atomicMass);
    const neutrons = Math.max(0, massNumber - el.atomicNumber);
    const outerElectrons = el.shells[el.shells.length - 1] ?? 1;
    const defaultMoles = difficulty === "easy" ? 0.5 : difficulty === "medium" ? 0.25 : 1.5;
    const mass = config.massGrams && config.massGrams > 0 ? round2(config.massGrams) : round2(massNumber * defaultMoles);
    const moles = round3(mass / el.atomicMass);

    return {
      id: `atom-${el.symbol}-${mass}`,
      type: "atom",
      difficulty,
      title: `${el.name.uz} (${el.symbol}, Z=${el.atomicNumber}) atom tuzilishi va miqdori`,
      badge: `118 Element · #${el.atomicNumber} ${el.symbol}`,
      elementSymbol: el.symbol,
      statement: `Davriy jadvaldagi ${el.atomicNumber}-element — ${el.name.uz} (${el.symbol}, Ar ≈ ${el.atomicMass}) atomidagi protonlar, neytronlar (A=${massNumber} izotop uchun) va tashqi energetik pog‘ona elektronlari sonini aniqlang. So‘ngra ${mass} g ${el.name.uz.toLowerCase()} namunasidagi modda miqdorini (mol) hisoblang.`,
      given: [
        `Element: ${el.symbol} (${el.name.uz}), Z = ${el.atomicNumber}`,
        `Massa soni: A = ${massNumber} (Ar = ${el.atomicMass})`,
        `Namuna massasi: m(${el.symbol}) = ${mass} g`,
      ],
      find: [
        `p⁺ (protonlar soni) — ?`,
        `n⁰ (neytronlar soni) — ?`,
        `e⁻_tashqi (tashqi qavat elektronlari) — ?`,
        `n(${el.symbol}) — ? (mol)`,
      ],
      steps: [
        {
          id: "protons",
          title: "1-qadam: Protonlar (va elektronlar) sonini aniqlash",
          formulaHint: "p⁺ = e⁻ = Z (tartib raqami)",
          question: `${el.symbol} atomi yadrosida nechta proton bor?`,
          unit: "ta",
          expected: el.atomicNumber,
          exactInteger: true,
          explanation: `Neytral atomda protonlar va elektronlar soni davriy jadvaldagi tartib raqamiga teng: Z = ${el.atomicNumber}.`,
        },
        {
          id: "neutrons",
          title: "2-qadam: Neytronlar sonini hisoblash",
          formulaHint: "n⁰ = A − Z",
          question: `A = ${massNumber} bo‘lganda yadrodagi neytronlar sonini toping:`,
          unit: "ta",
          expected: neutrons,
          exactInteger: true,
          explanation: `n⁰ = A − Z = ${massNumber} − ${el.atomicNumber} = ${neutrons} ta neytron.`,
        },
        {
          id: "valence-shell",
          title: "3-qadam: Tashqi pog‘ona elektronlari",
          formulaHint: `Pog‘onalar taqsimoti: ${el.shells.join(" · ")}`,
          question: `${el.symbol} atomining eng tashqi (${el.period}-) pog‘onasida nechta elektron bor?`,
          unit: "ta",
          expected: outerElectrons,
          exactInteger: true,
          explanation: `${el.symbol} elektron konfiguratsiyasi ${el.electronConfiguration}, pog‘onalar bo‘yicha (${el.shells.join(", ")}) — tashqi qavatda ${outerElectrons} ta elektron joylashgan.`,
        },
        {
          id: "moles",
          title: "4-qadam: Modda miqdorini (mol) topish",
          formulaHint: "n = m / Ar",
          question: `${mass} g ${el.symbol} necha mol bo‘ladi?`,
          unit: "mol",
          expected: moles,
          explanation: `n(${el.symbol}) = m / Ar = ${mass} / ${el.atomicMass} ≈ ${moles} mol.`,
        },
      ],
      finalSummary: `Javob: p⁺ = ${el.atomicNumber} ta, n⁰ = ${neutrons} ta, tashqi qavatda ${outerElectrons} e⁻, n(${el.symbol}) ≈ ${moles} mol.`,
    };
  }

  if (config.type === "moles") {
    const defaultFactor = difficulty === "easy" ? 0.5 : difficulty === "medium" ? 0.2 : 1.25;
    const mass = config.massGrams && config.massGrams > 0 ? round2(config.massGrams) : round2(el.atomicMass * defaultFactor);
    const moles = round3(mass / el.atomicMass);
    const isGas = el.state === "gas";
    const molarMass = isGas && ["H", "N", "O", "F", "Cl"].includes(el.symbol) ? round3(el.atomicMass * 2) : round3(el.atomicMass);
    const formulaLabel = isGas && ["H", "N", "O", "F", "Cl"].includes(el.symbol) ? `${el.symbol}₂` : el.symbol;
    const nVal = round3(mass / molarMass);
    const thirdExpected = isGas ? round2(nVal * 22.4) : round2(nVal * 6.02);

    return {
      id: `moles-${el.symbol}-${mass}`,
      type: "moles",
      difficulty,
      title: `${el.name.uz} (${formulaLabel}): mol, massa va ${isGas ? "gaz hajmi" : "zarrachalar soni"}`,
      badge: `Mol hisobi · ${formulaLabel}`,
      elementSymbol: el.symbol,
      statement: isGas
        ? `Laboratoriyada ${mass} g ${el.name.uz.toLowerCase()} (${formulaLabel}) olindi. Uning molyar massasini (g/mol), modda miqdorini (mol) va normal sharoitdagi (n.sh.) hajmini (litr) hisoblang.`
        : `Tajriba uchun tarozida ${mass} g ${el.name.uz.toLowerCase()} (${formulaLabel}) tortib olindi. Moddaning molyar massasini (g/mol), modda miqdorini (mol) va undagi atomlar sonini (×10²³ birlikda) hisoblang.`,
      given: [
        `Modda: ${formulaLabel} (${el.name.uz})`,
        `Massa: m = ${mass} g`,
        isGas ? "Vₘ = 22.4 L/mol (n.sh.)" : "Nₐ = 6.02 × 10²³ mol⁻¹",
      ],
      find: [
        `M(${formulaLabel}) — ? (g/mol)`,
        `n(${formulaLabel}) — ? (mol)`,
        isGas ? `V(${formulaLabel}) — ? (L)` : `N / 10²³ — ? (×10²³ ta atom)`,
      ],
      steps: [
        {
          id: "molar-mass",
          title: "1-qadam: Molyar massani (M) aniqlash",
          formulaHint: formulaLabel.endsWith("₂") ? `M(${formulaLabel}) = 2 × Ar(${el.symbol})` : `M(${formulaLabel}) = Ar(${el.symbol})`,
          question: `${formulaLabel} ning molyar massasi necha g/mol?`,
          unit: "g/mol",
          expected: molarMass,
          explanation: `Davriy jadval bo‘yicha Ar(${el.symbol}) = ${el.atomicMass}, demak M(${formulaLabel}) = ${molarMass} g/mol.`,
        },
        {
          id: "amount-mol",
          title: "2-qadam: Modda miqdorini (n) topish",
          formulaHint: "n = m / M",
          question: `${mass} g ${formulaLabel} necha mol bo‘ladi?`,
          unit: "mol",
          expected: nVal,
          explanation: `n = m / M = ${mass} / ${molarMass} ≈ ${nVal} mol.`,
        },
        {
          id: "volume-or-particles",
          title: isGas ? "3-qadam: Normal sharoitdagi gaz hajmini topish" : "3-qadam: Atomlar sonini hisoblash",
          formulaHint: isGas ? "V = n × 22.4 L/mol" : "N = n × 6.02 (×10²³ ta)",
          question: isGas
            ? `${nVal} mol ${formulaLabel} gazi n.sh. da necha litr hajmni egallaydi?`
            : `${nVal} mol ${formulaLabel} da necha ×10²³ ta atom bor (faqat koeffitsiyentni yozing)?`,
          unit: isGas ? "L" : "×10²³ ta",
          expected: thirdExpected,
          explanation: isGas
            ? `V = n × 22.4 = ${nVal} × 22.4 ≈ ${thirdExpected} L.`
            : `N = ${nVal} × 6.02 × 10²³ ≈ ${thirdExpected} × 10²³ ta atom (n = ${moles} mol).`,
        },
      ],
      finalSummary: isGas
        ? `Javob: M(${formulaLabel}) = ${molarMass} g/mol, n = ${nVal} mol, V(n.sh.) ≈ ${thirdExpected} L.`
        : `Javob: M(${formulaLabel}) = ${molarMass} g/mol, n = ${nVal} mol, N ≈ ${thirdExpected} × 10²³ ta atom.`,
    };
  }

  if (config.type === "mass-fraction") {
    const profile = getElementValenceInfo(el);
    const sampleMass = config.massGrams && config.massGrams > 0 ? round2(config.massGrams) : difficulty === "easy" ? 50 : difficulty === "medium" ? 80 : 125;

    // Noble gases or superheavies without binary oxide -> gas mixture mass fraction problem!
    if (profile.sampleCompound.formula === el.symbol) {
      const otherMass = 40;
      const totalMix = round2(sampleMass + otherMass);
      const omega = round2((sampleMass / totalMix) * 100);
      const molesEl = round3(sampleMass / el.atomicMass);
      return {
        id: `mix-${el.symbol}-${sampleMass}`,
        type: "mass-fraction",
        difficulty,
        title: `${el.name.uz} (${el.symbol}) ishtirokidagi gazlar aralashmasi`,
        badge: `Massa ulushi · ${el.symbol}`,
        elementSymbol: el.symbol,
        statement: `Yopiq balonda ${sampleMass} g ${el.name.uz.toLowerCase()} (${el.symbol}) va ${otherMass} g kislorod (O₂) aralashmasi bor. Aralashmaning umumiy massasini, undagi ${el.symbol} ning massa ulushini (%) va ${el.symbol} ning modda miqdorini (mol) toping.`,
        given: [
          `m(${el.symbol}) = ${sampleMass} g`,
          `m(O₂) = ${otherMass} g`,
          `Ar(${el.symbol}) = ${el.atomicMass}`,
        ],
        find: [
          "m(aralashma) — ? (g)",
          `ω(${el.symbol}) — ? (%)`,
          `n(${el.symbol}) — ? (mol)`,
        ],
        steps: [
          {
            id: "mix-total",
            title: "1-qadam: Aralashmaning umumiy massasini topish",
            formulaHint: `m(umumiy) = m(${el.symbol}) + m(O₂)`,
            question: "Gazlar aralashmasining umumiy massasi necha gramm?",
            unit: "g",
            expected: totalMix,
            explanation: `m(umumiy) = ${sampleMass} + ${otherMass} = ${totalMix} g.`,
          },
          {
            id: "mix-omega",
            title: "2-qadam: Elementning massa ulushini (ω%) hisoblash",
            formulaHint: `ω(${el.symbol}) = [m(${el.symbol}) / m(umumiy)] × 100%`,
            question: `Aralashmada ${el.symbol} necha foizni tashkil etadi?`,
            unit: "%",
            expected: omega,
            explanation: `ω(${el.symbol}) = (${sampleMass} / ${totalMix}) × 100% ≈ ${omega}%.`,
          },
          {
            id: "mix-moles",
            title: "3-qadam: Elementning modda miqdorini topish",
            formulaHint: `n(${el.symbol}) = m / Ar`,
            question: `${sampleMass} g ${el.symbol} necha molga teng?`,
            unit: "mol",
            expected: molesEl,
            explanation: `n(${el.symbol}) = ${sampleMass} / ${el.atomicMass} ≈ ${molesEl} mol.`,
          },
        ],
        finalSummary: `Javob: m(umumiy) = ${totalMix} g, ω(${el.symbol}) ≈ ${omega}%, n(${el.symbol}) ≈ ${molesEl} mol.`,
      };
    }

    const mm = calculateMolarMass(profile.sampleCompound.formula)!;
    const targetEntry = mm.elements.find((x) => x.symbol === el.symbol) ?? mm.elements[0];
    const mr = round2(mm.totalMass);
    const omega = round2(targetEntry.percentage);
    const pureElementMass = round2((sampleMass * omega) / 100);

    return {
      id: `omega-${profile.sampleCompound.formula}-${sampleMass}`,
      type: "mass-fraction",
      difficulty,
      title: `${profile.sampleCompound.displayFormula} tarkibidagi ${el.symbol} massa ulushi`,
      badge: `ω% · ${profile.sampleCompound.displayFormula}`,
      elementSymbol: el.symbol,
      statement: `${profile.sampleCompound.nameUz} (${profile.sampleCompound.displayFormula}) birikmasining molyar massasini (g/mol) va undagi ${el.name.uz.toLowerCase()} (${el.symbol}) elementining massa ulushini (%) hisoblang. So‘ngra ${sampleMass} g toza ${profile.sampleCompound.displayFormula} tarkibida necha gramm ${el.symbol} borligini toping.`,
      given: [
        `Birikma: ${profile.sampleCompound.displayFormula} (${profile.sampleCompound.nameUz})`,
        `Birikma massasi: m = ${sampleMass} g`,
        `Ar(${el.symbol}) = ${el.atomicMass}`,
      ],
      find: [
        `M(${profile.sampleCompound.displayFormula}) — ? (g/mol)`,
        `ω(${el.symbol}) — ? (%)`,
        `m(${el.symbol}) — ? (g)`,
      ],
      steps: [
        {
          id: "compound-mr",
          title: "1-qadam: Birikmaning molyar massasini (M) topish",
          formulaHint: mm.elements.map((e) => `${e.count > 1 ? `${e.count}×` : ""}${e.atomicMass}(${e.symbol})`).join(" + "),
          question: `${profile.sampleCompound.displayFormula} ning molyar massasi necha g/mol?`,
          unit: "g/mol",
          expected: mr,
          explanation: `M(${profile.sampleCompound.displayFormula}) = ${mm.elements.map((e) => `${e.count}×${e.atomicMass}`).join(" + ")} ≈ ${mr} g/mol.`,
        },
        {
          id: "element-omega",
          title: `2-qadam: ${el.symbol} ning massa ulushini (ω%) hisoblash`,
          formulaHint: `ω(${el.symbol}) = [${targetEntry.count} × Ar(${el.symbol}) / M] × 100%`,
          question: `${profile.sampleCompound.displayFormula} tarkibida ${el.symbol} necha foiz?`,
          unit: "%",
          expected: omega,
          explanation: `ω(${el.symbol}) = (${round2(targetEntry.totalMass)} / ${mr}) × 100% ≈ ${omega}%.`,
        },
        {
          id: "element-mass",
          title: `3-qadam: ${sampleMass} g birikmadagi ${el.symbol} massasini topish`,
          formulaHint: `m(${el.symbol}) = m(birikma) × ω / 100`,
          question: `${sampleMass} g ${profile.sampleCompound.displayFormula} da necha gramm ${el.symbol} bor?`,
          unit: "g",
          expected: pureElementMass,
          explanation: `m(${el.symbol}) = ${sampleMass} × ${omega} / 100 ≈ ${pureElementMass} g.`,
        },
      ],
      finalSummary: `Javob: M(${profile.sampleCompound.displayFormula}) ≈ ${mr} g/mol, ω(${el.symbol}) ≈ ${omega}%, m(${el.symbol}) ≈ ${pureElementMass} g.`,
    };
  }

  if (config.type === "solution") {
    const soluteMass = config.massGrams && config.massGrams > 0 ? round2(config.massGrams) : difficulty === "easy" ? 20 : difficulty === "medium" ? 15 : 32;
    const waterMass = config.waterMassGrams && config.waterMassGrams > 0 ? round2(config.waterMassGrams) : difficulty === "easy" ? 180 : difficulty === "medium" ? 135 : 168;
    const soluteFormula = "NaOH";
    const soluteMr = round2(calculateMolarMass(soluteFormula)!.totalMass);
    const totalSolution = round2(soluteMass + waterMass);
    const omega = round2((soluteMass / totalSolution) * 100);
    const moles = round3(soluteMass / soluteMr);

    return {
      id: `solution-${soluteMass}-${waterMass}`,
      type: "solution",
      difficulty,
      title: "Ishqor eritmasini tayyorlash va konsentratsiya",
      badge: "Eritma · ω%",
      statement: `Laboratoriya stakanida ${waterMass} g distillangan suvga ${soluteMass} g qattiq natriy gidroksid (NaOH) eritildi. Hosil bo‘lgan eritmaning umumiy massasini (g), NaOH ning massa ulushini (%) va eritmadagi ishqor modda miqdorini (mol) hisoblang.`,
      given: [
        `m(NaOH) = ${soluteMass} g`,
        `m(H₂O) = ${waterMass} g`,
        `M(NaOH) = ${soluteMr} g/mol`,
      ],
      find: [
        "m(eritma) — ? (g)",
        "ω(NaOH) — ? (%)",
        "n(NaOH) — ? (mol)",
      ],
      steps: [
        {
          id: "sol-mass",
          title: "1-qadam: Eritmaning umumiy massasini topish",
          formulaHint: "m(eritma) = m(erigan modda) + m(suv)",
          question: "Hosil bo‘lgan eritmaning massasi necha gramm?",
          unit: "g",
          expected: totalSolution,
          explanation: `m(eritma) = ${soluteMass} + ${waterMass} = ${totalSolution} g.`,
        },
        {
          id: "sol-omega",
          title: "2-qadam: Erigan modda massa ulushini (ω%) topish",
          formulaHint: "ω = [m(NaOH) / m(eritma)] × 100%",
          question: "Eritmadagi NaOH ning massa ulushi necha foiz?",
          unit: "%",
          expected: omega,
          explanation: `ω(NaOH) = (${soluteMass} / ${totalSolution}) × 100% ≈ ${omega}%.`,
        },
        {
          id: "sol-moles",
          title: "3-qadam: Eritmadagi NaOH modda miqdorini topish",
          formulaHint: "n = m(NaOH) / M(NaOH)",
          question: `${soluteMass} g NaOH necha mol bo‘ladi?`,
          unit: "mol",
          expected: moles,
          explanation: `n(NaOH) = ${soluteMass} / ${soluteMr} ≈ ${moles} mol.`,
        },
      ],
      finalSummary: `Javob: m(eritma) = ${totalSolution} g, ω(NaOH) ≈ ${omega}%, n(NaOH) ≈ ${moles} mol.`,
    };
  }

  // Default: "stoichiometry"
  const matchedById = config.reactionId
    ? STOICHIOMETRY_TEMPLATES.find((t) => t.reactionId === config.reactionId)
    : undefined;
  const matchedByElement = config.elementSymbol
    ? STOICHIOMETRY_TEMPLATES.find((t) => t.reactantFormula === config.elementSymbol) ??
      buildDynamicElementTemplate(el)
    : undefined;
  const tpl = matchedById ?? matchedByElement ?? STOICHIOMETRY_TEMPLATES[0];

  const rMr = round2(calculateMolarMass(tpl.reactantFormula)!.totalMass);
  const pMr = round2(calculateMolarMass(tpl.productFormula)!.totalMass);
  const mass = config.massGrams && config.massGrams > 0 ? round2(config.massGrams) : tpl.defaultMass;
  const yieldPct =
    config.yieldPercent && config.yieldPercent > 0 && config.yieldPercent <= 100
      ? round2(config.yieldPercent)
      : difficulty === "hard"
        ? 80
        : 100;

  const nReactant = round3(mass / rMr);
  const nProduct = round3((nReactant * tpl.productCoeff) / tpl.reactantCoeff);
  const theoreticalResult = tpl.isGasProduct ? round2(nProduct * 22.4) : round2(nProduct * pMr);
  const finalResult = round2((theoreticalResult * yieldPct) / 100);
  const targetUnit = tpl.isGasProduct ? "L" : "g";
  const targetSymbol = tpl.isGasProduct ? `V(${tpl.productDisplay})` : `m(${tpl.productDisplay})`;

  return {
    id: `stoich-${tpl.reactionId}-${mass}-${yieldPct}`,
    type: "stoichiometry",
    difficulty,
    title: tpl.title,
    badge: `Stexiometriya · ${tpl.reactantDisplay}`,
    equation: tpl.equation,
    elementSymbol: ELEMENT_BY_SYMBOL[tpl.reactantFormula]?.symbol,
    statement: `Virtual laboratoriyada ${mass} g ${tpl.reactantName} (${tpl.reactantDisplay}) to‘liq reaksiyaga kiritildi (${tpl.equation}).${
      yieldPct < 100 ? ` Reaksiya unumi η = ${yieldPct}% bo‘lsa, ` : " "
    }Hosil bo‘lgan ${tpl.productName} (${tpl.productDisplay}) ning ${
      tpl.isGasProduct ? "normal sharoitdagi hajmini (litr)" : "massasini (gramm)"
    } bosqichma-bosqich hisoblang.`,
    given: [
      `m(${tpl.reactantDisplay}) = ${mass} g`,
      `Tenglama: ${tpl.equation}`,
      ...(yieldPct < 100 ? [`Reaksiya unumi: η = ${yieldPct}%`] : []),
    ],
    find: [
      `M(${tpl.reactantDisplay}) — ? (g/mol)`,
      `n(${tpl.reactantDisplay}) — ? (mol)`,
      `n(${tpl.productDisplay}) — ? (mol)`,
      `${targetSymbol} — ? (${targetUnit})`,
    ],
    steps: [
      {
        id: "st-mr",
        title: `1-qadam: ${tpl.reactantDisplay} molyar massasini aniqlash`,
        formulaHint: "Davriy jadvaldagi nisbiy atom massalar yig‘indisi",
        question: `M(${tpl.reactantDisplay}) necha g/mol ga teng?`,
        unit: "g/mol",
        expected: rMr,
        explanation: `Davriy jadval asosida M(${tpl.reactantDisplay}) ≈ ${rMr} g/mol.`,
      },
      {
        id: "st-n1",
        title: `2-qadam: ${tpl.reactantDisplay} modda miqdorini (mol) topish`,
        formulaHint: `n(${tpl.reactantDisplay}) = m / M`,
        question: `${mass} g ${tpl.reactantDisplay} necha mol bo‘ladi?`,
        unit: "mol",
        expected: nReactant,
        explanation: `n(${tpl.reactantDisplay}) = ${mass} / ${rMr} ≈ ${nReactant} mol.`,
      },
      {
        id: "st-n2",
        title: `3-qadam: Tenglama proporsiyasidan n(${tpl.productDisplay}) ni topish`,
        formulaHint: `n(${tpl.productDisplay}) = n(${tpl.reactantDisplay}) × (${tpl.productCoeff} / ${tpl.reactantCoeff})`,
        question: `Reaksiya tenglamasi bo‘yicha necha mol ${tpl.productDisplay} hosil bo‘ladi?`,
        unit: "mol",
        expected: nProduct,
        explanation: `Tenglamada ${tpl.reactantCoeff} mol ${tpl.reactantDisplay} dan ${tpl.productCoeff} mol ${tpl.productDisplay} chiqadi: n(${tpl.productDisplay}) = ${nReactant} × (${tpl.productCoeff}/${tpl.reactantCoeff}) ≈ ${nProduct} mol.`,
      },
      {
        id: "st-final",
        title: `4-qadam: Yakuniy ${tpl.isGasProduct ? "gaz hajmini" : "mahsulot massasini"} hisoblash`,
        formulaHint: tpl.isGasProduct
          ? `V = n × 22.4${yieldPct < 100 ? " × (η / 100)" : ""}`
          : `m = n × M(${tpl.productDisplay}) [= ${pMr}]${yieldPct < 100 ? " × (η / 100)" : ""}`,
        question: `Hosil bo‘lgan ${tpl.productDisplay} ning ${tpl.isGasProduct ? "hajmi (L)" : "massasi (g)"} qancha?`,
        unit: targetUnit,
        expected: finalResult,
        explanation: tpl.isGasProduct
          ? `Nazariy hajm V = ${nProduct} × 22.4 ≈ ${theoreticalResult} L.${yieldPct < 100 ? ` Unum (${yieldPct}%) bilan: ${theoreticalResult} × ${yieldPct}/100 ≈ ${finalResult} L.` : ""}`
          : `M(${tpl.productDisplay}) ≈ ${pMr} g/mol. Nazariy massa m = ${nProduct} × ${pMr} ≈ ${theoreticalResult} g.${yieldPct < 100 ? ` Unum (${yieldPct}%) bilan: ${theoreticalResult} × ${yieldPct}/100 ≈ ${finalResult} g.` : ""}`,
      },
    ],
    finalSummary: `Javob: n(${tpl.reactantDisplay}) ≈ ${nReactant} mol, n(${tpl.productDisplay}) ≈ ${nProduct} mol, ${targetSymbol} ≈ ${finalResult} ${targetUnit}.`,
  };
}

export interface StepCheckResult {
  valid: boolean;
  parsedValue: number | null;
  feedback: string;
}

export function checkProblemStep(step: ProblemStep, rawInput: string): StepCheckResult {
  const cleaned = rawInput
    .trim()
    .replace(/,/g, ".")
    .replace(/[^0-9.\-+]/g, "");

  if (!cleaned) {
    return {
      valid: false,
      parsedValue: null,
      feedback: `Qiymat kiriting (${step.unit}). Maslahat: ${step.formulaHint}`,
    };
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return {
      valid: false,
      parsedValue: null,
      feedback: "Faqat son kiriting (masalan: 0.25 yoki 14.5).",
    };
  }

  if (step.exactInteger) {
    if (Math.round(num) === step.expected && Math.abs(num - step.expected) < 0.001) {
      return {
        valid: true,
        parsedValue: num,
        feedback: `To‘g‘ri! ${step.explanation}`,
      };
    }
    return {
      valid: false,
      parsedValue: num,
      feedback: `Noto‘g‘ri (${num}). Butun son bo‘lishi kerak — maslahat: ${step.formulaHint}.`,
    };
  }

  const tolerance = Math.max(0.05, Math.abs(step.expected) * 0.025);
  if (Math.abs(num - step.expected) <= tolerance) {
    return {
      valid: true,
      parsedValue: num,
      feedback: `Barakalla! Aniq qiymat: ${step.expected} ${step.unit}. ${step.explanation}`,
    };
  }

  // Helpful coaching for 100x / 0.01x decimal mistakes
  if (step.expected > 0 && Math.abs(num * 100 - step.expected) <= tolerance * 2) {
    return {
      valid: false,
      parsedValue: num,
      feedback: `Deyarli topdingiz! Natijani 100 ga ko‘paytirishni (foizga o‘tkazishni) tekshiring. Maslahat: ${step.formulaHint}`,
    };
  }
  if (step.expected > 0 && Math.abs(num / 100 - step.expected) <= tolerance) {
    return {
      valid: false,
      parsedValue: num,
      feedback: `O‘nli vergul siljigan ko‘rinadi (100 marta katta chiqdi). Formulasi: ${step.formulaHint}`,
    };
  }

  return {
    valid: false,
    parsedValue: num,
    feedback: `Hisobni tekshirib ko‘ring (siz kiritdingiz: ${num} ${step.unit}). Yo‘l-yo‘riq: ${step.formulaHint}`,
  };
}

export function pickRandomElementSymbol(): string {
  const idx = Math.floor(Math.random() * elements.length);
  return elements[idx].symbol;
}
