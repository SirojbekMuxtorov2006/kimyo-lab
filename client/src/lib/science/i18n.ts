export type Lang = "uz" | "ru" | "en";
export type L = Record<Lang, string>;

export const asLang = (locale: string): Lang => (locale === "ru" || locale === "en" ? locale : "uz");

export interface Question {
  text: L;
  options: L[];
  answer: number;
  /** Shown after any answer: why the right option is right. */
  why: L;
}

export const q = (text: L, options: L[], answer: number, why: L): Question => ({ text, options, answer, why });
export const same = (s: string): L => ({ uz: s, ru: s, en: s });
