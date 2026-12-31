/** Reaction library generated from ion data: exchange, neutralisation, gas, metal and oxide reactions. */
import { parseFormula, SOLUBILITY_MATRIX } from "./calculator";

export type Tag = "gas" | "precipitate" | "neutral" | "dissolve" | "color" | "heat";

export interface LibraryReaction {
  id: string;
  title: string;
  reactants: string[];
  products: string[];
  coefficients: number[];
  equation: string;
  observation: string;
  tags: Tag[];
}

export const pretty = (formula: string) => formula.replace(/(?<=[A-Za-z)])\d+/g, (n) => [...n].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join(""));

/** Smallest whole coefficients, from the null space of the element matrix. */
export function balance(reactants: string[], products: string[]): number[] | null {
  const counts = [...reactants, ...products].map(parseFormula);
  const elements = [...new Set(counts.flatMap(Object.keys))];
  const rows = elements.map((el) => counts.map((c, i) => (c[el] ?? 0) * (i < reactants.length ? 1 : -1)));
  const n = counts.length;
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < n && r < rows.length; c++) {
    const p = rows.findIndex((row, i) => i >= r && Math.abs(row[c]) > 1e-9);
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p], rows[r]];
    rows[r] = rows[r].map((v) => v / rows[r][c]);
    rows.forEach((row, i) => {
      if (i !== r) rows[i] = row.map((v, k) => v - row[c] * rows[r][k]);
    });
    pivots.push(c);
    r++;
  }
  if (pivots.length !== n - 1) return null;
  const free = [...Array(n).keys()].find((c) => !pivots.includes(c))!;
  const solution = Array<number>(n).fill(0);
  solution[free] = 1;
  pivots.forEach((c, i) => (solution[c] = -rows[i][free]));
  for (let factor = 1; factor <= 200; factor++) {
    const scaled = solution.map((v) => v * factor);
    if (scaled.every((v) => v > 0.5 && Math.abs(v - Math.round(v)) < 1e-6)) return scaled.map(Math.round);
  }
  return null;
}

interface Ion {
  id: string;
  symbol: string;
  charge: number;
  name: string;
}
const ion = (id: string, symbol: string, charge: number, name: string): Ion => ({ id, symbol, charge, name });

const CATIONS = {
  Li: ion("Li", "Li", 1, "litiy"), Na: ion("Na", "Na", 1, "natriy"), K: ion("K", "K", 1, "kaliy"), NH4: ion("NH4", "NH4", 1, "ammoniy"),
  Mg: ion("Mg", "Mg", 2, "magniy"), Ca: ion("Ca", "Ca", 2, "kalsiy"), Ba: ion("Ba", "Ba", 2, "bariy"), Al: ion("Al", "Al", 3, "alyuminiy"),
  Fe2: ion("Fe2", "Fe", 2, "temir(II)"), Fe3: ion("Fe3", "Fe", 3, "temir(III)"), Cu: ion("Cu", "Cu", 2, "mis(II)"),
  Zn: ion("Zn", "Zn", 2, "rux"), Ag: ion("Ag", "Ag", 1, "kumush"), Pb: ion("Pb", "Pb", 2, "qo‘rg‘oshin(II)"),
};
const ANIONS = {
  OH: ion("OH", "OH", 1, "gidroksid"), Cl: ion("Cl", "Cl", 1, "xlorid"), Br: ion("Br", "Br", 1, "bromid"), I: ion("I", "I", 1, "yodid"),
  S: ion("S", "S", 2, "sulfid"), SO3: ion("SO3", "SO3", 2, "sulfit"), SO4: ion("SO4", "SO4", 2, "sulfat"), NO3: ion("NO3", "NO3", 1, "nitrat"),
  PO4: ion("PO4", "PO4", 3, "fosfat"), CO3: ion("CO3", "CO3", 2, "karbonat"), CH3COO: ion("CH3COO", "CH3COO", 1, "asetat"),
};
type CationId = keyof typeof CATIONS;
type AnionId = keyof typeof ANIONS;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const group = (symbol: string, n: number) => (n === 1 ? symbol : /^[A-Z][a-z]?$/.test(symbol) ? `${symbol}${n}` : `(${symbol})${n}`);
export function salt(cation: CationId, anion: AnionId) {
  const c = CATIONS[cation];
  const a = ANIONS[anion];
  const d = gcd(c.charge, a.charge);
  const [nc, na] = [a.charge / d, c.charge / d];
  if (anion === "CH3COO") return nc === 1 && na === 1 ? `CH3COO${c.symbol}` : `(CH3COO)${na}${c.symbol}`;
  return group(c.symbol, nc) + group(a.symbol, na);
}
const saltName = (c: CationId, a: AnionId) => `${CATIONS[c].name} ${ANIONS[a].name}`;

