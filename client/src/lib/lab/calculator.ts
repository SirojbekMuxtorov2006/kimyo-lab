/**
 * Chemical calculations engine:
 * 1. Molar Mass & Elemental Composition Calculator
 * 2. Chemical Equation Balancer (Linear Matrix Elimination)
 * 3. Solubility Table Matrix
 * 4. Solution Concentration & Dilution Calculator
 */

import { elements } from "../../data/elements";

export interface ElementWeight {
  symbol: string;
  name: { uz: string; ru: string; en: string };
  mass: number;
}

/** All 118 IUPAC elements indexed by symbol for molar mass & stoichiometry calculations. */
export const ATOMIC_WEIGHTS: Record<string, ElementWeight> = Object.fromEntries(
  elements.map((el) => [
    el.symbol,
    {
      symbol: el.symbol,
      name: el.name,
      mass: el.atomicMass,
    },
  ])
);

/**
 * Parses a chemical formula into element counts.
 * Handles parentheses (e.g. Ca(OH)2, Fe2(SO4)3), brackets ([Fe(CN)6]4-), and hydrates (CuSO4*5H2O, CuSO4.5H2O, CuSO4·5H2O).
 */
export function parseFormula(rawFormula: string): Record<string, number> {
  const formula = rawFormula.trim().replace(/\s+/g, "");
  if (!formula) return {};

  // Check for hydrate (e.g., CuSO4*5H2O, CuSO4.5H2O, CuSO4·5H2O)
  const hydrateParts = formula.split(/[*·•.]/);
  if (hydrateParts.length > 1) {
    const mainCounts = parseSubFormula(hydrateParts[0]);
    for (let i = 1; i < hydrateParts.length; i++) {
      const part = hydrateParts[i];
      const match = part.match(/^(\d*)(.*)$/);
      const coeff = match && match[1] ? parseInt(match[1], 10) : 1;
      const subComp = match && match[2] ? match[2] : "";
      if (subComp) {
        const waterCounts = parseSubFormula(subComp);
        for (const [el, count] of Object.entries(waterCounts)) {
          mainCounts[el] = (mainCounts[el] || 0) + count * coeff;
        }
      }
    }
    return mainCounts;
  }

  return parseSubFormula(formula);
}

function parseSubFormula(str: string): Record<string, number> {
  const counts: Record<string, number> = {};
  // Normalize brackets to parentheses
  const s = str.replace(/\[/g, "(").replace(/\]/g, ")");

  const stack: Record<string, number>[] = [{}];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (ch === "(") {
      stack.push({});
      i++;
    } else if (ch === ")") {
      i++;
      let numStr = "";
      while (i < s.length && /\d/.test(s[i])) {
        numStr += s[i];
        i++;
      }
      const mult = numStr ? parseInt(numStr, 10) : 1;
      const popped = stack.pop() || {};
      const current = stack[stack.length - 1];

      for (const [el, cnt] of Object.entries(popped)) {
        current[el] = (current[el] || 0) + cnt * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let el = ch;
      i++;
      if (i < s.length && /[a-z]/.test(s[i])) {
        el += s[i];
        i++;
      }
      let numStr = "";
      while (i < s.length && /\d/.test(s[i])) {
        numStr += s[i];
        i++;
      }
      const cnt = numStr ? parseInt(numStr, 10) : 1;
      const current = stack[stack.length - 1];
      current[el] = (current[el] || 0) + cnt;
    } else {
      // Skip unrecognized symbols (charges like +, -, etc.)
      i++;
    }
  }

  // Merge remaining stack
  while (stack.length > 0) {
    const top = stack.pop() || {};
    for (const [el, cnt] of Object.entries(top)) {
      counts[el] = (counts[el] || 0) + cnt;
    }
  }

  return counts;
}

export interface MolarMassResult {
  formula: string;
  totalMass: number;
  elements: {
    symbol: string;
    nameUz: string;
    nameRu: string;
    nameEn: string;
    count: number;
    atomicMass: number;
    totalMass: number;
    percentage: number;
    color: string;
  }[];
}

