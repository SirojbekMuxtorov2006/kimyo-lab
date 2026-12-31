/** Data and rules for the reaction constructor: A + B under chosen conditions, or cation + anion. */
import { reactions, runReactions, substances } from "./chemistry";
import { ANIONS, CATIONS, SOLUBILITY_MATRIX } from "./calculator";

export const GROUPS = ["Gazlar", "Metallar", "Nometall va oksidlar", "Eritmalar va tuzlar"] as const;
export type Group = (typeof GROUPS)[number];

export interface Item {
  id: string;
  formula: string;
  name: string;
  group: Group;
}

const item = (id: string, formula: string, name: string, group: Group): Item => ({ id, formula, name, group });
const lab = (id: string): Item => item(id, substances[id].formula, substances[id].name, "Eritmalar va tuzlar");

export const ITEMS: Item[] = [
  item("H2", "H₂", "Vodorod", "Gazlar"),
  item("O2", "O₂", "Kislorod", "Gazlar"),
  item("Cl2", "Cl₂", "Xlor", "Gazlar"),
  item("N2", "N₂", "Azot", "Gazlar"),
  item("CH4", "CH₄", "Metan", "Gazlar"),
  item("CO2", "CO₂", "Karbonat angidrid", "Gazlar"),
  ...["Na", "K", "Ca", "Mg", "Al", "Zn", "Fe", "Cu"].map((id, i) =>
    item(id, id, ["Natriy", "Kaliy", "Kalsiy", "Magniy", "Alyuminiy", "Rux", "Temir", "Mis"][i], "Metallar")
  ),
  item("C", "C", "Uglerod", "Nometall va oksidlar"),
  item("S", "S", "Oltingugurt", "Nometall va oksidlar"),
  item("H2O", "H₂O", "Suv", "Nometall va oksidlar"),
  item("CaO", "CaO", "Kalsiy oksid", "Nometall va oksidlar"),
  ...["HCl", "H2SO4", "NaOH", "NaCl", "AgNO3", "CuSO4", "BaCl2", "Na2CO3", "CaCO3", "KI", "PbNO32", "FeCl3"].map(lab),
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

/** What must be supplied to start the reaction. */
export type Needs = "none" | "heat" | "light";

export interface Product {
  formula: string;
  coef: number;
  /** Set for ionic compounds: drawn as a lattice of these two ions. */
  ions?: [string, string];
}

export interface Synthesis {
  id: string;
  a: string;
  aCoef: number;
  b: string;
  bCoef: number;
  needs: Needs;
  products: Product[];
  equation: string;
  observation: string;
  note?: string;
}

const p = (formula: string, coef = 1, ions?: [string, string]): Product => ({ formula, coef, ions });
const s = (a: string, aCoef: number, b: string, bCoef: number, needs: Needs, equation: string, products: Product[], observation: string, note?: string): Synthesis => ({
  id: `${a}-${b}`, a, aCoef, b, bCoef, needs, equation, products, observation, note,
});

export const SYNTHESES: Synthesis[] = [
  s("H2", 2, "O2", 1, "heat", "2H₂ + O₂ → 2H₂O", [p("H₂O", 2)], "Aralashma portlash bilan yonadi va suv bug‘i hosil bo‘ladi.", "Xavfli reaksiya: faqat virtual modelda kuzating."),
  s("H2", 1, "Cl2", 1, "light", "H₂ + Cl₂ → 2HCl", [p("HCl", 2)], "Yorug‘likda aralashma portlaydi, xlorning sarg‘ish-yashil rangi yo‘qoladi.", "Qizdirilganda ham boradi."),
  s("N2", 1, "H2", 3, "heat", "N₂ + 3H₂ ⇌ 2NH₃", [p("NH₃", 2)], "O‘tkir hidli ammiak hosil bo‘ladi.", "Sanoatda 450 °C, yuqori bosim va temir katalizatori kerak."),
  s("CH4", 1, "O2", 2, "heat", "CH₄ + 2O₂ → CO₂ + 2H₂O", [p("CO₂"), p("H₂O", 2)], "Metan ko‘kish alanga bilan yonadi."),
  s("CH4", 1, "Cl2", 1, "light", "CH₄ + Cl₂ → CH₃Cl + HCl", [p("CH₃Cl"), p("HCl")], "Xlorning rangi asta yo‘qoladi.", "Radikal almashinish; boshqa xlorli mahsulotlar ham hosil bo‘lishi mumkin."),
  s("H2", 1, "S", 1, "heat", "H₂ + S → H₂S", [p("H₂S")], "Palag‘da tuxum hidli gaz hosil bo‘ladi."),
  s("C", 1, "O2", 1, "heat", "C + O₂ → CO₂", [p("CO₂")], "Ko‘mir cho‘g‘lanib yonadi."),
  s("S", 1, "O2", 1, "heat", "S + O₂ → SO₂", [p("SO₂")], "Oltingugurt ko‘k alanga bilan yonadi."),
  s("Na", 2, "Cl2", 1, "heat", "2Na + Cl₂ → 2NaCl", [p("NaCl", 2, ["Na⁺", "Cl⁻"])], "Natriy yorqin sariq alanga bilan yonib, oq tuz hosil qiladi."),
  s("Na", 2, "O2", 1, "heat", "2Na + O₂ → Na₂O₂", [p("Na₂O₂", 1, ["Na⁺", "O₂²⁻"])], "Sariq alanga, och sariq natriy peroksid."),
  s("K", 1, "O2", 1, "heat", "K + O₂ → KO₂", [p("KO₂", 1, ["K⁺", "O₂⁻"])], "Binafsha alanga, sariq-to‘q sariq modda."),
  s("K", 2, "Cl2", 1, "none", "2K + Cl₂ → 2KCl", [p("KCl", 2, ["K⁺", "Cl⁻"])], "Kaliy xlorda o‘z-o‘zidan alangalanadi."),
  s("Ca", 2, "O2", 1, "heat", "2Ca + O₂ → 2CaO", [p("CaO", 2, ["Ca²⁺", "O²⁻"])], "Qizg‘ish alanga, oq kukun."),
  s("Mg", 2, "O2", 1, "heat", "2Mg + O₂ → 2MgO", [p("MgO", 2, ["Mg²⁺", "O²⁻"])], "Ko‘zni qamashtiruvchi oq alanga, oq kukun."),
  s("Al", 4, "O2", 3, "heat", "4Al + 3O₂ → 2Al₂O₃", [p("Al₂O₃", 2, ["Al³⁺", "O²⁻"])], "Alyuminiy kukuni yorqin uchqunlar bilan yonadi."),
  s("Zn", 2, "O2", 1, "heat", "2Zn + O₂ → 2ZnO", [p("ZnO", 2, ["Zn²⁺", "O²⁻"])], "Oq rux oksidi; qizdirilganda sarg‘ayadi."),
  s("Fe", 3, "O2", 2, "heat", "3Fe + 2O₂ → Fe₃O₄", [p("Fe₃O₄", 1, ["Fe²⁺/³⁺", "O²⁻"])], "Temir sim uchqun sochib yonadi, qora modda hosil bo‘ladi."),
  s("Cu", 2, "O2", 1, "heat", "2Cu + O₂ → 2CuO", [p("CuO", 2, ["Cu²⁺", "O²⁻"])], "Qizg‘ish mis qorayadi."),
  s("Mg", 1, "Cl2", 1, "heat", "Mg + Cl₂ → MgCl₂", [p("MgCl₂", 1, ["Mg²⁺", "Cl⁻"])], "Magniy yonib, oq tuz hosil qiladi."),
  s("Al", 2, "Cl2", 3, "heat", "2Al + 3Cl₂ → 2AlCl₃", [p("AlCl₃", 2, ["Al³⁺", "Cl⁻"])], "Alyuminiy xlorda shiddatli yonadi."),
  s("Zn", 1, "Cl2", 1, "heat", "Zn + Cl₂ → ZnCl₂", [p("ZnCl₂", 1, ["Zn²⁺", "Cl⁻"])], "Oq rux xlorid hosil bo‘ladi."),
  s("Fe", 2, "Cl2", 3, "heat", "2Fe + 3Cl₂ → 2FeCl₃", [p("FeCl₃", 2, ["Fe³⁺", "Cl⁻"])], "Qo‘ng‘ir tutun — temir(III) xlorid."),
  s("Cu", 1, "Cl2", 1, "heat", "Cu + Cl₂ → CuCl₂", [p("CuCl₂", 1, ["Cu²⁺", "Cl⁻"])], "Qo‘ng‘ir-sariq tutun hosil bo‘ladi."),
  s("Mg", 3, "N2", 1, "heat", "3Mg + N₂ → Mg₃N₂", [p("Mg₃N₂", 1, ["Mg²⁺", "N³⁻"])], "Sarg‘ish magniy nitrid."),
  s("Fe", 1, "S", 1, "heat", "Fe + S → FeS", [p("FeS", 1, ["Fe²⁺", "S²⁻"])], "Aralashma cho‘g‘lanib, qora modda hosil qiladi."),
  s("Zn", 1, "S", 1, "heat", "Zn + S → ZnS", [p("ZnS", 1, ["Zn²⁺", "S²⁻"])], "Chaqnash bilan oq modda hosil bo‘ladi."),
  s("Cu", 2, "S", 1, "heat", "2Cu + S → Cu₂S", [p("Cu₂S", 1, ["Cu⁺", "S²⁻"])], "Qora mis(I) sulfid."),
  s("Na", 2, "H2O", 2, "none", "2Na + 2H₂O → 2NaOH + H₂↑", [p("NaOH", 2, ["Na⁺", "OH⁻"]), p("H₂")], "Natriy suv yuzida yugurib eriydi, gaz ajraladi."),
  s("K", 2, "H2O", 2, "none", "2K + 2H₂O → 2KOH + H₂↑", [p("KOH", 2, ["K⁺", "OH⁻"]), p("H₂")], "Kaliy binafsha alanga bilan reaksiyaga kirishadi."),
  s("Ca", 1, "H2O", 2, "none", "Ca + 2H₂O → Ca(OH)₂ + H₂↑", [p("Ca(OH)₂", 1, ["Ca²⁺", "OH⁻"]), p("H₂")], "Pufakchalar chiqadi, eritma loyqalanadi."),
  s("CaO", 1, "H2O", 1, "none", "CaO + H₂O → Ca(OH)₂", [p("Ca(OH)₂", 1, ["Ca²⁺", "OH⁻"])], "Kuchli issiqlik ajraladi."),
  s("CaO", 1, "CO2", 1, "none", "CaO + CO₂ → CaCO₃", [p("CaCO₃", 1, ["Ca²⁺", "CO₃²⁻"])], "Oq kalsiy karbonat hosil bo‘ladi."),
  s("CO2", 1, "H2O", 1, "none", "CO₂ + H₂O ⇌ H₂CO₃", [p("H₂CO₃")], "Eritma kuchsiz kislotali bo‘ladi."),
];

const samePair = (x: string, y: string, a: string, b: string) => (x === a && y === b) || (x === b && y === a);

/** The reaction of two substances, ignoring conditions; lab solution reactions fill in the rest. */
export function findReaction(x: string, y: string): Synthesis | null {
  const known = SYNTHESES.find((r) => samePair(x, y, r.a, r.b));
  if (known) return known;
  if (!substances[x] || !substances[y] || x === y) return null;
  // Element ids in the lab engine mean atoms, not the diatomic gases listed here.
  if ([x, y].some((id) => itemById(id)?.group !== "Eritmalar va tuzlar" && !["Na", "K", "Ca", "Mg", "Al", "Zn", "Fe", "Cu"].includes(id))) return null;
  const found = reactions.find((r) => r.reactants.length === 2 && samePair(x, y, r.reactants[0], r.reactants[1])) ?? runReactions([x, y], false).performed[0];
  if (!found) return null;
  return {
    id: found.id, a: x, aCoef: 1, b: y, bCoef: 1, needs: found.requiresHeat ? "heat" : "none",
    equation: found.equation, observation: found.observation, note: found.explanation,
    products: found.products.map((id) => ({ formula: substances[id].formula, coef: 0 })),
  };
}

export const partnersOf = (id: string) => ITEMS.filter((i) => i.id !== id && findReaction(id, i.id)).map((i) => i.id);

/** Moles formed and left over, limited by whichever reactant runs out first. */
export function yields(r: Synthesis, x: string, molX: number, molY: number) {
  const [molA, molB] = x === r.a ? [molX, molY] : [molY, molX];
  const extent = Math.max(0, Math.min(molA / r.aCoef, molB / r.bCoef));
  return {
    products: r.products.map((product) => ({ formula: product.formula, mol: extent * product.coef })),
    excess: [
      { id: r.a, mol: molA - extent * r.aCoef },
      { id: r.b, mol: molB - extent * r.bCoef },
    ].filter((left) => left.mol > 1e-9),
  };
}

const CHARGE: Record<string, number> = {
  H: 1, NH4: 1, Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Ba: 2, Al: 3, Fe2: 2, Fe3: 3, Cu: 2, Zn: 2, Ag: 1, Pb: 2,
  OH: 1, Cl: 1, Br: 1, I: 1, S: 2, SO3: 2, SO4: 2, NO3: 1, PO4: 3, CO3: 2, SiO3: 2, CH3COO: 1,
};
const sub = (n: number) => (n > 1 ? "₀₁₂₃₄₅₆₇₈₉"[n] : "");
const bare = (label: string) => label.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/, "");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** The neutral compound of a cation and an anion, with its solubility. */
export function combineIons(cationId: string, anionId: string) {
  const cation = CATIONS.find((c) => c.id === cationId)!;
  const anion = ANIONS.find((a) => a.id === anionId)!;
  const divisor = gcd(CHARGE[cationId], CHARGE[anionId]);
  const nCation = CHARGE[anionId] / divisor;
  const nAnion = CHARGE[cationId] / divisor;
  const part = (symbol: string, n: number) => (n > 1 && /[A-Z].*[A-Z0-9₀-₉]/.test(symbol) ? `(${symbol})${sub(n)}` : `${symbol}${sub(n)}`);
  const c = bare(cation.label);
  const a = bare(anion.label);
  const formula =
    cationId === "H" && anionId === "OH" ? "H₂O"
    : cationId === "H" && anionId === "CH3COO" ? "CH₃COOH"
    : part(c, nCation) + part(a, nAnion);
  const entry = SOLUBILITY_MATRIX[cationId]?.[anionId];
  const equation = `${nCation > 1 ? nCation : ""}${cation.label} + ${nAnion > 1 ? nAnion : ""}${anion.label} → ${formula}${entry?.state === "Ch" ? "↓" : ""}`;
  return { cation, anion, nCation, nAnion, formula, equation, state: entry?.state ?? "-", note: entry?.note };
}
