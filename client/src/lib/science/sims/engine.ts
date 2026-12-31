import { q, same, type L, type Lang, type Question } from "@/lib/science/i18n";
import type { Sim, SimInput, Vals } from "./types";

export const defaults = (sim: Sim): Vals => Object.fromEntries(sim.inputs.map((x) => [x.key, x.value]));
export const results = (sim: Sim, v: Vals): Vals => Object.fromEntries(sim.outputs.map((x) => [x.key, x.get(v)]));

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Three significant digits; very large and small numbers use powers of ten. */
export function fmt(x: number): string {
  if (!Number.isFinite(x)) return "—";
  const size = Math.abs(x);
  if (size < 1e-12) return "0";
  if (size >= 1e6 || size < 1e-3) {
    const [mantissa, exp] = x.toExponential(2).split("e");
    const power = String(Math.abs(Number(exp))).replace(/\d/g, (d) => SUP[Number(d)]);
    return `${Number(mantissa)}·10${Number(exp) < 0 ? "⁻" : ""}${power}`;
  }
  return String(size >= 100 ? Math.round(x * 10) / 10 : Number(x.toPrecision(3)));
}
export const withUnit = (x: number, unit: string) => (unit ? `${fmt(x)} ${unit}` : fmt(x));

export const snap = (input: SimInput, share: number) => {
  const raw = input.min + (input.max - input.min) * share;
  const stepped = input.min + Math.round((raw - input.min) / input.step) * input.step;
  return Number(Math.min(input.max, stepped).toFixed(6));
};

export type Trend = "up" | "down" | "flat" | "peak" | "mixed";
/** How the first output responds to one input while the others keep their starting values. */
export function trend(sim: Sim, key: string, base: Vals = defaults(sim)): Trend {
  const input = sim.inputs.find((x) => x.key === key)!;
  const ys = Array.from({ length: 25 }, (_, n) => sim.outputs[0].get({ ...base, [key]: snap(input, n / 24) }));
  const span = Math.max(...ys) - Math.min(...ys);
  const eps = Math.max(1e-9, span * 1e-3);
  if (span <= 1e-9 * Math.max(1, Math.abs(ys[0]))) return "flat";
  const signs = ys.slice(1).map((y, n) => (y - ys[n] > eps ? 1 : y - ys[n] < -eps ? -1 : 0)).filter(Boolean);
  if (signs.every((s) => s > 0)) return "up";
  if (signs.every((s) => s < 0)) return "down";
  const turns = signs.slice(1).filter((s, n) => s !== signs[n]).length;
  return turns === 1 && signs[0] > 0 ? "peak" : "mixed";
}

const TREND: Record<Trend, L> = {
  up: { uz: "Ortadi", ru: "Увеличивается", en: "Increases" },
  down: { uz: "Kamayadi", ru: "Уменьшается", en: "Decreases" },
  flat: { uz: "O‘zgarmaydi", ru: "Не меняется", en: "Does not change" },
  peak: { uz: "Avval ortadi, keyin kamayadi", ru: "Сначала растёт, потом падает", en: "Rises, then falls" },
  mixed: { uz: "Bir necha marta o‘zgaradi", ru: "Меняется несколько раз", en: "Changes direction" },
};
export const trendText = (t: Trend) => TREND[t];
const OPTIONS: Trend[] = ["up", "down", "flat", "peak"];

function trendQuestion(sim: Sim, input: SimInput): Question | null {
  const answer = OPTIONS.indexOf(trend(sim, input.key));
  if (answer < 0) return null;
  const y = sim.outputs[0].label;
  return q(
    {
      uz: `“${input.label.uz}” oshirilsa (qolganlari o‘zgarmasa), “${y.uz}” qanday o‘zgaradi?`,
      ru: `Как изменится «${y.ru}», если увеличить «${input.label.ru}» (остальное постоянно)?`,
      en: `“${input.label.en}” goes up and nothing else changes. What happens to “${y.en}”?`,
    },
    OPTIONS.map((t) => TREND[t]),
    answer,
    sim.law
  );
}