const state = (c: CationId, a: AnionId) => SOLUBILITY_MATRIX[c]?.[a]?.state;
const soluble = (c: CationId, a: AnionId) => state(c, a) === "E";

/** Pairs that do not give a plain exchange: redox, complete hydrolysis or oxide formation. */
function unusual(c: CationId, a: AnionId) {
  if ((c === "Al" || c === "Fe3") && ["CO3", "S", "SO3"].includes(a)) return true;
  if ((c === "Fe3" || c === "Cu") && (a === "I" || a === "SO3")) return true;
  if (c === "Fe3" && a === "S") return true;
  if (c === "Ag" && a === "OH") return true;
  return false;
}

const COLORS: Record<string, string> = {
  AgCl: "oq suzmasimon", AgBr: "och sariq", AgI: "sariq", Ag3PO4: "sariq", Ag2S: "qora", PbI2: "oltin-sariq", PbS: "qora", CuS: "qora", FeS: "qora",
  "Cu(OH)2": "havorang iviqsimon", "Fe(OH)2": "och yashil", "Fe(OH)3": "qo‘ng‘ir", CuCO3: "yashil-havorang", ZnS: "oq",
};
const colorOf = (formula: string) => COLORS[formula] ?? "oq";

export function buildLibrary(): LibraryReaction[] {
  const list: LibraryReaction[] = [];
  const seen = new Set<string>();

  const add = (title: string, reactants: string[], products: string[], observation: string, tags: Tag[], marks: Record<string, "↓" | "↑"> = {}) => {
    const key = [...reactants].sort().join("+") + ">" + [...products].sort().join("+");
    if (seen.has(key)) return;
    const coefficients = balance(reactants, products);
    if (!coefficients) return;
    seen.add(key);
    const term = (f: string, i: number) => `${coefficients[i] > 1 ? coefficients[i] : ""}${pretty(f)}${marks[f] ?? ""}`;
    list.push({
      id: `r${list.length + 1}`,
      title,
      reactants,
      products,
      coefficients,
      equation: `${reactants.map(term).join(" + ")} → ${products.map((f, i) => term(f, i + reactants.length)).join(" + ")}`,
      observation,
      tags,
    });
  };

  // Neutralisation
  const acids: [AnionId, string][] = [["Cl", "HCl"], ["Br", "HBr"], ["NO3", "HNO3"], ["SO4", "H2SO4"], ["PO4", "H3PO4"], ["CH3COO", "CH3COOH"], ["I", "HI"]];
  const bases: CationId[] = ["Na", "K", "Li", "Ca", "Ba"];
  for (const [anion, acid] of acids) {
    for (const cation of bases) {
      const product = salt(cation, anion);
      const solid = state(cation, anion) === "Ch";
      add(`Neytrallanish: ${saltName(cation, anion)}`, [acid, salt(cation, "OH")], [product, "H2O"],
        solid ? `Issiqlik ajraladi va ${colorOf(product)} cho‘kma tushadi.` : "Issiqlik ajraladi. Indikator qo‘shilsa, rang o‘zgarishi orqali nuqtani ko‘rasiz.",
        solid ? ["neutral", "precipitate"] : ["neutral"], solid ? { [product]: "↓" } : {});
    }
  }

  // Carbonates and sulfites with acids
  const strong: [AnionId, string][] = [["Cl", "HCl"], ["NO3", "HNO3"], ["CH3COO", "CH3COOH"], ["SO4", "H2SO4"], ["Br", "HBr"]];
  for (const cation of ["Na", "K", "Li", "NH4", "Mg", "Ca", "Ba", "Zn"] as CationId[]) {
    for (const [anion, acid] of strong) {
      if (!soluble(cation, anion)) continue;
      add(`Karbonatdan gaz: ${saltName(cation, "CO3")}`, [salt(cation, "CO3"), acid], [salt(cation, anion), "H2O", "CO2"],
        "Ko‘pirish: rangsiz karbonat angidrid ajraladi.", soluble(cation, "CO3") ? ["gas"] : ["gas", "dissolve"], { CO2: "↑" });
    }
  }
  for (const cation of ["Na", "K"] as CationId[]) {
    for (const [anion, acid] of strong) {
      const hydrocarbonate = `${cation}HCO3`;
      add(`Gidrokarbonatdan gaz: ${CATIONS[cation].name}`, [hydrocarbonate, acid], [salt(cation, anion), "H2O", "CO2"], "Shiddatli ko‘pirish: CO₂ ajraladi.", ["gas"], { CO2: "↑" });
      if (anion !== "CH3COO") add(`Sulfitdan gaz: ${CATIONS[cation].name}`, [salt(cation, "SO3"), acid], [salt(cation, anion), "H2O", "SO2"], "O‘tkir hidli SO₂ gazi ajraladi.", ["gas"], { SO2: "↑" });
    }
  }

  // Ammonium salts with alkali on heating
  for (const anion of ["Cl", "NO3", "SO4", "Br", "I"] as AnionId[]) {
    for (const base of ["Na", "K", "Ca", "Li"] as CationId[]) {
      if (!soluble(base, anion)) continue;
      add(`Ammiak olish: ${saltName("NH4", anion)}`, [salt("NH4", anion), salt(base, "OH")], [salt(base, anion), "NH3", "H2O"],
        "Qizdirilganda o‘tkir ammiak hidi chiqadi, ho‘l lakmus ko‘karadi.", ["gas", "heat"], { NH3: "↑" });
    }
  }

  // Active metals with acids
  for (const metal of ["Mg", "Al", "Zn", "Fe2"] as CationId[]) {
    for (const [anion, acid] of [["Cl", "HCl"], ["SO4", "H2SO4"], ["Br", "HBr"], ["CH3COO", "CH3COOH"]] as [AnionId, string][]) {
      const symbol = CATIONS[metal].symbol;
      add(`Metall va kislota: ${CATIONS[metal].name}`, [symbol, acid], [salt(metal, anion), "H2"],
        "Metall sirtida vodorod pufakchalari chiqadi va metall asta eriydi.", ["gas", "dissolve"], { H2: "↑" });
    }
  }

  // Metal displacement, most active first
  const series: CationId[] = ["Mg", "Al", "Zn", "Fe2", "Pb", "Cu", "Ag"];
  series.forEach((metal, i) => {
    for (const weaker of series.slice(i + 1)) {
      for (const anion of ["NO3", "SO4", "Cl"] as AnionId[]) {
        if (!soluble(weaker, anion) || !soluble(metal, anion)) continue;
        if (metal === "Al" && anion === "NO3") continue;
        const tags: Tag[] = weaker === "Cu" || metal === "Cu" ? ["color"] : [];
        add(`O‘rin olish: ${CATIONS[metal].name} → ${CATIONS[weaker].name}`, [CATIONS[metal].symbol, salt(weaker, anion)], [salt(metal, anion), CATIONS[weaker].symbol],
          weaker === "Cu" ? "Metall ustida qizg‘ish mis o‘tiradi, ko‘k rang ochadi." : metal === "Cu" ? "Misda kumush kristallari o‘sadi, eritma ko‘karadi." : "Faolroq metall ustida ikkinchi metall qatlami paydo bo‘ladi.", tags);
      }
    }
  });

  // Basic and amphoteric oxides with acids
  const oxides: [CationId, string, string][] = [["Cu", "CuO", "qora"], ["Mg", "MgO", "oq"], ["Zn", "ZnO", "oq"], ["Ca", "CaO", "oq"], ["Fe3", "Fe2O3", "qo‘ng‘ir"], ["Al", "Al2O3", "oq"], ["Ba", "BaO", "oq"], ["Fe2", "FeO", "qora"]];
  for (const [metal, oxide, color] of oxides) {
    for (const [anion, acid] of [["Cl", "HCl"], ["SO4", "H2SO4"], ["NO3", "HNO3"]] as [AnionId, string][]) {
      if (!soluble(metal, anion) || (metal === "Fe2" && anion === "NO3")) continue;
      add(`Oksidni eritish: ${CATIONS[metal].name} oksidi`, [oxide, acid], [salt(metal, anion), "H2O"],
        `${color[0].toUpperCase()}${color.slice(1)} kukun eriydi${metal === "Cu" ? ", eritma ko‘k-yashil bo‘ladi" : ""}.`,
        metal === "Cu" || metal === "Fe3" ? ["dissolve", "color", "heat"] : ["dissolve"]);
    }
  }

  // Precipitation by exchange between two soluble compounds
  const cations = Object.keys(CATIONS) as CationId[];
  const anions = Object.keys(ANIONS) as AnionId[];
  const sources: AnionId[] = ["NO3", "Cl", "SO4"];
  const reagents: CationId[] = ["Na", "K"];
  for (const anion of anions) {
    for (const cation of cations) {
      if (state(cation, anion) !== "Ch" || unusual(cation, anion) || anion === "NO3") continue;
      let added = 0;
      for (const from of sources) {
        for (const partner of reagents) {
          if (added >= 4 || from === anion || !soluble(cation, from) || !soluble(partner, anion) || !soluble(partner, from)) continue;
          const solid = salt(cation, anion);
          const before = list.length;
          add(`Cho‘kma: ${saltName(cation, anion)}`, [salt(cation, from), salt(partner, anion)], [solid, salt(partner, from)],
            `${colorOf(solid)[0].toUpperCase()}${colorOf(solid).slice(1)} cho‘kma tushadi.`,
            COLORS[solid] ? ["precipitate", "color"] : ["precipitate"], { [solid]: "↓" });
          added += list.length - before;
        }
      }
    }
  }

  return list;
}

export const library = buildLibrary();
