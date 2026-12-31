import { elements, formatMass, type ChemicalElement, type ElementCategory } from "../../data/elements";
import type { SubstanceState } from "./chemistry";

export const ELEMENT_CATEGORY_UZ: Record<ElementCategory, string> = {
  alkali: "Ishqoriy metall",
  alkaline: "Ishqoriy-yer metalli",
  transition: "O‘tish metalli",
  postTransition: "Post-o‘tish metalli",
  metalloid: "Metalloid (yarimmetall)",
  nonmetal: "Metallmas",
  halogen: "Galogen",
  noble: "Inert (nodir) gaz",
  lanthanide: "Lantanoid",
  actinide: "Aktinoid",
};

export const ELEMENT_STATE_UZ: Record<ChemicalElement["state"], string> = {
  solid: "Qattiq (25 °C)",
  liquid: "Suyuq (25 °C)",
  gas: "Gaz (25 °C)",
  unknown: "Sun’iy / qisqa yashovchi",
};

export const ELEMENT_BY_SYMBOL: Record<string, ChemicalElement> = Object.fromEntries(
  elements.map((el) => [el.symbol, el])
);

/** Metals standing after Hydrogen in Beketov's activity series (do not displace H₂ from dilute HCl/H₂SO₄). */
export const INACTIVE_METALS = new Set([
  "Cu", "Ag", "Hg", "Pd", "Pt", "Au", "Rh", "Ir", "Ru", "Os", "Re", "Bi", "Sb",
]);

const SPECIAL_COLORS: Record<string, string> = {
  H: "#bae6fd",
  He: "#fed7aa",
  Li: "#cbd5e1",
  Be: "#94a3b8",
  B: "#44403c",
  C: "#1e293b",
  N: "#dbeafe",
  O: "#93c5fd",
  F: "#fef08a",
  Ne: "#fecaca",
  Na: "#e2e8f0",
  Mg: "#cbd5e1",
  Al: "#cbd5e1",
  Si: "#475569",
  P: "#dc2626",
  S: "#facc15",
  Cl: "#d9f99d",
  Ar: "#e9d5ff",
  K: "#e2e8f0",
  Ca: "#e2e8f0",
  Cr: "#94a3b8",
  Mn: "#78716c",
  Fe: "#57534e",
  Co: "#64748b",
  Ni: "#94a3b8",
  Cu: "#c2410c",
  Zn: "#94a3b8",
  Br: "#991b1b",
  Ag: "#f1f5f9",
  Sn: "#cbd5e1",
  I: "#581c87",
  Ba: "#cbd5e1",
  W: "#64748b",
  Pt: "#e2e8f0",
  Au: "#eab308",
  Hg: "#94a3b8",
  Pb: "#64748b",
  Bi: "#d8b4fe",
  U: "#65a30d",
};

export function getElementColor(el: ChemicalElement): string | undefined {
  if (SPECIAL_COLORS[el.symbol]) return SPECIAL_COLORS[el.symbol];
  switch (el.category) {
    case "alkali":
      return "#e2e8f0";
    case "alkaline":
      return "#cbd5e1";
    case "transition":
    case "postTransition":
      return "#94a3b8";
    case "metalloid":
      return "#64748b";
    case "lanthanide":
      return "#a8a29e";
    case "actinide":
      return "#84cc16";
    case "halogen":
      return "#c084fc";
    case "noble":
      return undefined;
    default:
      return "#94a3b8";
  }
}

export function getElementLabState(el: ChemicalElement): SubstanceState {
  if (el.state === "gas") return "g";
  if (el.state === "liquid") return "l";
  return "s";
}

export interface ElementValenceProfile {
  oxidationStates: string;
  typicalValence: number;
  sampleCompound: {
    formula: string;
    displayFormula: string;
    nameUz: string;
  };
}