function numericQuestion(sim: Sim, seed: number): Question | null {
  const out = sim.outputs[0];
  for (const share of [0.7, 0.3, 0.85, 0.5, 0.15]) {
    const v = Object.fromEntries(sim.inputs.map((x, n) => [x.key, snap(x, n % 2 ? 1 - share : share)]));
    const y = out.get(v);
    if (!Number.isFinite(y) || Math.abs(y) < 1e-12) continue;
    // for percentages keep the wrong answers inside the possible range
    const factors = out.unit === "%" && y > 50 ? [0.5, 0.75, 0.25] : [2, 0.5, 1.5];
    const texts = [y, ...factors.map((k) => y * k)].map((x) => withUnit(x, out.unit));
    if (new Set(texts).size < 4) continue;
    const at = seed % 4;
    const options = texts.slice(1);
    options.splice(at, 0, texts[0]);
    const given = (lang: Lang) => sim.inputs.map((x) => `${x.label[lang]} = ${withUnit(v[x.key], x.unit)}`).join(", ");
    return q(
      {
        uz: `${given("uz")}. “${out.label.uz}” nechaga teng?`,
        ru: `${given("ru")}. Чему равно «${out.label.ru}»?`,
        en: `${given("en")}. What is “${out.label.en}”?`,
      },
      options.map(same),
      at,
      {
        uz: `Formula: ${sim.formula}. Shu qiymatlarni qo‘yib tekshiring: javob ${texts[0]}.`,
        ru: `Формула: ${sim.formula}. Установите эти значения и проверьте: ответ ${texts[0]}.`,
        en: `Formula: ${sim.formula}. Set these values to check: the answer is ${texts[0]}.`,
      }
    );
  }
  return null;
}

/** Two or three questions computed from the model itself, so the key always agrees with the simulation. */
export function questions(sim: Sim): Question[] {
  const seed = [...sim.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return [...sim.inputs.slice(0, 2).map((x) => trendQuestion(sim, x)), numericQuestion(sim, seed)].filter((x) => x !== null);
}

/** A target reading the student has to reach with the sliders; reachable by construction. */
export function challenge(sim: Sim): { target: number; tolerance: number } | null {
  const out = sim.outputs[0];
  const start = out.get(defaults(sim));
  const all = [0.8, 0.25, 0.6, 0.95, 0.1].map((s) => out.get(Object.fromEntries(sim.inputs.map((x, n) => [x.key, snap(x, n % 2 ? 1 - s : s)]))));
  const span = Math.max(start, ...all) - Math.min(start, ...all);
  // far enough from the starting reading that the student has to move something
  const target = all.find((y) => Math.abs(y) > 1e-9 && Math.abs(y - start) > span * 0.15);
  return target === undefined ? null : { target, tolerance: Math.min(Math.abs(target), span) * 0.05 };
}

/** What the teacher says, step by step. Rebuilt from live readings, so it always matches the screen. */
export function lesson(sim: Sim, v: Vals, lang: Lang): string[] {
  const r = results(sim, v);
  const x = sim.inputs[0];
  const y = sim.outputs[0];
  const now = [...sim.inputs.map((n) => `${n.label[lang]} ${withUnit(v[n.key], n.unit)}`)].join(", ");
  const got = sim.outputs.map((n) => `${n.label[lang]} ${withUnit(r[n.key], n.unit)}`).join(", ");
  const t = trend(sim, x.key, v);
  return {
    uz: [
      `Assalomu alaykum! Bugungi tajribamiz: ${sim.title.uz}.`,
      sim.law.uz,
      "Asosiy formula ekranda. Harflar nimani bildirishini o‘ng tomondagi paneldan ko‘ring.",
      `Hozirgi qiymatlar: ${now}. Natija: ${got}.`,
      `Endi “${x.label.uz}” ni asta oshiring va “${y.label.uz}” ni kuzating. Model bo‘yicha u: ${TREND[t].uz.toLowerCase()}.`,
      "Bir nechta o‘lchovni jadvalga yozing, grafikni tekshiring va savollarga javob bering. Omad!",
    ],
    ru: [
      `Здравствуйте! Сегодня наш опыт: ${sim.title.ru}.`,
      sim.law.ru,
      "Основная формула на экране. Обозначения смотрите на панели справа.",
      `Сейчас заданы: ${now}. Результат: ${got}.`,
      `Плавно увеличивайте «${x.label.ru}» и следите за величиной «${y.label.ru}». По модели она: ${TREND[t].ru.toLowerCase()}.`,
      "Запишите несколько измерений в таблицу, проверьте график и ответьте на вопросы. Удачи!",
    ],
    en: [
      `Hello! Today's experiment is ${sim.title.en}.`,
      sim.law.en,
      "The main formula is on the screen. The panel on the right explains each quantity.",
      `Right now: ${now}. Result: ${got}.`,
      `Slowly increase “${x.label.en}” and watch “${y.label.en}”. In this model it: ${TREND[t].en.toLowerCase()}.`,
      "Record a few readings, check the graph and answer the questions. Good luck!",
    ],
  }[lang];
}
