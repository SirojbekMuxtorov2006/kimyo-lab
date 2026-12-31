/**
 * Teaching model of photosynthesis (not measured data): light and CO2 saturate,
 * the scarcer one limits the rate, and temperature has an optimum near 30 °C
 * with enzymes denaturing above ~45 °C. Returns oxygen bubbles per minute.
 */
export function photosynthesisRate(light: number, co2: number, temp: number): number {
  const lightFactor = light / (light + 30);
  const co2Factor = co2 / (co2 + 0.04);
  const tempFactor = temp <= 30 ? Math.max(0, temp) / 30 : Math.max(0, (45 - temp) / 15);
  return Math.round(75 * Math.min(lightFactor, co2Factor) * tempFactor);
}

export const DNA_BASES = ["A", "T", "G", "C"] as const;
export type DnaBase = (typeof DNA_BASES)[number];

export const complement: Record<DnaBase, DnaBase> = { A: "T", T: "A", G: "C", C: "G" };

/** mRNA copied from the DNA template strand. */
export const transcribe = (template: DnaBase[]) =>
  template.map((b) => ({ A: "U", T: "A", G: "C", C: "G" })[b]).join("");

const BASES = "UCAG";
const AMINO = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";

/** Translates an mRNA string codon by codon, stopping at the first stop codon. */
export function translate(mrna: string): string[] {
  const out: string[] = [];
  for (let i = 0; i + 3 <= mrna.length; i += 3) {
    const [a, b, c] = [mrna[i], mrna[i + 1], mrna[i + 2]].map((x) => BASES.indexOf(x));
    const amino = AMINO[a * 16 + b * 4 + c];
    if (!amino || amino === "*") break;
    out.push(amino);
  }
  return out;
}

export type Genotype = "AA" | "Aa" | "aa";

/** Monohybrid cross: the four Punnett squares and genotype shares in percent. */
export function punnett(p1: Genotype, p2: Genotype) {
  const cells = [...p1].flatMap((a) => [...p2].map((b) => [a, b].sort().join("") as Genotype));
  const share = (g: Genotype) => (cells.filter((c) => c === g).length / 4) * 100;
  return { cells, AA: share("AA"), Aa: share("Aa"), aa: share("aa"), dominant: share("AA") + share("Aa") };
}