const CUSTOM_COMPOUNDS: Record<string, ElementValenceProfile> = {
  H: { oxidationStates: "-1, +1", typicalValence: 1, sampleCompound: { formula: "H2O", displayFormula: "H₂O", nameUz: "Suv" } },
  He: { oxidationStates: "0", typicalValence: 0, sampleCompound: { formula: "He", displayFormula: "He", nameUz: "Geliy (inert gaz)" } },
  Ne: { oxidationStates: "0", typicalValence: 0, sampleCompound: { formula: "Ne", displayFormula: "Ne", nameUz: "Neon (inert gaz)" } },
  Ar: { oxidationStates: "0", typicalValence: 0, sampleCompound: { formula: "Ar", displayFormula: "Ar", nameUz: "Argon (inert gaz)" } },
  Kr: { oxidationStates: "0, +2", typicalValence: 2, sampleCompound: { formula: "KrF2", displayFormula: "KrF₂", nameUz: "Kripton(II) ftorid" } },
  Xe: { oxidationStates: "0, +2, +4, +6", typicalValence: 4, sampleCompound: { formula: "XeF4", displayFormula: "XeF₄", nameUz: "Ksenon(IV) ftorid" } },
  Rn: { oxidationStates: "0, +2", typicalValence: 2, sampleCompound: { formula: "RnF2", displayFormula: "RnF₂", nameUz: "Radon(II) ftorid" } },
  Og: { oxidationStates: "0, +2, +4", typicalValence: 0, sampleCompound: { formula: "Og", displayFormula: "Og", nameUz: "Oganesson (o‘ta og‘ir atom)" } },
  C: { oxidationStates: "-4, +2, +4", typicalValence: 4, sampleCompound: { formula: "CO2", displayFormula: "CO₂", nameUz: "Karbonat angidrid" } },
  N: { oxidationStates: "-3 … +5", typicalValence: 3, sampleCompound: { formula: "NH3", displayFormula: "NH₃", nameUz: "Ammiak" } },
  O: { oxidationStates: "-2, -1", typicalValence: 2, sampleCompound: { formula: "Al2O3", displayFormula: "Al₂O₃", nameUz: "Alyuminiy oksid" } },
  F: { oxidationStates: "-1", typicalValence: 1, sampleCompound: { formula: "CaF2", displayFormula: "CaF₂", nameUz: "Kalsiy ftorid (flyuorit)" } },
  P: { oxidationStates: "-3, +3, +5", typicalValence: 5, sampleCompound: { formula: "P2O5", displayFormula: "P₂O₅", nameUz: "Fosfor(V) oksid" } },
  S: { oxidationStates: "-2, +4, +6", typicalValence: 6, sampleCompound: { formula: "H2SO4", displayFormula: "H₂SO₄", nameUz: "Sulfat kislota" } },
  Cl: { oxidationStates: "-1, +1, +3, +5, +7", typicalValence: 1, sampleCompound: { formula: "NaCl", displayFormula: "NaCl", nameUz: "Natriy xlorid" } },
  Br: { oxidationStates: "-1, +1, +5", typicalValence: 1, sampleCompound: { formula: "KBr", displayFormula: "KBr", nameUz: "Kaliy bromid" } },
  I: { oxidationStates: "-1, +1, +5, +7", typicalValence: 1, sampleCompound: { formula: "KI", displayFormula: "KI", nameUz: "Kaliy yodid" } },
  Fe: { oxidationStates: "+2, +3", typicalValence: 3, sampleCompound: { formula: "Fe2O3", displayFormula: "Fe₂O₃", nameUz: "Temir(III) oksid" } },
  Cu: { oxidationStates: "+1, +2", typicalValence: 2, sampleCompound: { formula: "CuSO4", displayFormula: "CuSO₄", nameUz: "Mis(II) sulfat" } },
  Ag: { oxidationStates: "+1", typicalValence: 1, sampleCompound: { formula: "AgNO3", displayFormula: "AgNO₃", nameUz: "Kumush nitrat" } },
  Au: { oxidationStates: "+1, +3", typicalValence: 3, sampleCompound: { formula: "AuCl3", displayFormula: "AuCl₃", nameUz: "Oltin(III) xlorid" } },
  Cr: { oxidationStates: "+2, +3, +6", typicalValence: 3, sampleCompound: { formula: "Cr2O3", displayFormula: "Cr₂O₃", nameUz: "Xrom(III) oksid" } },
  Mn: { oxidationStates: "+2, +4, +7", typicalValence: 4, sampleCompound: { formula: "MnO2", displayFormula: "MnO₂", nameUz: "Marganes(IV) oksid" } },
  U: { oxidationStates: "+4, +6", typicalValence: 6, sampleCompound: { formula: "UO3", displayFormula: "UO₃", nameUz: "Uran(VI) oksid" } },
};

