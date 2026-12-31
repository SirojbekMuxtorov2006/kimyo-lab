import type { L } from "@/lib/science/i18n";
import type { Scene, SceneKind, SceneParams, Sim, SimInput, SimOutput, Subject, Vals } from "./types";

/** "uz|ru|en" → localized text. */
export const tr = (s: string): L => {
  const [uz, ru = uz, en = uz] = s.split("|");
  return { uz, ru, en };
};

/** Shared quantity names: key → [label, unit]. A trailing digit becomes an index ("m1" → "Massa 1"). */
const WORDS: Record<string, [string, string]> = {
  m: ["Massa|Масса|Mass", "kg"],
  mg: ["Massa|Масса|Mass", "g"],
  F: ["Kuch|Сила|Force", "N"],
  a: ["Tezlanish|Ускорение|Acceleration", "m/s²"],
  g: ["Erkin tushish tezlanishi|Ускорение свободного падения|Gravity", "m/s²"],
  v: ["Tezlik|Скорость|Speed", "m/s"],
  t: ["Vaqt|Время|Time", "s"],
  s: ["Masofa|Расстояние|Distance", "m"],
  h: ["Balandlik|Высота|Height", "m"],
  l: ["Uzunlik|Длина|Length", "m"],
  r: ["Radius|Радиус|Radius", "m"],
  ang: ["Burchak|Угол|Angle", "°"],
  mu: ["Ishqalanish koeffitsienti|Коэффициент трения|Friction coefficient", ""],
  k: ["Bikrlik|Жёсткость|Stiffness", "N/m"],
  W: ["Ish|Работа|Work", "J"],
  P: ["Quvvat|Мощность|Power", "W"],
  E: ["Energiya|Энергия|Energy", "J"],
  Ek: ["Kinetik energiya|Кинетическая энергия|Kinetic energy", "J"],
  Ep: ["Potensial energiya|Потенциальная энергия|Potential energy", "J"],
  p: ["Bosim|Давление|Pressure", "kPa"],
  imp: ["Impuls|Импульс|Momentum", "kg·m/s"],
  rho: ["Zichlik|Плотность|Density", "kg/m³"],
  V: ["Hajm|Объём|Volume", "L"],
  T: ["Harorat|Температура|Temperature", "°C"],
  K: ["Harorat|Температура|Temperature", "K"],
  Q: ["Issiqlik miqdori|Количество теплоты|Heat", "kJ"],
  eta: ["FIK|КПД|Efficiency", "%"],
  U: ["Kuchlanish|Напряжение|Voltage", "V"],
  I: ["Tok kuchi|Сила тока|Current", "A"],
  R: ["Qarshilik|Сопротивление|Resistance", "Ω"],
  q: ["Zaryad|Заряд|Charge", "µC"],
  C: ["Sig‘im|Ёмкость|Capacitance", "µF"],
  B: ["Magnit induksiya|Магнитная индукция|Magnetic field", "T"],
  f: ["Chastota|Частота|Frequency", "Hz"],
  per: ["Davr|Период|Period", "s"],
  lam: ["To‘lqin uzunligi|Длина волны|Wavelength", "m"],
  nm: ["To‘lqin uzunligi|Длина волны|Wavelength", "nm"],
  A: ["Amplituda|Амплитуда|Amplitude", "m"],
  n: ["Modda miqdori|Количество вещества|Amount", "mol"],
  c: ["Konsentratsiya|Концентрация|Concentration", "mol/L"],
  w: ["Massa ulushi|Массовая доля|Mass fraction", "%"],
  pH: ["pH", ""],
  rate: ["Reaksiya tezligi|Скорость реакции|Reaction rate", "mol/(L·s)"],
  Z: ["Tartib raqami|Порядковый номер|Atomic number", ""],
  N: ["Soni|Количество|Count", ""],
  pct: ["Ulush|Доля|Share", "%"],
};

function word(key: string, label?: string, unit?: string): { label: L; unit: string } {
  const [, base, index] = /^(.*?)(\d*)$/.exec(key)!;
  const known = WORDS[key] ?? WORDS[base];
  if (!known && !label) throw new Error(`Unknown quantity ${key}`);
  const text = tr(label ?? known[0]);
  const suffix = label || WORDS[key] || !index ? "" : ` ${index}`;
  return {
    label: { uz: text.uz + suffix, ru: text.ru + suffix, en: text.en + suffix },
    unit: unit ?? known?.[1] ?? "",
  };
}

export const i = (key: string, min: number, max: number, step: number, value: number, label?: string, unit?: string): SimInput => ({
  key, min, max, step, value, ...word(key, label, unit),
});
export const o = (key: string, get: (v: Vals) => number, label?: string, unit?: string): SimOutput => ({ key, get, ...word(key, label, unit) });

export const S = <K extends SceneKind>(kind: K, params: (v: Vals, r: Vals) => SceneParams[K]) =>
  (v: Vals, r: Vals) => ({ kind, params: params(v, r) }) as Scene;

/** Clamped linear map from a physical range to scene units. */
export const nz = (x: number, min: number, max: number, lo = 0, hi = 1) =>
  lo + (hi - lo) * Math.min(1, Math.max(0, (x - min) / (max - min)));

const hex = (c: string) => [1, 3, 5].map((at) => parseInt(c.slice(at, at + 2), 16));
/** Blends two #rrggbb colours. */
export const mix = (a: string, b: string, t: number) => {
  const [x, y] = [hex(a), hex(b)];
  const k = Math.min(1, Math.max(0, t));
  return `#${x.map((n, j) => Math.round(n + (y[j] - n) * k).toString(16).padStart(2, "0")).join("")}`;
};

export const sims = (subject: Subject) =>
  (
    id: string, topic: string, grade: number, title: string, formula: string, law: string,
    inputs: SimInput[], outputs: SimOutput[], scene: Sim["scene"]
  ): Sim => ({ id, subject, topic, grade, title: tr(title), formula, law: tr(law), inputs, outputs, scene });
