/**
 * Educational reaction engine for the virtual lab.
 * Includes all 118 IUPAC chemical elements alongside core laboratory reagents.
 */

import { elements, type ChemicalElement } from "../../data/elements";
import {
  ELEMENT_BY_SYMBOL,
  INACTIVE_METALS,
  getElementColor,
  getElementLabState,
  getElementValenceInfo,
} from "./elements-lab";

export type SubstanceState = "aq" | "s" | "l" | "g";

export type SubstanceCategory =
  | "Kislotalar"
  | "Asoslar"
  | "Tuzlar"
  | "Indikatorlar"
  | "Metallar"
  | "Metallmaslar"
  | "Inert gazlar"
  | "Oksidlar"
  | "Suv"
  | "Mahsulot";

export interface Substance {
  id: string;
  formula: string;
  name: string;
  category: SubstanceCategory;
  state: SubstanceState;
  /** Colour in solution, or the colour of the solid. Undefined means colourless. */
  color?: string;
  /** Atomic number (1–118) when this substance represents a pure chemical element. */
  atomicNumber?: number;
}

export interface Reaction {
  id: string;
  reactants: string[];
  products: string[];
  equation: string;
  type: string;
  observation: string;
  explanation: string;
  requiresHeat?: boolean;
}

const baseSubstances: Record<string, Substance> = {
  HCl: { id: "HCl", formula: "HCl", name: "Xlorid kislota", category: "Kislotalar", state: "aq" },
  H2SO4: { id: "H2SO4", formula: "H₂SO₄", name: "Sulfat kislota", category: "Kislotalar", state: "aq" },
  NaOH: { id: "NaOH", formula: "NaOH", name: "Natriy gidroksid", category: "Asoslar", state: "aq" },
  KOH: { id: "KOH", formula: "KOH", name: "Kaliy gidroksid", category: "Asoslar", state: "aq" },
  LiOH: { id: "LiOH", formula: "LiOH", name: "Litiy gidroksid", category: "Asoslar", state: "aq" },
  CaOH2: { id: "CaOH2", formula: "Ca(OH)₂", name: "Kalsiy gidroksid (ohakli suv)", category: "Asoslar", state: "aq" },
  BaOH2: { id: "BaOH2", formula: "Ba(OH)₂", name: "Bariy gidroksid", category: "Asoslar", state: "aq" },
  NaCl: { id: "NaCl", formula: "NaCl", name: "Natriy xlorid", category: "Tuzlar", state: "aq" },
  KCl: { id: "KCl", formula: "KCl", name: "Kaliy xlorid", category: "Mahsulot", state: "aq" },
  KBr: { id: "KBr", formula: "KBr", name: "Kaliy bromid", category: "Mahsulot", state: "aq" },
  AgNO3: { id: "AgNO3", formula: "AgNO₃", name: "Kumush nitrat", category: "Tuzlar", state: "aq" },
  CuSO4: { id: "CuSO4", formula: "CuSO₄", name: "Mis(II) sulfat", category: "Tuzlar", state: "aq", color: "#2f80ed" },
  BaCl2: { id: "BaCl2", formula: "BaCl₂", name: "Bariy xlorid", category: "Tuzlar", state: "aq" },
  Na2CO3: { id: "Na2CO3", formula: "Na₂CO₃", name: "Natriy karbonat", category: "Tuzlar", state: "aq" },
  CaCO3: { id: "CaCO3", formula: "CaCO₃", name: "Kalsiy karbonat (marmar)", category: "Tuzlar", state: "s", color: "#f1f5f9" },
  Zn: { id: "Zn", formula: "Zn", name: "Rux donachalari", category: "Metallar", state: "s", color: "#94a3b8", atomicNumber: 30 },
  Phph: { id: "Phph", formula: "Fenolftalein", name: "Indikator", category: "Indikatorlar", state: "aq" },
  Mg: { id: "Mg", formula: "Mg", name: "Magniy lentasi", category: "Metallar", state: "s", color: "#cbd5e1", atomicNumber: 12 },
  Fe: { id: "Fe", formula: "Fe", name: "Temir qipiqlari", category: "Metallar", state: "s", color: "#57534e", atomicNumber: 26 },
  Cu: { id: "Cu", formula: "Cu", name: "Mis plastinkasi", category: "Metallar", state: "s", color: "#c2410c", atomicNumber: 29 },
  KI: { id: "KI", formula: "KI", name: "Kaliy yodid", category: "Tuzlar", state: "aq" },
  PbNO32: { id: "PbNO32", formula: "Pb(NO₃)₂", name: "Qo‘rg‘oshin(II) nitrat", category: "Tuzlar", state: "aq" },
  FeCl3: { id: "FeCl3", formula: "FeCl₃", name: "Temir(III) xlorid", category: "Tuzlar", state: "aq", color: "#d97706" },
  NaHCO3: { id: "NaHCO3", formula: "NaHCO₃", name: "Natriy gidrokarbonat", category: "Tuzlar", state: "aq" },
  H2O2: { id: "H2O2", formula: "H₂O₂", name: "Vodorod peroksid (3%)", category: "Oksidlar", state: "aq" },
  MnO2: { id: "MnO2", formula: "MnO₂", name: "Marganes(IV) oksid", category: "Oksidlar", state: "s", color: "#1c1917" },

  H2O: { id: "H2O", formula: "H₂O", name: "Distillangan suv", category: "Suv", state: "l" },
  NaNO3: { id: "NaNO3", formula: "NaNO₃", name: "Natriy nitrat", category: "Mahsulot", state: "aq" },
  HNO3: { id: "HNO3", formula: "HNO₃", name: "Nitrat kislota", category: "Mahsulot", state: "aq" },
  Na2SO4: { id: "Na2SO4", formula: "Na₂SO₄", name: "Natriy sulfat", category: "Mahsulot", state: "aq" },
  CaCl2: { id: "CaCl2", formula: "CaCl₂", name: "Kalsiy xlorid", category: "Mahsulot", state: "aq" },
  ZnCl2: { id: "ZnCl2", formula: "ZnCl₂", name: "Rux xlorid", category: "Mahsulot", state: "aq" },
  ZnSO4: { id: "ZnSO4", formula: "ZnSO₄", name: "Rux sulfat", category: "Mahsulot", state: "aq" },
  AlCl3: { id: "AlCl3", formula: "AlCl₃", name: "Alyuminiy xlorid", category: "Mahsulot", state: "aq" },
  Al2SO43: { id: "Al2SO43", formula: "Al₂(SO₄)₃", name: "Alyuminiy sulfat", category: "Mahsulot", state: "aq" },
  CuCl2: { id: "CuCl2", formula: "CuCl₂", name: "Mis(II) xlorid", category: "Mahsulot", state: "aq", color: "#14b8a6" },
  CuNO32: { id: "CuNO32", formula: "Cu(NO₃)₂", name: "Mis(II) nitrat", category: "Mahsulot", state: "aq", color: "#38bdf8" },
  AgCl: { id: "AgCl", formula: "AgCl", name: "Kumush xlorid", category: "Mahsulot", state: "s", color: "#f8fafc" },
  BaSO4: { id: "BaSO4", formula: "BaSO₄", name: "Bariy sulfat", category: "Mahsulot", state: "s", color: "#f8fafc" },
  BaCO3: { id: "BaCO3", formula: "BaCO₃", name: "Bariy karbonat", category: "Mahsulot", state: "s", color: "#f1f5f9" },
  CuOH2: { id: "CuOH2", formula: "Cu(OH)₂", name: "Mis(II) gidroksid", category: "Mahsulot", state: "s", color: "#38bdf8" },
  CuO: { id: "CuO", formula: "CuO", name: "Mis(II) oksid", category: "Mahsulot", state: "s", color: "#1f2937" },
  CaO: { id: "CaO", formula: "CaO", name: "Kalsiy oksid", category: "Mahsulot", state: "s", color: "#e2e8f0" },
  MgO: { id: "MgO", formula: "MgO", name: "Magniy oksid", category: "Mahsulot", state: "s", color: "#f8fafc" },
  FeS: { id: "FeS", formula: "FeS", name: "Temir(II) sulfid", category: "Mahsulot", state: "s", color: "#1e293b" },
  ZnS: { id: "ZnS", formula: "ZnS", name: "Rux sulfid", category: "Mahsulot", state: "s", color: "#f1f5f9" },
  MgCl2: { id: "MgCl2", formula: "MgCl₂", name: "Magniy xlorid", category: "Mahsulot", state: "aq" },
  FeCl2: { id: "FeCl2", formula: "FeCl₂", name: "Temir(II) xlorid", category: "Mahsulot", state: "aq", color: "#bef264" },
  FeSO4: { id: "FeSO4", formula: "FeSO₄", name: "Temir(II) sulfat", category: "Mahsulot", state: "aq", color: "#d9f99d" },
  KNO3: { id: "KNO3", formula: "KNO₃", name: "Kaliy nitrat", category: "Mahsulot", state: "aq" },
  PbI2: { id: "PbI2", formula: "PbI₂", name: "Qo‘rg‘oshin(II) yodid", category: "Mahsulot", state: "s", color: "#facc15" },
  AgI: { id: "AgI", formula: "AgI", name: "Kumush yodid", category: "Mahsulot", state: "s", color: "#fde68a" },
  FeOH3: { id: "FeOH3", formula: "Fe(OH)₃", name: "Temir(III) gidroksid", category: "Mahsulot", state: "s", color: "#92400e" },
  CO2: { id: "CO2", formula: "CO₂", name: "Karbonat angidrid", category: "Mahsulot", state: "g" },
  SO2: { id: "SO2", formula: "SO₂", name: "Oltingugurt(IV) oksid", category: "Mahsulot", state: "g" },
  H2: { id: "H2", formula: "H₂", name: "Vodorod", category: "Mahsulot", state: "g" },
  O2: { id: "O2", formula: "O₂", name: "Kislorod", category: "Mahsulot", state: "g" },
  MgSO4: { id: "MgSO4", formula: "MgSO₄", name: "Magniy sulfat", category: "Mahsulot", state: "aq" },
  Fe2O3: { id: "Fe2O3", formula: "Fe₂O₃", name: "Temir(III) oksid", category: "Mahsulot", state: "s", color: "#9a3412" },
};