function toSubscript(formula: string): string {
  const map: Record<string, string> = {
    "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
    "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  };
  return formula.replace(/\d/g, (d) => map[d] ?? d);
}

function buildOxide(symbol: string, nameUz: string, valence: number) {
  let formula = `${symbol}O`;
  if (valence === 1) formula = `${symbol}2O`;
  else if (valence === 2) formula = `${symbol}O`;
  else if (valence === 3) formula = `${symbol}2O3`;
  else if (valence === 4) formula = `${symbol}O2`;
  else if (valence === 5) formula = `${symbol}2O5`;
  else if (valence === 6) formula = `${symbol}O3`;
  return {
    formula,
    displayFormula: toSubscript(formula),
    nameUz: `${nameUz} oksid`,
  };
}

export function getElementValenceInfo(el: ChemicalElement): ElementValenceProfile {
  if (CUSTOM_COMPOUNDS[el.symbol]) return CUSTOM_COMPOUNDS[el.symbol];

  if (el.category === "alkali") {
    return {
      oxidationStates: "+1",
      typicalValence: 1,
      sampleCompound: {
        formula: `${el.symbol}Cl`,
        displayFormula: `${el.symbol}Cl`,
        nameUz: `${el.name.uz} xlorid`,
      },
    };
  }
  if (el.category === "alkaline") {
    return {
      oxidationStates: "+2",
      typicalValence: 2,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 2),
    };
  }
  if (el.category === "lanthanide") {
    return {
      oxidationStates: "+3",
      typicalValence: 3,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 3),
    };
  }
  if (el.category === "actinide") {
    const v = el.atomicNumber <= 94 ? 4 : 3;
    return {
      oxidationStates: v === 4 ? "+3, +4" : "+3",
      typicalValence: v,
      sampleCompound: buildOxide(el.symbol, el.name.uz, v),
    };
  }
  if (el.category === "halogen") {
    return {
      oxidationStates: "-1, +1, +3, +5",
      typicalValence: 1,
      sampleCompound: {
        formula: `Na${el.symbol}`,
        displayFormula: `Na${el.symbol}`,
        nameUz: `Natriy ${el.name.uz.toLowerCase()}id`,
      },
    };
  }
  if (el.group === 13) {
    return {
      oxidationStates: "+3",
      typicalValence: 3,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 3),
    };
  }
  if (el.group === 14) {
    return {
      oxidationStates: "+2, +4",
      typicalValence: 4,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 4),
    };
  }
  if (el.group === 15) {
    return {
      oxidationStates: "-3, +3, +5",
      typicalValence: 3,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 3),
    };
  }
  if (el.group === 16) {
    return {
      oxidationStates: "-2, +4, +6",
      typicalValence: 4,
      sampleCompound: buildOxide(el.symbol, el.name.uz, 4),
    };
  }
  // Transition / superheavy d-block elements
  const v = el.group === 3 ? 3 : el.group === 4 ? 4 : el.group === 5 ? 5 : el.group === 6 ? 6 : 2;
  const clampedV = v > 4 ? 3 : v;
  return {
    oxidationStates: clampedV === 2 ? "+2, +3" : `+${clampedV}`,
    typicalValence: clampedV,
    sampleCompound: buildOxide(el.symbol, el.name.uz, clampedV),
  };
}