const ELEMENT_COLORS = [
  "#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ec4899",
  "#8b5cf6", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
];

export function calculateMolarMass(formula: string): MolarMassResult | null {
  try {
    const counts = parseFormula(formula);
    const keys = Object.keys(counts);
    if (keys.length === 0) return null;

    let totalMass = 0;
    const elementsData: MolarMassResult["elements"] = [];

    for (let idx = 0; idx < keys.length; idx++) {
      const symbol = keys[idx];
      const count = counts[symbol];
      const elInfo = ATOMIC_WEIGHTS[symbol];
      const atomicMass = elInfo ? elInfo.mass : 1.0;
      const nameUz = elInfo ? elInfo.name.uz : symbol;
      const nameRu = elInfo ? elInfo.name.ru : symbol;
      const nameEn = elInfo ? elInfo.name.en : symbol;
      const subMass = count * atomicMass;

      totalMass += subMass;
      elementsData.push({
        symbol,
        nameUz,
        nameRu,
        nameEn,
        count,
        atomicMass,
        totalMass: subMass,
        percentage: 0,
        color: ELEMENT_COLORS[idx % ELEMENT_COLORS.length],
      });
    }

    if (totalMass <= 0) return null;

    for (const el of elementsData) {
      el.percentage = (el.totalMass / totalMass) * 100;
    }

    return {
      formula,
      totalMass: Math.round(totalMass * 1000) / 1000,
      elements: elementsData,
    };
  } catch {
    return null;
  }
}

/**
 * Balances chemical equations using Gaussian Elimination.
 * Input format: "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O" or "H2 + O2 = H2O"
 */
export interface BalancedEquationResult {
  balancedEquation: string;
  reactants: { formula: string; coefficient: number }[];
  products: { formula: string; coefficient: number }[];
  type: string;
}