function mapElementCategory(el: ChemicalElement): SubstanceCategory {
  if (el.category === "noble") return "Inert gazlar";
  if (el.category === "nonmetal" || el.category === "halogen" || el.category === "metalloid") {
    return "Metallmaslar";
  }
  return "Metallar";
}

function toSub(n: number): string {
  if (n <= 1) return "";
  const digits: Record<string, string> = {
    "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
    "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  };
  return String(n)
    .split("")
    .map((c) => digits[c] ?? c)
    .join("");
}

/** Build the complete substances dictionary including all 118 elements and their dynamic reaction products. */
function createSubstances(): Record<string, Substance> {
  const dict: Record<string, Substance> = { ...baseSubstances };

  for (const el of elements) {
    if (!dict[el.symbol]) {
      dict[el.symbol] = {
        id: el.symbol,
        formula: el.symbol,
        name: el.name.uz,
        category: mapElementCategory(el),
        state: getElementLabState(el),
        color: getElementColor(el),
        atomicNumber: el.atomicNumber,
      };
    }

    // Pre-register dynamic hydroxide, chloride, sulfate, and oxide products for elements Z < 104
    if (el.atomicNumber < 104 && el.category !== "noble") {
      const valence = getElementValenceInfo(el).typicalValence || 2;
      const ohId = `dyn_${el.symbol}_OH`;
      if (!dict[ohId]) {
        dict[ohId] = {
          id: ohId,
          formula: valence === 1 ? `${el.symbol}OH` : `${el.symbol}(OH)${toSub(valence)}`,
          name: `${el.name.uz} gidroksid`,
          category: "Asoslar",
          state: "aq",
        };
      }

      const clId = `dyn_${el.symbol}_Cl`;
      if (!dict[clId]) {
        dict[clId] = {
          id: clId,
          formula: `${el.symbol}Cl${toSub(valence)}`,
          name: `${el.name.uz} xlorid`,
          category: "Mahsulot",
          state: "aq",
          color: el.category === "transition" ? "#bae6fd" : undefined,
        };
      }

      const so4Id = `dyn_${el.symbol}_SO4`;
      if (!dict[so4Id]) {
        const so4Formula =
          valence === 1
            ? `${el.symbol}₂SO₄`
            : valence === 2
              ? `${el.symbol}SO₄`
              : valence === 3
                ? `${el.symbol}₂(SO₄)₃`
                : `${el.symbol}(SO₄)₂`;
        dict[so4Id] = {
          id: so4Id,
          formula: so4Formula,
          name: `${el.name.uz} sulfat`,
          category: "Mahsulot",
          state: "aq",
        };
      }

      const oxInfo = getElementValenceInfo(el).sampleCompound;
      const oxId = `dyn_${el.symbol}_Ox`;
      if (!dict[oxId]) {
        dict[oxId] = {
          id: oxId,
          formula: oxInfo.displayFormula,
          name: oxInfo.nameUz,
          category: "Mahsulot",
          state: el.symbol === "C" || el.symbol === "S" || el.symbol === "N" ? "g" : "s",
          color: "#e2e8f0",
        };
      }
    }
  }

  return dict;
}

export const substances: Record<string, Substance> = createSubstances();

/** All 118 chemical element IDs in atomic-number order (H = 1 … Og = 118). */
export const elementShelf: string[] = elements.map((el) => el.symbol);

/** Core reagents on the main laboratory shelf, in display order. */
export const shelf = [
  "HCl", "H2SO4", "NaOH", "NaCl",
  "AgNO3", "CuSO4", "BaCl2", "Na2CO3",
  "CaCO3", "Zn", "KI", "Phph",
  "PbNO32", "FeCl3", "NaHCO3", "Mg", "Fe", "H2O",
  "H2O2", "MnO2",
  "Li", "Na", "K", "Ca", "Ba", "Al", "Cu", "S", "Cl", "Br", "O",
];

export const reactions: Reaction[] = [
  {
    id: "neutralization-hcl",
    reactants: ["HCl", "NaOH"],
    products: ["NaCl", "H2O"],
    equation: "HCl + NaOH → NaCl + H₂O",
    type: "Neytrallanish",
    observation: "Eritma biroz isiydi. Fenolftalein bo‘lsa, pushti rang yo‘qoladi.",
    explanation: "Kislotadagi H⁺ ionlari asosdagi OH⁻ ionlari bilan birikib suv hosil qiladi. Eritmada tuz qoladi.",
  },
  {
    id: "neutralization-h2so4",
    reactants: ["H2SO4", "NaOH"],
    products: ["Na2SO4", "H2O"],
    equation: "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O",
    type: "Neytrallanish",
    observation: "Eritma isiydi, rang o‘zgarmaydi. Fenolftalein bo‘lsa, rangsizlanadi.",
    explanation: "Ikki negizli kislota ikki mol ishqor bilan to‘liq neytrallanadi va natriy sulfat hosil bo‘ladi.",
  },
  {
    id: "carbonate-marble",
    reactants: ["CaCO3", "HCl"],
    products: ["CaCl2", "H2O", "CO2"],
    equation: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑",
    type: "Almashinish (gaz ajralishi)",
    observation: "Marmar bo‘lakchalari atrofida jadal pufakchalar paydo bo‘ladi va ular asta eriydi.",
    explanation: "Kuchli kislota karbonatni parchalaydi: hosil bo‘lgan karbonat kislota darhol CO₂ va suvga ajraladi.",
  },
  {
    id: "carbonate-soda-hcl",
    reactants: ["Na2CO3", "HCl"],
    products: ["NaCl", "H2O", "CO2"],
    equation: "Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑",
    type: "Almashinish (gaz ajralishi)",
    observation: "Eritmada shiddatli “qaynash” — rangsiz gaz pufakchalari ajraladi.",
    explanation: "Karbonat ionlari H⁺ bilan bog‘lanib beqaror H₂CO₃ hosil qiladi, u CO₂ ga parchalanadi.",
  },
  {
    id: "carbonate-soda-h2so4",
    reactants: ["Na2CO3", "H2SO4"],
    products: ["Na2SO4", "H2O", "CO2"],
    equation: "Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑",
    type: "Almashinish (gaz ajralishi)",
    observation: "Rangsiz gaz pufakchalari ajraladi.",
    explanation: "Sulfat kislota karbonatdan kuchsizroq karbonat kislotani siqib chiqaradi, u CO₂ ga parchalanadi.",
  },
  {
    id: "silver-chloride",
    reactants: ["AgNO3", "NaCl"],
    products: ["AgCl", "NaNO3"],
    equation: "AgNO₃ + NaCl → AgCl↓ + NaNO₃",
    type: "Almashinish (cho‘kma)",
    observation: "Bir zumda oq, “pishloqsimon” cho‘kma tushadi.",
    explanation: "Ag⁺ va Cl⁻ ionlari suvda deyarli erimaydigan AgCl hosil qiladi — bu xlorid ioniga sifat reaksiyasi.",
  },
  {
    id: "silver-chloride-acid",
    reactants: ["AgNO3", "HCl"],
    products: ["AgCl", "HNO3"],
    equation: "AgNO₃ + HCl → AgCl↓ + HNO₃",
    type: "Almashinish (cho‘kma)",
    observation: "Oq cho‘kma hosil bo‘ladi.",
    explanation: "Xlorid kislotadagi Cl⁻ ionlari kumush ionlari bilan erimaydigan tuz hosil qiladi.",
  },
  {
    id: "barium-sulfate",
    reactants: ["BaCl2", "H2SO4"],
    products: ["BaSO4", "HCl"],
    equation: "BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl",
    type: "Almashinish (cho‘kma)",
    observation: "Oq, mayda kristall cho‘kma tushadi.",
    explanation: "Ba²⁺ va SO₄²⁻ ionlari erimaydigan BaSO₄ hosil qiladi — sulfat ioniga sifat reaksiyasi.",
  },
  {
    id: "barium-sulfate-copper",
    reactants: ["BaCl2", "CuSO4"],
    products: ["BaSO4", "CuCl2"],
    equation: "BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂",
    type: "Almashinish (cho‘kma)",
    observation: "Oq cho‘kma tushadi, eritma yashil-havorang tusga kiradi.",
    explanation: "Sulfat ionlari bariy bilan cho‘kmaga o‘tadi, eritmada mis(II) xlorid qoladi.",
  },
  {
    id: "barium-carbonate",
    reactants: ["BaCl2", "Na2CO3"],
    products: ["BaCO3", "NaCl"],
    equation: "BaCl₂ + Na₂CO₃ → BaCO₃↓ + 2NaCl",
    type: "Almashinish (cho‘kma)",
    observation: "Oq cho‘kma hosil bo‘ladi.",
    explanation: "Bariy karbonat suvda erimaydi, shuning uchun ionlar cho‘kmaga o‘tadi.",
  },
  {
    id: "copper-hydroxide",
    reactants: ["CuSO4", "NaOH"],
    products: ["CuOH2", "Na2SO4"],
    equation: "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄",
    type: "Almashinish (cho‘kma)",
    observation: "Havorang iviqsimon cho‘kma tushadi, eritmaning ko‘k rangi ochadi.",
    explanation: "Cu²⁺ ionlari OH⁻ bilan erimaydigan mis(II) gidroksid hosil qiladi.",
  },
  {
    id: "copper-oxide",
    reactants: ["CuOH2"],
    products: ["CuO", "H2O"],
    equation: "Cu(OH)₂ →(t°) CuO + H₂O",
    type: "Parchalanish (qizdirish)",
    observation: "Qizdirilganda havorang cho‘kma qorayadi.",
    explanation: "Erimaydigan asoslar qizdirilganda oksid va suvga parchalanadi. Qora modda — mis(II) oksid.",
    requiresHeat: true,
  },
  {
    id: "marble-decomposition",
    reactants: ["CaCO3"],
    products: ["CaO", "CO2"],
    equation: "CaCO₃ →(t°) CaO + CO₂↑",
    type: "Parchalanish (qizdirish)",
    observation: "Kuchli qizdirilganda marmar oqarib, uvalanuvchan bo‘ladi; gaz ajraladi.",
    explanation: "Ohaktoshni kuydirish: karbonat kalsiy oksid (so‘ndirilmagan ohak) va CO₂ ga parchalanadi.",
    requiresHeat: true,
  },
  {
    id: "zinc-hcl",
    reactants: ["Zn", "HCl"],
    products: ["ZnCl2", "H2"],
    equation: "Zn + 2HCl → ZnCl₂ + H₂↑",
    type: "O‘rin olish",
    observation: "Rux yuzasida rangsiz gaz pufakchalari ajraladi, metall asta eriydi.",
    explanation: "Faol metall kislotadagi vodorodni siqib chiqaradi. Ajralgan gaz — vodorod.",
  },
  {
    id: "zinc-h2so4",
    reactants: ["Zn", "H2SO4"],
    products: ["ZnSO4", "H2"],
    equation: "Zn + H₂SO₄ → ZnSO₄ + H₂↑",
    type: "O‘rin olish",
    observation: "Rux yuzasida vodorod pufakchalari paydo bo‘ladi.",
    explanation: "Suyultirilgan sulfat kislota faol metallar bilan vodorod ajratib reaksiyaga kirishadi.",
  },
  {
    id: "zinc-copper",
    reactants: ["Zn", "CuSO4"],
    products: ["ZnSO4", "Cu"],
    equation: "Zn + CuSO₄ → ZnSO₄ + Cu",
    type: "O‘rin olish",
    observation: "Eritmaning ko‘k rangi yo‘qoladi, rux yuzasida qizg‘ish mis qatlami paydo bo‘ladi.",
    explanation: "Rux misdan faolroq, shuning uchun u mis ionlarini eritmadan qaytaradi.",
  },
  {
    id: "magnesium-hcl",
    reactants: ["Mg", "HCl"],
    products: ["MgCl2", "H2"],
    equation: "Mg + 2HCl → MgCl₂ + H₂↑",
    type: "O‘rin olish",
    observation: "Magniy shiddat bilan eriydi, ko‘p gaz pufakchalari ajraladi, idish isiydi.",
    explanation: "Magniy ruxdan ham faol, shuning uchun kislotadan vodorodni tezroq siqib chiqaradi.",
  },
  {
    id: "iron-hcl",
    reactants: ["Fe", "HCl"],
    products: ["FeCl2", "H2"],
    equation: "Fe + 2HCl → FeCl₂ + H₂↑",
    type: "O‘rin olish",
    observation: "Temir yuzasida sekin gaz ajraladi, eritma och yashil tusga kiradi.",
    explanation: "Temir kislota bilan temir(II) tuzini hosil qiladi — Fe²⁺ ionlari eritmani och yashil rangga bo‘yaydi.",
  },
  {
    id: "iron-copper",
    reactants: ["Fe", "CuSO4"],
    products: ["FeSO4", "Cu"],
    equation: "Fe + CuSO₄ → FeSO₄ + Cu",
    type: "O‘rin olish",
    observation: "Temir qizg‘ish mis bilan qoplanadi, ko‘k rang yashilga o‘zgaradi.",
    explanation: "Temir faollik qatorida misdan oldin turadi, shuning uchun misni tuzidan siqib chiqaradi.",
  },
  {
    id: "lead-iodide",
    reactants: ["PbNO32", "KI"],
    products: ["PbI2", "KNO3"],
    equation: "Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃",
    type: "Almashinish (cho‘kma)",
    observation: "Yorqin sariq cho‘kma tushadi — “oltin yomg‘ir”.",
    explanation: "Pb²⁺ va I⁻ ionlari suvda kam eriydigan sariq qo‘rg‘oshin(II) yodid hosil qiladi.",
  },
  {
    id: "silver-iodide",
    reactants: ["AgNO3", "KI"],
    products: ["AgI", "KNO3"],
    equation: "AgNO₃ + KI → AgI↓ + KNO₃",
    type: "Almashinish (cho‘kma)",
    observation: "Och sariq cho‘kma hosil bo‘ladi.",
    explanation: "Kumush yodid suvda erimaydi — yodid ioniga sifat reaksiyasi.",
  },
  {
    id: "iron-hydroxide",
    reactants: ["FeCl3", "NaOH"],
    products: ["FeOH3", "NaCl"],
    equation: "FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl",
    type: "Almashinish (cho‘kma)",
    observation: "Qo‘ng‘ir-qizil iviqsimon cho‘kma tushadi.",
    explanation: "Fe³⁺ ionlari OH⁻ bilan erimaydigan temir(III) gidroksid hosil qiladi.",
  },
  {
    id: "bicarbonate-hcl",
    reactants: ["NaHCO3", "HCl"],
    products: ["NaCl", "H2O", "CO2"],
    equation: "NaHCO₃ + HCl → NaCl + H₂O + CO₂↑",
    type: "Almashinish (gaz ajralishi)",
    observation: "Eritma ko‘piklanadi, rangsiz gaz ajraladi.",
    explanation: "Ichimlik sodasi kislotani neytrallaydi va karbonat angidrid ajratadi.",
  },
  {
    id: "magnesium-h2so4",
    reactants: ["Mg", "H2SO4"],
    products: ["MgSO4", "H2"],
    equation: "Mg + H₂SO₄ → MgSO₄ + H₂↑",
    type: "O‘rin olish",
    observation: "Magniy lentasi tez eriydi, ko‘p gaz pufakchalari ajraladi, probirka isiydi.",
    explanation: "Magniy faol metall: suyultirilgan sulfat kislotadan vodorodni siqib chiqaradi.",
  },
  {
    id: "iron-h2so4",
    reactants: ["Fe", "H2SO4"],
    products: ["FeSO4", "H2"],
    equation: "Fe + H₂SO₄ → FeSO₄ + H₂↑",
    type: "O‘rin olish",
    observation: "Temir yuzasida sekin pufakchalar chiqadi, eritma och yashil tusga kiradi.",
    explanation: "Temir suyultirilgan kislota bilan temir(II) sulfat hosil qiladi va vodorod ajraladi.",
  },
  {
    id: "magnesium-copper",
    reactants: ["Mg", "CuSO4"],
    products: ["MgSO4", "Cu"],
    equation: "Mg + CuSO₄ → MgSO₄ + Cu",
    type: "O‘rin olish",
    observation: "Magniy yuzasini qizg‘ish mis qoplaydi, eritmaning ko‘k rangi yo‘qoladi.",
    explanation: "Magniy faollik qatorida misdan ancha oldin turadi va uni tuzidan siqib chiqaradi.",
  },
  {
    id: "calcium-carbonate",
    reactants: ["CaCl2", "Na2CO3"],
    products: ["CaCO3", "NaCl"],
    equation: "CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl",
    type: "Almashinish (cho‘kma)",
    observation: "Oq loyqa cho‘kma hosil bo‘ladi.",
    explanation: "Ca²⁺ va CO₃²⁻ ionlari erimaydigan kalsiy karbonatni (bo‘r) hosil qiladi.",
  },
  {
    id: "barium-sulfate-sodium",
    reactants: ["BaCl2", "Na2SO4"],
    products: ["BaSO4", "NaCl"],
    equation: "BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl",
    type: "Almashinish (cho‘kma)",
    observation: "Oq kristall cho‘kma tushadi.",
    explanation: "Har qanday eruvchan sulfat bariy ionlari bilan BaSO₄ cho‘kmasini beradi.",
  },
  {
    id: "copper-hydroxide-acid",
    reactants: ["CuOH2", "HCl"],
    products: ["CuCl2", "H2O"],
    equation: "Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O",
    type: "Neytrallanish",
    observation: "Havorang cho‘kma eriydi, eritma yashil-havorang tusga kiradi.",
    explanation: "Erimaydigan asos kislota bilan neytrallanib, eruvchan tuz va suv hosil qiladi.",
  },
  {
    id: "iron-oxide",
    reactants: ["FeOH3"],
    products: ["Fe2O3", "H2O"],
    equation: "2Fe(OH)₃ →(t°) Fe₂O₃ + 3H₂O",
    type: "Parchalanish (qizdirish)",
    observation: "Qizdirilganda qo‘ng‘ir cho‘kma qizg‘ish-jigarrang kukunga aylanadi.",
    explanation: "Temir(III) gidroksid qizdirilganda temir(III) oksid (zang tarkibidagi modda) va suvga parchalanadi.",
    requiresHeat: true,
  },
  {
    id: "bicarbonate-decomposition",
    reactants: ["NaHCO3"],
    products: ["Na2CO3", "H2O", "CO2"],
    equation: "2NaHCO₃ →(t°) Na₂CO₃ + H₂O + CO₂↑",
    type: "Parchalanish (qizdirish)",
    observation: "Gaz ajraladi; fenolftalein bo‘lsa, eritma pushti rangga kiradi.",
    explanation: "Qizdirilganda gidrokarbonat kuchliroq ishqoriy muhit beruvchi karbonatga aylanadi — shuning uchun soda xamirni ko‘pchitadi.",
    requiresHeat: true,
  },
  {
    id: "peroxide-decomposition",
    reactants: ["H2O2", "MnO2"],
    products: ["H2O", "MnO2", "O2"],
    equation: "2H₂O₂ →(MnO₂) 2H₂O + O₂↑",
    type: "Parchalanish (katalitik)",
    observation: "Qora kukun atrofida jadal ko‘pik va pufakchalar paydo bo‘ladi; cho‘g‘langan cho‘p alangalanadi.",
    explanation: "MnO₂ katalizator: reaksiyani tezlashtiradi, lekin o‘zi sarflanmaydi. Ajralgan gaz — kislorod.",
  },
  // 118-element reactions (alkali, alkaline-earth, transition, post-transition, halogens, nonmetals)
  {
    id: "lithium-water",
    reactants: ["Li", "H2O"],
    products: ["LiOH", "H2"],
    equation: "2Li + 2H₂O → 2LiOH + H₂↑",
    type: "O‘rin olish (ishqoriy metall)",
    observation: "Litiy suv yuzasida suzib, vishillab vodorod pufakchalari ajratadi; fenolftalein pushti rangga kiradi.",
    explanation: "1-guruh ishqoriy metalli suvdan vodorodni siqib chiqarib, eruvchan ishqor (LiOH) hosil qiladi.",
  },
  {
    id: "sodium-water",
    reactants: ["Na", "H2O"],
    products: ["NaOH", "H2"],
    equation: "2Na + 2H₂O → 2NaOH + H₂↑",
    type: "O‘rin olish (ishqoriy metall)",
    observation: "Natriy kumushsimon sharcha bo‘lib suv betida tez yuguradi, gaz ajraladi; fenolftalein to‘q pushti bo‘ladi.",
    explanation: "Natriy suv bilan ekzotermik reaksiyaga kirishib kuchli ishqor (NaOH) va vodorod gazini hosil qiladi.",
  },
  {
    id: "potassium-water",
    reactants: ["K", "H2O"],
    products: ["KOH", "H2"],
    equation: "2K + 2H₂O → 2KOH + H₂↑",
    type: "O‘rin olish (ishqoriy metall)",
    observation: "Kaliy suvga tegishi bilan binafsha alanga chiqarib shiddatli reaksiyaga kirishadi.",
    explanation: "Davr ortishi bilan ishqoriy metall faolligi kuchayadi: kaliy natriydan ham tezroq elektron beradi.",
  },
  {
    id: "calcium-water",
    reactants: ["Ca", "H2O"],
    products: ["CaOH2", "H2"],
    equation: "Ca + 2H₂O → Ca(OH)₂ + H₂↑",
    type: "O‘rin olish (ishqoriy-yer metalli)",
    observation: "Kalsiy suv tubida pufakchalar chiqarib eriydi, eritma biroz oqish (ohakli suv) bo‘ladi.",
    explanation: "2-guruh faol metalli oddiy haroratdayoq suv bilan reaksiyaga kirishib Ca(OH)₂ hosil qiladi.",
  },
  {
    id: "barium-water",
    reactants: ["Ba", "H2O"],
    products: ["BaOH2", "H2"],
    equation: "Ba + 2H₂O → Ba(OH)₂ + H₂↑",
    type: "O‘rin olish (ishqoriy-yer metalli)",
    observation: "Bariy suv bilan jadal ta’sirlashib, rangsiz gaz va kuchli ishqoriy eritma beradi.",
    explanation: "2-guruhda yuqoridan pastga tushgan sari metallik xossa kuchayadi, Ba suv bilan tez reaksiyaga kirishadi.",
  },
  {
    id: "aluminium-hcl",
    reactants: ["Al", "HCl"],
    products: ["AlCl3", "H2"],
    equation: "2Al + 6HCl → 2AlCl₃ + 3H₂↑",
    type: "O‘rin olish",
    observation: "Alyuminiy sirtidagi oksid parda erigach, ko‘p miqdorda vodorod pufakchalari ajralib chiqadi.",
    explanation: "3 valentli alyuminiy kislotadan 3 mol H₂ ajratib alyuminiy xlorid tuzini hosil qiladi.",
  },
  {
    id: "aluminium-copper",
    reactants: ["Al", "CuSO4"],
    products: ["Al2SO43", "Cu"],
    equation: "2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu",
    type: "O‘rin olish",
    observation: "Alyuminiy sirtida qizg‘ish-qo‘ng‘ir mis cho‘kmasi hosil bo‘ladi, ko‘k rang ochlashadi.",
    explanation: "Alyuminiy Beketov qatorida misdan ancha chapda joylashgan va uni tuzidan qaytaradi.",
  },
  {
    id: "copper-silver",
    reactants: ["Cu", "AgNO3"],
    products: ["CuNO32", "Ag"],
    equation: "Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag↓",
    type: "O‘rin olish",
    observation: "Mis plastinka sirtida yaltiroq “kumush daraxti” o‘sadi, eritma havorang tusga kiradi.",
    explanation: "Mis vodoroddan keyin tursa ham kumushdan faolroq, shuning uchun Ag⁺ ionlarini metall kumushgacha qaytaradi.",
  },
  {
    id: "chlorine-iodide",
    reactants: ["Cl", "KI"],
    products: ["KCl", "I"],
    equation: "Cl₂ + 2KI → 2KCl + I₂",
    type: "O‘rin olish (galogenlar)",
    observation: "Rangsiz eritma to‘q jigarrang-binafsha tus oladi va qoramtir yod kristallari ajraladi.",
    explanation: "17-guruhda yuqoridagi faolroq galogen (Cl) o‘zidan pastdagi galogenni (I) tuzidan siqib chiqaradi.",
  },
  {
    id: "bromine-iodide",
    reactants: ["Br", "KI"],
    products: ["KBr", "I"],
    equation: "Br₂ + 2KI → 2KBr + I₂",
    type: "O‘rin olish (galogenlar)",
    observation: "Eritmada yod ajralib chiqishi hisobiga to‘q qo‘ng‘ir-binafsha rang paydo bo‘ladi.",
    explanation: "Bromning oksidlovchilik xossasi yodnikidan kuchli bo‘lgani uchun I⁻ ionini I₂ gacha oksidlaydi.",
  },
  {
    id: "iron-sulfur",
    reactants: ["Fe", "S"],
    products: ["FeS"],
    equation: "Fe + S →(t°) FeS",
    type: "Birikish (qizdirish)",
    observation: "Qizdirilganda aralashma cho‘g‘lanib, magnitga tortilmaydigan qora FeS hosil bo‘ladi.",
    explanation: "Qizdirish natijasida metall (Fe) va metallmas (S) to‘g‘ridan-to‘g‘ri birikib sulfid hosil qiladi.",
    requiresHeat: true,
  },
  {
    id: "zinc-sulfur",
    reactants: ["Zn", "S"],
    products: ["ZnS"],
    equation: "Zn + S →(t°) ZnS",
    type: "Birikish (qizdirish)",
    observation: "Qizdirilganda chaqnash bilan oqish rux sulfid kukuni hosil bo‘ladi.",
    explanation: "Rux oltingugurtga elektron berib, ion bog‘lanishli ZnS birikmasini hosil qiladi.",
    requiresHeat: true,
  },
  {
    id: "copper-oxygen",
    reactants: ["Cu", "O"],
    products: ["CuO"],
    equation: "2Cu + O₂ →(t°) 2CuO",
    type: "Birikish (oksidlanish)",
    observation: "Qizdirilganda qizg‘ish mis yuzasi qora mis(II) oksid qatlami bilan qoplanadi.",
    explanation: "Mis qizdirilganda kislorod bilan birikib CuO hosil qiladi.",
    requiresHeat: true,
  },
  {
    id: "magnesium-oxygen",
    reactants: ["Mg", "O"],
    products: ["MgO"],
    equation: "2Mg + O₂ →(t°) 2MgO",
    type: "Birikish (yonish)",
    observation: "Magniy ko‘zni qamashtiradigan oq alanga bilan yonib, oq kukun (MgO) hosil qiladi.",
    explanation: "Faol magniy kislorodda shiddatli oksidlanib magniy oksidga aylanadi.",
    requiresHeat: true,
  },
  {
    id: "sulfur-oxygen",
    reactants: ["S", "O"],
    products: ["SO2"],
    equation: "S + O₂ →(t°) SO₂↑",
    type: "Birikish (yonish)",
    observation: "Oltingugurt havorang alanga bilan eriydi va o‘tkir hidli gaz (SO₂) ajraladi.",
    explanation: "Metallmas oltingugurt kislorodda yonib kislotali oksid — oltingugurt(IV) oksid hosil qiladi.",
    requiresHeat: true,
  },
];

/**
 * Dynamic reaction matcher for the remaining elements of the 118 periodic table
 * (e.g. Rb, Cs, Sr, Ti, Cr, Mn, Co, Ni, Ga, La, Ce, Nd, U, C, P, Si, etc.).
 */
function findDynamicElementReaction(current: string[], heated: boolean): Reaction | null {
  for (const id of current) {
    const el = ELEMENT_BY_SYMBOL[id];
    if (!el || el.atomicNumber >= 104 || el.category === "noble") continue;
    const valence = getElementValenceInfo(el).typicalValence || 2;

    // 1. Remaining alkali / heavier alkaline-earth metals + H2O
    if (
      current.includes("H2O") &&
      (el.category === "alkali" || (el.category === "alkaline" && el.atomicNumber >= 38))
    ) {
      const ohId = `dyn_${el.symbol}_OH`;
      const eq =
        valence === 1
          ? `2${el.symbol} + 2H₂O → 2${el.symbol}OH + H₂↑`
          : `${el.symbol} + 2H₂O → ${el.symbol}(OH)₂ + H₂↑`;
      return {
        id: `dyn-${el.symbol.toLowerCase()}-water`,
        reactants: [el.symbol, "H2O"],
        products: [ohId, "H2"],
        equation: eq,
        type: "O‘rin olish (faol metall + suv)",
        observation: `${el.name.uz} suv bilan shiddatli ta’sirlashib, ishqoriy muhit va H₂ pufakchalarini hosil qiladi.`,
        explanation: `${el.name.uz} (${el.period}-davr faol metalli) suvdan vodorodni siqib chiqaradi va gidroksid hosil qiladi.`,
      };
    }

    // 2. Active metals (alkali, alkaline, lanthanide, actinide, active d/p metals) + HCl or H2SO4
    const isMetal =
      el.category === "alkali" ||
      el.category === "alkaline" ||
      el.category === "lanthanide" ||
      el.category === "actinide" ||
      el.category === "transition" ||
      el.category === "postTransition";

    if (isMetal && !INACTIVE_METALS.has(el.symbol)) {
      if (current.includes("HCl")) {
        const clId = `dyn_${el.symbol}_Cl`;
        const eq =
          valence === 1
            ? `2${el.symbol} + 2HCl → 2${el.symbol}Cl + H₂↑`
            : valence === 2
              ? `${el.symbol} + 2HCl → ${el.symbol}Cl₂ + H₂↑`
              : valence === 3
                ? `2${el.symbol} + 6HCl → 2${el.symbol}Cl₃ + 3H₂↑`
                : `${el.symbol} + 4HCl → ${el.symbol}Cl₄ + 2H₂↑`;
        return {
          id: `dyn-${el.symbol.toLowerCase()}-hcl`,
          reactants: [el.symbol, "HCl"],
          products: [clId, "H2"],
          equation: eq,
          type: "O‘rin olish (metall + kislota)",
          observation: `${el.name.uz} sirtidan vodorod pufakchalari ajralib chiqadi va ${substances[clId].formula} eritmasi hosil bo‘ladi.`,
          explanation: `${el.name.uz} (Z=${el.atomicNumber}) vodoroddan faolroq bo‘lgani uchun xlorid kislotadan H₂ gazini siqib chiqaradi.`,
        };
      }

      if (current.includes("H2SO4")) {
        const so4Id = `dyn_${el.symbol}_SO4`;
        const eq =
          valence === 1
            ? `2${el.symbol} + H₂SO₄ → ${substances[so4Id].formula} + H₂↑`
            : valence === 2
              ? `${el.symbol} + H₂SO₄ → ${substances[so4Id].formula} + H₂↑`
              : valence === 3
                ? `2${el.symbol} + 3H₂SO₄ → ${substances[so4Id].formula} + 3H₂↑`
                : `${el.symbol} + 2H₂SO₄ → ${substances[so4Id].formula} + 2H₂↑`;
        return {
          id: `dyn-${el.symbol.toLowerCase()}-h2so4`,
          reactants: [el.symbol, "H2SO4"],
          products: [so4Id, "H2"],
          equation: eq,
          type: "O‘rin olish (metall + kislota)",
          observation: `${el.name.uz} suyultirilgan sulfat kislotada erib, vodorod pufakchalari ajratadi.`,
          explanation: `${el.name.uz} suyultirilgan H₂SO₄ dan vodorodni siqib chiqarib sulfat tuzini hosil qiladi.`,
        };
      }
    }

    // 3. Heating elements with Oxygen (O)
    if (heated && id !== "O" && current.includes("O") && el.symbol !== "Au" && el.symbol !== "Pt" && el.symbol !== "He") {
      if (el.symbol === "H") {
        return {
          id: "dyn-hydrogen-oxygen",
          reactants: ["H", "O"],
          products: ["H2O"],
          equation: "2H₂ + O₂ →(t°) 2H₂O",
          type: "Birikish (suv sintezi)",
          observation: "Vodorod va kislorod qizdirilganda chaqnash bilan suv tomchilarini hosil qiladi.",
          explanation: "Vodorod kislorodda yonib toza H₂O hosil qiladi.",
          requiresHeat: true,
        };
      }
      if (el.symbol === "C") {
        return {
          id: "dyn-carbon-oxygen",
          reactants: ["C", "O"],
          products: ["CO2"],
          equation: "C + O₂ →(t°) CO₂↑",
          type: "Birikish (yonish)",
          observation: "Ko‘mir cho‘g‘lanib yonadi va rangsiz karbonat angidrid (CO₂) gazi ajraladi.",
          explanation: "Uglerod kislorodda to‘liq yonganda +4 oksidlanish darajasidagi CO₂ hosil bo‘ladi.",
          requiresHeat: true,
        };
      }
      const oxId = `dyn_${el.symbol}_Ox`;
      if (substances[oxId]) {
        return {
          id: `dyn-${el.symbol.toLowerCase()}-oxygen`,
          reactants: [el.symbol, "O"],
          products: [oxId],
          equation: `${el.symbol} + O₂ →(t°) ${substances[oxId].formula}`,
          type: "Birikish (oksidlanish)",
          observation: `Qizdirilganda ${el.name.uz.toLowerCase()} kislorod bilan birikib ${substances[oxId].formula} hosil qiladi.`,
          explanation: `${el.name.uz} (Z=${el.atomicNumber}) yuqori haroratda kislorod bilan oksid hosil qiladi.`,
          requiresHeat: true,
        };
      }
    }
  }
  return null;
}

export interface ReactionRun {
  contents: string[];
  performed: Reaction[];
}

/**
 * Applies every reaction possible with the current contents, repeating until
 * nothing else reacts (e.g. CuSO₄ + NaOH, then heating the Cu(OH)₂ formed).
 */
export function runReactions(contents: string[], heated: boolean): ReactionRun {
  let current = [...contents];
  const performed: Reaction[] = [];

  for (let pass = 0; pass < 6; pass++) {
    const predefined = reactions.find(
      (r) =>
        (!r.requiresHeat || heated) &&
        r.reactants.every((id) => current.includes(id)) &&
        // A heating-only decomposition should not pre-empt an available solution reaction.
        !(
          r.requiresHeat &&
          r.reactants.length === 1 &&
          reactions.some(
            (other) =>
              !other.requiresHeat &&
              other.reactants.includes(r.reactants[0]) &&
              other.reactants.every((id) => current.includes(id))
          )
        )
    );

    const reaction = predefined ?? findDynamicElementReaction(current, heated);
    if (!reaction) break;

    const next = [...current];
    for (const id of reaction.reactants) next.splice(next.indexOf(id), 1);
    // Gases leave the vessel; water just joins the solution.
    for (const id of reaction.products) {
      if (substances[id].state !== "g" && !next.includes(id)) next.push(id);
    }
    current = next;
    performed.push(reaction);
  }

  return { contents: current, performed };
}

/** Phenolphthalein turns pink in basic solution. */
export function isBasic(contents: string[]) {
  return (
    contents.some((id) => ["NaOH", "KOH", "LiOH", "CaOH2", "BaOH2", "Na2CO3"].includes(id)) ||
    contents.some((id) => id.startsWith("dyn_") && id.endsWith("_OH"))
  );
}

/** Rough school-level pH estimate of the solution; null when there is no liquid. */
export function estimatePh(contents: string[]): number | null {
  if (!contents.some((id) => ["aq", "l"].includes(substances[id].state))) return null;
  const has = (...ids: string[]) => ids.some((id) => contents.includes(id));
  if (has("HCl", "H2SO4", "HNO3")) return 1;
  if (has("NaOH", "KOH", "LiOH", "BaOH2") || contents.some((id) => id.startsWith("dyn_") && id.endsWith("_OH"))) return 13;
  if (has("CaOH2")) return 12;
  if (has("Na2CO3")) return 11;
  if (has("H2O2")) return 6;
  if (has("NaHCO3")) return 8.3;
  if (has("FeCl3")) return 2.5;
  if (has("CuSO4", "CuCl2", "CuNO32", "ZnCl2", "ZnSO4", "FeCl2", "FeSO4", "AlCl3", "Al2SO43")) return 5;
  return 7;
}

export type Vessel = "tube" | "flask" | "round" | "beaker" | "dish";

export const vesselInfo: Record<Vessel, { name: string; description: string }> = {
  tube: { name: "Probirka", description: "Kichik hajmdagi reaksiyalar va qizdirish uchun." },
  flask: { name: "Konussimon kolba", description: "Gaz ajratish va eritmalarni aralashtirish uchun qulay." },
  round: { name: "Dumaloq tubli kolba", description: "Bir tekis qizdirish uchun mos." },
  beaker: { name: "Kimyoviy stakan", description: "Eritmalar va neytrallash uchun asosiy idish." },
  dish: { name: "Bug‘latish kosachasi", description: "Eritmalarni qizdirib bug‘latish uchun." },
};

export interface LabState {
  vessel: Vessel;
  contents: string[];
  heated: boolean;
  history: string[];
}

export interface Scenario {
  id: string;
  title: string;
  tag: string;
  goal: string;
  equation?: string;
  reagents: string[];
  vessel?: Vessel;
  heat: boolean;
  /** Reactions that complete the scenario, in order. */
  targets: string[];
  instructions: string[];
}

export const scenarios: Scenario[] = [
  {
    id: "reagents",
    title: "Karbonat angidrid olish",
    tag: "o‘quv reaksiyasi",
    goal: "Pufakchalar orqali CO₂ ajralishini kuzatish.",
    equation: "CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)",
    reagents: ["CaCO3", "HCl"],
    vessel: "flask",
    heat: false,
    targets: ["carbonate-marble"],
    instructions: [
      "Markaziy zonaga konussimon kolbani qo‘ying.",
      "Qattiq moddani shpatel bilan, eritmani pipetka bilan qo‘shing.",
      "Qizdirishni yoqmang: reaksiya oddiy sharoitda boradi.",
      "Natijani tekshiring va kuzatuvni yo‘riqnoma bilan solishtiring.",
    ],
  },
  {
    id: "neutralization",
    title: "Kislota va asosning neytrallanishi",
    tag: "neytrallanish",
    goal: "Indikator yordamida ishqorni kislota bilan neytrallash.",
    equation: "HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)",
    reagents: ["NaOH", "Phph", "HCl"],
    vessel: "beaker",
    heat: false,
    targets: ["neutralization-hcl"],
    instructions: [
      "Kimyoviy stakanni tanlang.",
      "NaOH eritmasi va fenolftalein qo‘shing — eritma pushti bo‘ladi.",
      "Xlorid kislotani pipetka bilan qo‘shing va reaksiyani boshlang.",
      "Rangsizlanish — muhit neytral bo‘lganini bildiradi.",
    ],
  },
  {
    id: "alkali-water",
    title: "Ishqoriy metall va suv (Na + H₂O)",
    tag: "118 element · 1-guruh",
    goal: "Natriyning suv bilan shiddatli reaksiyasini va ishqor hosil bo‘lishini kuzatish.",
    equation: "2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)",
    reagents: ["H2O", "Phph", "Na"],
    vessel: "beaker",
    heat: false,
    targets: ["sodium-water"],
    instructions: [
      "Kimyoviy stakanni stolga qo‘ying.",
      "Distillangan suv (H₂O) va fenolftalein indikatorini qo‘shing.",
      "118 element ichidan Natriy (Na) bo‘lakchasini qo‘shing va reaksiyani boshlang.",
      "Vodorod ajralib, eritma pushti rangga kirishini kuzating va masalasini ishlang!",
    ],
  },
  {
    id: "silver-tree",
    title: "“Kumush daraxti” (Cu + AgNO₃)",
    tag: "118 element · d-blok",
    goal: "Mis plastinka yordamida kumush nitrat eritmasidan kumush ajratib olish.",
    equation: "Cu(s) + 2AgNO₃(aq) → Cu(NO₃)₂(aq) + 2Ag(s)",
    reagents: ["AgNO3", "Cu"],
    vessel: "tube",
    heat: false,
    targets: ["copper-silver"],
    instructions: [
      "Probirkani stolga qo‘ying.",
      "Kumush nitrat (AgNO₃) eritmasini pipetka bilan quying.",
      "Mis (Cu) plastinkasini soling va reaksiyani boshlang.",
      "Kumush cho‘kishi va eritma havorang Cu(NO₃)₂ ga o‘tishini kuzating.",
    ],
  },
  {
    id: "heating",
    title: "Qizdirish tajribasi",
    tag: "parchalanish",
    goal: "Mis(II) gidroksid olish va uni qizdirib parchalash.",
    equation: "Cu(OH)₂(s) →(t°) CuO(s) + H₂O(l)",
    reagents: ["CuSO4", "NaOH"],
    vessel: "tube",
    heat: true,
    targets: ["copper-hydroxide", "copper-oxide"],
    instructions: [
      "Probirkaga CuSO₄ va NaOH eritmalarini qo‘shing.",
      "Reaksiyani boshlang — havorang cho‘kma tushadi.",
      "Qizdirgichni yoqing va reaksiyani yana boshlang.",
      "Cho‘kma qorayishini kuzating: CuO hosil bo‘ldi.",
    ],
  },
  {
    id: "solutions",
    title: "Xlorid ioniga sifat reaksiyasi",
    tag: "cho‘kma",
    goal: "Kumush nitrat yordamida xlorid ionini aniqlash.",
    equation: "AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)",
    reagents: ["AgNO3", "NaCl"],
    vessel: "tube",
    heat: false,
    targets: ["silver-chloride"],
    instructions: [
      "Probirkani tanlang.",
      "NaCl va AgNO₃ eritmalarini pipetka bilan qo‘shing.",
      "Reaksiyani boshlang va oq cho‘kmani kuzating.",
    ],
  },
  {
    id: "golden-rain",
    title: "“Oltin yomg‘ir”",
    tag: "cho‘kma",
    goal: "Sariq qo‘rg‘oshin(II) yodid cho‘kmasini olish.",
    equation: "Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) + 2KNO₃(aq)",
    reagents: ["PbNO32", "KI"],
    vessel: "beaker",
    heat: false,
    targets: ["lead-iodide"],
    instructions: [
      "Kimyoviy stakanni tanlang.",
      "Pb(NO₃)₂ va KI eritmalarini qo‘shing.",
      "Reaksiyani boshlang va sariq cho‘kmani kuzating.",
    ],
  },
  {
    id: "hydrogen",
    title: "Vodorod olish",
    tag: "o‘rin olish",
    goal: "Rux va xlorid kislotadan vodorod ajratib olish.",
    equation: "Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)",
    reagents: ["Zn", "HCl"],
    vessel: "flask",
    heat: false,
    targets: ["zinc-hcl"],
    instructions: [
      "Konussimon kolbani qo‘ying.",
      "Rux donachalarini shpatel bilan soling.",
      "Xlorid kislotani pipetka bilan qo‘shing va reaksiyani boshlang.",
      "Pufakchalar — vodorod. Uni olovdan uzoq tuting: havo bilan aralashmasi portlaydi.",
    ],
  },
  {
    id: "metal-activity",
    title: "Metallarning faollik qatori",
    tag: "o‘rin olish",
    goal: "Temir misni tuzidan siqib chiqarishini ko‘rish.",
    equation: "Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)",
    reagents: ["CuSO4", "Fe"],
    vessel: "beaker",
    heat: false,
    targets: ["iron-copper"],
    instructions: [
      "Kimyoviy stakanga CuSO₄ eritmasini quying — eritma ko‘k.",
      "Temir qipiqlarini qo‘shing va reaksiyani boshlang.",
      "Temirni qizg‘ish mis qoplaydi: temir misdan faolroq.",
    ],
  },
  {
    id: "iron-hydroxide",
    title: "Temir(III) gidroksid va uni qizdirish",
    tag: "cho‘kma + parchalanish",
    goal: "Qo‘ng‘ir Fe(OH)₃ cho‘kmasini olish va qizdirib Fe₂O₃ ga aylantirish.",
    equation: "2Fe(OH)₃(s) →(t°) Fe₂O₃(s) + 3H₂O(l)",
    reagents: ["FeCl3", "NaOH"],
    vessel: "tube",
    heat: true,
    targets: ["iron-hydroxide", "iron-oxide"],
    instructions: [
      "Probirkaga FeCl₃ va NaOH eritmalarini qo‘shing.",
      "Reaksiyani boshlang — qo‘ng‘ir cho‘kma tushadi.",
      "Qizdirgichni yoqing va reaksiyani yana boshlang.",
      "Cho‘kma qizg‘ish-jigarrang Fe₂O₃ ga aylanadi.",
    ],
  },
  {
    id: "sulfate-test",
    title: "Sulfat ioniga sifat reaksiyasi",
    tag: "cho‘kma",
    goal: "Bariy xlorid yordamida sulfat ionini aniqlash.",
    equation: "BaCl₂(aq) + H₂SO₄(aq) → BaSO₄(s) + 2HCl(aq)",
    reagents: ["H2SO4", "BaCl2"],
    vessel: "tube",
    heat: false,
    targets: ["barium-sulfate"],
    instructions: [
      "Probirkaga sulfat kislota quying.",
      "BaCl₂ eritmasini tomizing va reaksiyani boshlang.",
      "Kislotada erimaydigan oq cho‘kma — sulfat ioni borligining belgisi.",
    ],
  },
  {
    id: "oxygen",
    title: "Kislorod olish (katalizator)",
    tag: "katalitik parchalanish",
    goal: "MnO₂ katalizatori yordamida vodorod peroksiddan kislorod olish.",
    equation: "2H₂O₂(aq) →(MnO₂) 2H₂O(l) + O₂(g)",
    reagents: ["H2O2", "MnO2"],
    vessel: "flask",
    heat: false,
    targets: ["peroxide-decomposition"],
    instructions: [
      "Konussimon kolbaga vodorod peroksid quying.",
      "Bir oz MnO₂ kukunini shpatel bilan soling va reaksiyani boshlang.",
      "Katalizator reaksiyadan keyin ham idishda qoladi — u sarflanmaydi.",
    ],
  },
  {
    id: "soda-heat",
    title: "Ichimlik sodasini qizdirish",
    tag: "parchalanish",
    goal: "Qizdirilgan NaHCO₃ ishqoriyroq Na₂CO₃ ga aylanishini indikator bilan ko‘rish.",
    equation: "2NaHCO₃(s) →(t°) Na₂CO₃(s) + H₂O(g) + CO₂(g)",
    reagents: ["NaHCO3", "Phph"],
    vessel: "tube",
    heat: true,
    targets: ["bicarbonate-decomposition"],
    instructions: [
      "Probirkaga NaHCO₃ va fenolftalein qo‘shing — rang deyarli o‘zgarmaydi.",
      "Qizdirgichni yoqing, so‘ng reaksiyani boshlang.",
      "Eritma pushti bo‘ladi: Na₂CO₃ kuchliroq ishqoriy muhit beradi.",
    ],
  },
  {
    id: "free",
    title: "Erkin tajriba (118 element + reaktivlar)",
    tag: "erkin rejim",
    goal: "118 ta element va reaktivlarni erkin aralashtirib, reaksiyalar hamda masalalarni o‘rganish.",
    reagents: [],
    heat: false,
    targets: [],
    instructions: [
      "Idish tanlang va 118 ta element yoki reaktivlardan qo‘shing.",
      "Kerak bo‘lsa qizdirishni yoqing va reaksiyani boshlang.",
      "Natija va Masala bo‘limida tenglama hamda bosqichma-bosqich hisoblashni o‘rganing.",
    ],
  },
];

export interface ScenarioStep {
  label: string;
  done: (s: LabState) => boolean;
}

export function scenarioSteps(scenario: Scenario): ScenarioStep[] {
  if (scenario.targets.length === 0) {
    return [
      { label: "Kamida ikkita reaktiv qo‘shing", done: (s) => s.contents.length >= 2 || s.history.length > 0 },
      { label: "Reaksiyani boshlang", done: (s) => s.history.length > 0 },
    ];
  }
  const allDone = (s: LabState) => scenario.targets.every((t) => s.history.includes(t));
  const firstDone = (s: LabState) => s.history.includes(scenario.targets[0]);
  const steps: ScenarioStep[] = [];
  if (scenario.vessel) {
    const vessel = scenario.vessel;
    steps.push({ label: `${vesselInfo[vessel].name}ni tanlang`, done: (s) => s.vessel === vessel || allDone(s) });
  }
  for (const id of scenario.reagents) {
    steps.push({ label: `${substances[id].formula} qo‘shing`, done: (s) => s.contents.includes(id) || firstDone(s) });
  }
  const heatFirst = reactions.find((r) => r.id === scenario.targets[0])?.requiresHeat;
  if (scenario.heat && heatFirst) {
    steps.push({ label: "Qizdirgichni yoqing", done: (s) => s.heated || allDone(s) });
    steps.push({ label: "Reaksiyani boshlang", done: allDone });
  } else if (scenario.heat) {
    steps.push({ label: "Reaksiyani boshlang", done: firstDone });
    steps.push({ label: "Qizdirgichni yoqing", done: (s) => s.heated || allDone(s) });
    steps.push({ label: "Qizdirib, reaksiyani yana boshlang", done: allDone });
  } else {
    steps.push({ label: "Reaksiyani boshlang", done: allDone });
  }
  return steps;
}