export function getElementLabNote(el: ChemicalElement): string {
  if (el.atomicNumber >= 104) {
    return `${el.name.uz} (Z=${el.atomicNumber}, Ar=${formatMass(el)}) — tezlatkichda sintez qilingan o‘ta og‘ir radioaktiv element. Virtual laboratoriyada yadro tarkibi va davriy qonuniyatlarini xavfsiz o‘rganish mumkin.`;
  }
  if (el.category === "noble") {
    return `${el.name.uz} — 18-guruh inert gazi (${el.electronConfiguration}). Tashqi pog‘onasi to‘lganligi sababli oddiy laboratoriya reaktivlari bilan reaksiyaga kirishmaydi.`;
  }
  if (el.category === "alkali") {
    return `${el.name.uz} — juda faol ishqoriy metall (tashqi pog‘onada 1 ta elektron). Suv (H₂O) va kislotalar (HCl, H₂SO₄) bilan shiddatli reaksiyaga kirishib H₂ ajratadi.`;
  }
  if (el.category === "alkaline") {
    return el.symbol === "Be" || el.symbol === "Mg"
      ? `${el.name.uz} — 2-guruh metalli; kislotalar bilan tez vodorod (H₂) ajratadi, qizdirilganda kislorodda yorqin yonadi.`
      : `${el.name.uz} — faol ishqoriy-yer metalli; suv bilan ishqor va H₂ hosil qiladi, kislotalarda shiddatli eriydi.`;
  }
  if (el.category === "halogen") {
    return `${el.name.uz} — 17-guruh kuchli oksidlovchi metallmasi. Metallar va vodorod bilan galogenidlar hosil qiladi, o‘zidan kuchsiz galogenlarni tuzlaridan siqib chiqaradi.`;
  }
  if (el.category === "lanthanide") {
    return `${el.name.uz} — f-blok lantanoid metalli (+3 oksidlanish darajasi xos). Suyultirilgan HCl va H₂SO₄ bilan vodorod (H₂) ajratib reaksiyaga kirishadi.`;
  }
  if (el.category === "actinide") {
    return `${el.name.uz} — radioaktiv f-blok aktinoidi (${formatMass(el)}). Virtual rejimda kislota va kislorod bilan birikmalarini xavfsiz modellash mumkin.`;
  }
  if (INACTIVE_METALS.has(el.symbol)) {
    return `${el.name.uz} — Beketov faollik qatorida vodoroddan keyin joylashgan kam faol (nodir) metall; suyultirilgan HCl va H₂SO₄ dan vodorodni siqib chiqarmaydi.`;
  }
  if (el.category === "metalloid") {
    return `${el.name.uz} — metall va metallmas xossalarini namoyon qiluvchi yarimmetall; qizdirilganda kislorod (O) bilan oksid hosil qiladi.`;
  }
  if (el.category === "nonmetal") {
    return `${el.name.uz} — metallmas element; qizdirilganda kislorod yoki faol metallar bilan birikish reaksiyasiga kirishadi.`;
  }
  return `${el.name.uz} — d/p-blok metalli; suyultirilgan kislotalar (HCl, H₂SO₄) bilan tuz va vodorod (H₂) hosil qiladi.`;
}

export function explainNoReactionForElements(contents: string[], heated: boolean): string | null {
  const presentElements = contents
    .map((id) => ELEMENT_BY_SYMBOL[id])
    .filter((el): el is ChemicalElement => Boolean(el));

  if (presentElements.length === 0) return null;

  const noble = presentElements.find((el) => el.category === "noble");
  if (noble) {
    return `${noble.symbol} (${noble.name.uz}) — 18-guruh inert gazi (${noble.electronConfiguration}). Tashqi elektron qavati tugallangan bo‘lgani uchun suvdagi eritmalar va odatiy reaktivlar bilan reaksiyaga kirishmaydi.`;
  }

  const superheavy = presentElements.find((el) => el.atomicNumber >= 104);
  if (superheavy) {
    return `${superheavy.symbol} (${superheavy.name.uz}, Z=${superheavy.atomicNumber}) — yarim yemirilish davri juda qisqa bo‘lgan sun’iy o‘ta og‘ir element; eritmada klassik kimyoviy tajriba o‘tkazib bo‘lmaydi, ammo atom tuzilishi bo‘yicha masala ishlashingiz mumkin.`;
  }

  const hasDiluteAcid = contents.includes("HCl") || contents.includes("H2SO4");
  const inactiveMetal = presentElements.find((el) => INACTIVE_METALS.has(el.symbol));
  if (inactiveMetal && hasDiluteAcid) {
    return `${inactiveMetal.symbol} (${inactiveMetal.name.uz}) metallar faollik qatorida vodoroddan (H) keyin turadi — shuning uchun suyultirilgan HCl yoki H₂SO₄ dan H₂ gazini siqib chiqara olmaydi!`;
  }

  if (inactiveMetal && contents.includes("CuSO4")) {
    return `${inactiveMetal.symbol} (${inactiveMetal.name.uz}) misdan (Cu) faol emas, shuning uchun CuSO₄ eritmasidan misni siqib chiqarmaydi.`;
  }

  if (!heated && (contents.includes("O") || contents.includes("S") || contents.includes("C"))) {
    return "Ushbu oddiy moddalar orasida birikish yoki qaytarilish reaksiyasi borishi uchun qizdirgichni (spirt lampasini) yoqing!";
  }

  if (presentElements.length === 1 && contents.length === 1) {
    const el = presentElements[0];
    return `Idishda faqat ${el.symbol} (${el.name.uz}) bor. Reaksiya kuzatish uchun unga mos ikkinchi reaktiv (masalan, HCl, H₂O, CuSO₄ yoki O) qo‘shing.`;
  }

  return `${presentElements.map((e) => e.symbol).join(" va ")} tanlangan muhitda o‘zaro reaksiyaga kirishmaydi. Elementning faolligi va oksidlanish darajasiga mos reaktiv (masalan, HCl, H₂O yoki qizdirish bilan O) tanlab ko‘ring.`;
}