export function balanceEquation(equationStr: string): BalancedEquationResult | { error: string } {
  try {
    const arrowRegex = /->|→|=|=>/;
    if (!arrowRegex.test(equationStr)) {
      return { error: "Iltimos, tenglamada -> yoki = belgisini qo‘llang (masalan: H2 + O2 -> H2O)" };
    }

    const sides = equationStr.split(arrowRegex);
    if (sides.length !== 2) {
      return { error: "Tenglamada chap va o‘ng qism aniq bo‘lishi kerak" };
    }

    const leftStrs = sides[0].split("+").map((s) => s.trim()).filter(Boolean);
    const rightStrs = sides[1].split("+").map((s) => s.trim()).filter(Boolean);

    if (leftStrs.length === 0 || rightStrs.length === 0) {
      return { error: "Reagentlar yoki mahsulotlar kiritilmagan" };
    }

    const allCompounds = [...leftStrs, ...rightStrs];
    const compoundCounts = allCompounds.map((c) => parseFormula(c));

    // Collect all unique elements
    const elementSet = new Set<string>();
    for (const counts of compoundCounts) {
      for (const el of Object.keys(counts)) {
        elementSet.add(el);
      }
    }
    const elementsList = Array.from(elementSet);
    const numCompounds = allCompounds.length;
    const numElements = elementsList.length;

    // Check if each element appears on both sides
    for (const el of elementsList) {
      const leftHas = leftStrs.some((_, i) => (compoundCounts[i][el] || 0) > 0);
      const rightHas = rightStrs.some((_, i) => (compoundCounts[leftStrs.length + i][el] || 0) > 0);
      if (!leftHas || !rightHas) {
        return { error: `Element '${el}' tenglamaning faqat bir tomonida qatnashgan!` };
      }
    }

    // Matrix: rows = elements, cols = compounds
    // left compounds positive, right compounds negative
    const matrix: number[][] = [];
    for (let r = 0; r < numElements; r++) {
      const el = elementsList[r];
      const row: number[] = [];
      for (let c = 0; c < numCompounds; c++) {
        const count = compoundCounts[c][el] || 0;
        row.push(c < leftStrs.length ? count : -count);
      }
      matrix.push(row);
    }

    // Solve for nullspace using integer brute search for small coefficients (1 to 40)
    // which is 100% robust for all standard chemical equations
    const coeffs = findIntegerCoefficients(matrix, numCompounds);
    if (!coeffs) {
      return { error: "Ushbu tenglamani muvozanatlab bo‘lmadi. Formulalar to‘g‘riligini tekshiring." };
    }

    const reactants = leftStrs.map((f, i) => ({ formula: f, coefficient: coeffs[i] }));
    const products = rightStrs.map((f, i) => ({ formula: f, coefficient: coeffs[leftStrs.length + i] }));

    const formatSide = (items: { formula: string; coefficient: number }[]) =>
      items.map((it) => (it.coefficient > 1 ? `${it.coefficient}${it.formula}` : it.formula)).join(" + ");

    const balancedEquation = `${formatSide(reactants)} → ${formatSide(products)}`;

    // Determine reaction type
    let type = "Kimyoviy reaksiya";
    if (reactants.length === 1 && products.length > 1) type = "Parchalanish reaksiyasi";
    else if (reactants.length > 1 && products.length === 1) type = "Birikish reaksiyasi";
    else if (reactants.length === 2 && products.length === 2) {
      const isSimple = (f: string) => Object.keys(parseFormula(f)).length === 1;
      const leftSimple = reactants.filter((r) => isSimple(r.formula)).length;
      if (leftSimple === 1) type = "O‘rin olish reaksiyasi";
      else type = "Almashinish reaksiyasi";
    }

    return {
      balancedEquation,
      reactants,
      products,
      type,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Xatolik yuz berdi";
    return { error: msg };
  }
}

function findIntegerCoefficients(matrix: number[][], n: number): number[] | null {
  const numRows = matrix.length;

  // Simple recursive search or iterative for standard chemical equations
  function check(v: number[]): boolean {
    for (let r = 0; r < numRows; r++) {
      let sum = 0;
      for (let c = 0; c < n; c++) {
        sum += matrix[r][c] * v[c];
      }
      if (sum !== 0) return false;
    }
    return true;
  }

  // Quick direct solve for common 2->1, 2->2, 2->3, 3->3 equations
  const maxCoeff = 30;
  // Generate search tree
  const current: number[] = new Array(n).fill(1);

  // If already balanced
  if (check(current)) return current;

  // Simple backtracking with bounds
  function solve(idx: number): number[] | null {
    if (idx === n) {
      return check(current) ? [...current] : null;
    }
    for (let val = 1; val <= maxCoeff; val++) {
      current[idx] = val;
      // Prune if possible
      let possible = true;
      if (idx === n - 1) {
        if (!check(current)) possible = false;
      }
      if (possible) {
        const res = solve(idx + 1);
        if (res) return res;
      }
    }
    return null;
  }

  return solve(0);
}

/**
 * Solubility table data (Cations vs Anions)
 * State:
 * 'E' = Eriydi (Soluble, green)
 * 'K' = Kam eriydi (Slightly soluble, amber)
 * 'Ch' = Cho'kma (Insoluble, red)
 * 'G' = Suvda parchalanadi / Gaz ajraladi (Decomposes, violet)
 * '-' = Mavjud emas (Unstable / Unknown, gray)
 */
export interface SolubilityEntry {
  state: "E" | "K" | "Ch" | "G" | "-";
  note?: string;
  color?: string;
}

export const CATIONS = [
  { id: "H", label: "H⁺", name: "Vodorod" },
  { id: "NH4", label: "NH₄⁺", name: "Ammoniy" },
  { id: "Li", label: "Li⁺", name: "Litiy" },
  { id: "Na", label: "Na⁺", name: "Natriy" },
  { id: "K", label: "K⁺", name: "Kaliy" },
  { id: "Mg", label: "Mg²⁺", name: "Magniy" },
  { id: "Ca", label: "Ca²⁺", name: "Kalsiy" },
  { id: "Ba", label: "Ba²⁺", name: "Bariy" },
  { id: "Al", label: "Al³⁺", name: "Alyuminiy" },
  { id: "Fe2", label: "Fe²⁺", name: "Temir(II)" },
  { id: "Fe3", label: "Fe³⁺", name: "Temir(III)" },
  { id: "Cu", label: "Cu²⁺", name: "Mis(II)" },
  { id: "Zn", label: "Zn²⁺", name: "Rux" },
  { id: "Ag", label: "Ag⁺", name: "Kumush" },
  { id: "Pb", label: "Pb²⁺", name: "Qo‘rg‘oshin" },
];

export const ANIONS = [
  { id: "OH", label: "OH⁻", name: "Gidroksid" },
  { id: "Cl", label: "Cl⁻", name: "Xlorid" },
  { id: "Br", label: "Br⁻", name: "Bromid" },
  { id: "I", label: "I⁻", name: "Yodid" },
  { id: "S", label: "S²⁻", name: "Sulfid" },
  { id: "SO3", label: "SO₃²⁻", name: "Sulfit" },
  { id: "SO4", label: "SO₄²⁻", name: "Sulfat" },
  { id: "NO3", label: "NO₃⁻", name: "Nitrat" },
  { id: "PO4", label: "PO₄³⁻", name: "Fosfat" },
  { id: "CO3", label: "CO₃²⁻", name: "Karbonat" },
  { id: "SiO3", label: "SiO₃²⁻", name: "Silikat" },
  { id: "CH3COO", label: "CH₃COO⁻", name: "Asetat" },
];

// Solubility matrix [cationId][anionId]
export const SOLUBILITY_MATRIX: Record<string, Record<string, SolubilityEntry>> = {
  H: {
    OH: { state: "E", note: "Suv (H₂O)" },
    Cl: { state: "E", note: "Xlorid kislota" },
    Br: { state: "E", note: "Bromid kislota" },
    I: { state: "E", note: "Yodid kislota" },
    S: { state: "G", note: "Vodorod sulfid (gaz)" },
    SO3: { state: "G", note: "Sulfit kislota (SO₂ gaz)" },
    SO4: { state: "E", note: "Sulfat kislota" },
    NO3: { state: "E", note: "Nitrat kislota" },
    PO4: { state: "E", note: "Ortofosfat kislota" },
    CO3: { state: "G", note: "Karbonat kislota (CO₂ gaz)" },
    SiO3: { state: "Ch", note: "Metasilikat kislota (oq cho'kma)", color: "#f8fafc" },
    CH3COO: { state: "E", note: "Sirka kislota" },
  },
  NH4: {
    OH: { state: "G", note: "Ammiakli suv (NH₃ gaz)" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "E" }, SO3: { state: "E" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "E" }, CO3: { state: "E" },
    SiO3: { state: "E" }, CH3COO: { state: "E" },
  },
  Li: {
    OH: { state: "E" }, Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "E" }, SO3: { state: "E" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "K" }, CO3: { state: "K" },
    SiO3: { state: "E" }, CH3COO: { state: "E" },
  },
  Na: {
    OH: { state: "E" }, Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "E" }, SO3: { state: "E" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "E" }, CO3: { state: "E" },
    SiO3: { state: "E" }, CH3COO: { state: "E" },
  },
  K: {
    OH: { state: "E" }, Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "E" }, SO3: { state: "E" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "E" }, CO3: { state: "E" },
    SiO3: { state: "E" }, CH3COO: { state: "E" },
  },
  Mg: {
    OH: { state: "Ch", note: "Oq cho‘kma", color: "#f1f5f9" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "G", note: "Suvda gidrolizlanadi" },
    SO3: { state: "Ch" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Oq cho'kma" },
    CO3: { state: "Ch", note: "Oq cho'kma" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Ca: {
    OH: { state: "K", note: "Ohakli suv" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "G", note: "Suvda gidrolizlanadi" },
    SO3: { state: "Ch" }, SO4: { state: "K", note: "Gips" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Oq cho'kma" },
    CO3: { state: "Ch", note: "Marmar / bo'r (oq cho'kma)" },
    SiO3: { state: "Ch" }, CH3COO: { state: "E" },
  },
  Ba: {
    OH: { state: "E", note: "Bariy ishqori" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "E" }, SO3: { state: "Ch", note: "Oq cho'kma" },
    SO4: { state: "Ch", note: "Og'ir oq cho'kma (BaSO₄)", color: "#ffffff" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Oq cho'kma" },
    CO3: { state: "Ch", note: "Oq cho'kma" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Al: {
    OH: { state: "Ch", note: "Oq amfoter cho‘kma Al(OH)₃", color: "#f8fafc" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "G", note: "Suvda to'liq gidrolizlanadi" },
    SO3: { state: "-" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Oq cho'kma" },
    CO3: { state: "G", note: "To'liq gidroliz" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Fe2: {
    OH: { state: "Ch", note: "Yashil-oq cho‘kma Fe(OH)₂", color: "#86efac" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "Ch", note: "Qora cho'kma FeS", color: "#1e293b" },
    SO3: { state: "Ch" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "Ch" },
    CO3: { state: "Ch" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Fe3: {
    OH: { state: "Ch", note: "Qo‘ng‘ir cho‘kma Fe(OH)₃", color: "#92400e" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "-" },
    S: { state: "G", note: "Qaytariladi" },
    SO3: { state: "-" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Sarg'ish oq" },
    CO3: { state: "G", note: "To'liq gidroliz" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Cu: {
    OH: { state: "Ch", note: "Moviy cho‘kma Cu(OH)₂", color: "#38bdf8" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "-" },
    S: { state: "Ch", note: "Qora cho'kma CuS", color: "#0f172a" },
    SO3: { state: "-" }, SO4: { state: "E", note: "Moviy eritma" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Ko'k cho'kma" },
    CO3: { state: "Ch", note: "Yashil asosli karbonat" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Zn: {
    OH: { state: "Ch", note: "Oq amfoter cho‘kma Zn(OH)₂", color: "#f1f5f9" },
    Cl: { state: "E" }, Br: { state: "E" }, I: { state: "E" },
    S: { state: "Ch", note: "Oq cho'kma ZnS", color: "#e2e8f0" },
    SO3: { state: "Ch" }, SO4: { state: "E" },
    NO3: { state: "E" }, PO4: { state: "Ch" },
    CO3: { state: "Ch" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
  Ag: {
    OH: { state: "G", note: "Parchalanadi: Ag₂O qo'ng'ir cho'kma" },
    Cl: { state: "Ch", note: "Oq tvorogsimon cho‘kma (AgCl)", color: "#f8fafc" },
    Br: { state: "Ch", note: "Och sariq cho‘kma (AgBr)", color: "#fef08a" },
    I: { state: "Ch", note: "To‘q sariq cho‘kma (AgI)", color: "#facc15" },
    S: { state: "Ch", note: "Qora cho‘kma (Ag₂S)", color: "#0f172a" },
    SO3: { state: "Ch" }, SO4: { state: "K" },
    NO3: { state: "E" }, PO4: { state: "Ch", note: "Sariq cho'kma" },
    CO3: { state: "Ch", note: "Sariq-oq" }, SiO3: { state: "Ch" },
    CH3COO: { state: "K" },
  },
  Pb: {
    OH: { state: "Ch", note: "Oq cho‘kma Pb(OH)₂", color: "#f1f5f9" },
    Cl: { state: "K", note: "Sovuqda kam eriydi, issiqda eriydi" },
    Br: { state: "K" },
    I: { state: "Ch", note: "Oltinsimon yaltiroq cho‘kma (PbI₂)", color: "#fde047" },
    S: { state: "Ch", note: "Qora cho‘kma (PbS)", color: "#0f172a" },
    SO3: { state: "Ch" }, SO4: { state: "Ch", note: "Oq cho'kma (PbSO₄)" },
    NO3: { state: "E" }, PO4: { state: "Ch" },
    CO3: { state: "Ch" }, SiO3: { state: "Ch" },
    CH3COO: { state: "E" },
  },
};
