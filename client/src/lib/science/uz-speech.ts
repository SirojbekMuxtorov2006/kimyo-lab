/** Turns on-screen Uzbek text into words a speech engine can read. */

const ONES = ["nol", "bir", "ikki", "uch", "to‘rt", "besh", "olti", "yetti", "sakkiz", "to‘qqiz"];
const TENS = ["", "o‘n", "yigirma", "o‘ttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "to‘qson"];
const BIG = ["", "ming", "million", "milliard"];

export function uzNumber(n: number): string {
  if (n === 0) return ONES[0];
  const words: string[] = [];
  for (let group = BIG.length - 1; group >= 0; group--) {
    const part = Math.floor(n / 1000 ** group) % 1000;
    if (!part) continue;
    const [h, t, u] = [Math.floor(part / 100), Math.floor(part / 10) % 10, part % 10];
    if (h) words.push(ONES[h], "yuz");
    if (t) words.push(TENS[t]);
    if (u) words.push(ONES[u]);
    if (BIG[group]) words.push(BIG[group]);
  }
  return words.join(" ");
}

const FRACTION = ["", "o‘ndan", "yuzdan", "mingdan"];
function decimal(whole: string, part: string) {
  const digits = part.slice(0, 3).replace(/0+$/, "");
  if (!digits) return uzNumber(Number(whole));
  return `${uzNumber(Number(whole))} butun ${FRACTION[digits.length]} ${uzNumber(Number(digits))}`;
}

const UNITS: [string, string][] = [
  ["mol/(L·s)", "mol litr sekund"], ["kg·m/s", "kilogramm metr sekund"], ["m/s²", "metr taqsim sekund kvadrat"], ["kg/m³", "kilogramm metr kub"],
  ["kJ/mol", "kilojoul mol"], ["g/mol", "gramm mol"], ["mol/L", "mol litr"], ["mmol/L", "millimol litr"], ["km/s", "kilometr sekund"], ["m/s", "metr sekund"],
  ["L/min", "litr daqiqa"], ["1/min", "marta daqiqada"], ["N·m", "nyuton metr"], ["N/m", "nyuton metr"], ["kWh", "kilovatt soat"], ["cm²", "santimetr kvadrat"],
  ["mm²", "millimetr kvadrat"], ["°C", "gradus"], ["kPa", "kilopaskal"], ["MHz", "megagers"], ["Hz", "gers"], ["kJ", "kilojoul"], ["kcal", "kilokaloriya"],
  ["mmol", "millimol"], ["mol", "mol"], ["kg", "kilogramm"], ["km", "kilometr"], ["cm", "santimetr"], ["mm", "millimetr"], ["µm", "mikrometr"], ["nm", "nanometr"],
  ["pm", "pikometr"], ["mL", "millilitr"], ["mV", "millivolt"], ["ms", "millisekund"], ["min", "daqiqa"], ["Pa", "paskal"], ["µC", "mikrokulon"], ["µF", "mikrofarad"],
  ["eV", "elektronvolt"], ["°", "gradus"], ["%", "foiz"], ["Ω", "om"], ["N", "nyuton"], ["J", "joul"], ["W", "vatt"], ["V", "volt"], ["A", "amper"], ["K", "kelvin"],
  ["T", "tesla"], ["L", "litr"], ["m", "metr"], ["g", "gramm"], ["s", "sekund"], ["×", "marta"],
];

export function uzReadable(text: string): string {
  let out = text;
  for (const [unit, name] of UNITS) {
    const escaped = unit.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    out = out.replace(new RegExp(`(\\d) ?${escaped}(?![\\p{L}\\d/·²³])`, "gu"), `$1 ${name}`);
  }
  return out
    .replace(/(\d)·10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, d: string, minus: string, sup: string) =>
      `${d} ko‘paytirilgan o‘nning ${minus ? "minus " : ""}${uzNumber(Number([...sup].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")))} darajasi`)
    .replace(/[-−](?=\d)/g, "minus ")
    .replace(/(\d+)[.,](\d+)/g, (_, a: string, b: string) => decimal(a, b))
    .replace(/\d+/g, (d) => (d.length > 12 ? d : uzNumber(Number(d))))
    .replace(/[“”«»]/g, "");
}

/** Uzbek Latin spelled for a Turkish voice, the closest widely installed one. */
export const uzForTurkish = (text: string) =>
  uzReadable(text)
    .replace(/[oO][‘'ʻ’]/g, "ö").replace(/[gG][‘'ʻ’]/g, "ğ")
    .replace(/sh/g, "ş").replace(/Sh|SH/g, "Ş").replace(/ch/g, "ç").replace(/Ch|CH/g, "Ç")
    .replace(/j/g, "c").replace(/J/g, "C").replace(/x/g, "h").replace(/X/g, "H").replace(/q/g, "k").replace(/Q/g, "K")
    .replace(/w/g, "v").replace(/[’‘ʼ]/g, "");
