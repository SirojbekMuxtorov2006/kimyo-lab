import { reactions, scenarios, type Reaction } from "./chemistry";
import type { L } from "@/lib/science/i18n";

/** Link that opens the virtual lab on the scenario teaching this reaction, or in free mode. */
export function labHref(reactionId: string) {
  const scenario = scenarios.find((s) => s.targets.includes(reactionId));
  return `/virtual-lab?exp=${scenario?.id ?? "free"}`;
}

export type GroupSlug = "precipitate" | "gas" | "acid-base" | "other";

const isPrecipitate = (r: Reaction) => r.equation.includes("↓");
const isGas = (r: Reaction) => r.equation.includes("↑");
const isAcidBase = (r: Reaction) => r.type.startsWith("Neytrallanish");

export const REACTION_GROUPS: { slug: GroupSlug; title: L; description: L; match: (r: Reaction) => boolean }[] = [
  {
    slug: "precipitate",
    title: { uz: "Cho‘kma tushadigan reaksiyalar", ru: "Реакции с осадком", en: "Precipitation reactions" },
    description: {
      uz: "Qaysi cho‘kma tushadi, u qanday ko‘rinadi va nega hosil bo‘ladi.",
      ru: "Какой осадок выпадает, как он выглядит и почему образуется.",
      en: "Which precipitate forms, what it looks like and why.",
    },
    match: isPrecipitate,
  },
  {
    slug: "gas",
    title: { uz: "Gaz ajraladigan reaksiyalar", ru: "Реакции с газом", en: "Gas-forming reactions" },
    description: {
      uz: "Probirkada pufakchalar: kislotalar, karbonatlar va metallar ishtirokidagi misollar.",
      ru: "Пузырьки в пробирке: примеры с кислотами, карбонатами и металлами.",
      en: "Bubbles in the tube: examples with acids, carbonates and metals.",
    },
    match: isGas,
  },
  {
    slug: "acid-base",
    title: { uz: "Kislota va asoslar", ru: "Кислоты и основания", en: "Acids and bases" },
    description: {
      uz: "Neytrallanish reaksiyalari: qanday tuz hosil bo‘ladi va nima kuzatiladi.",
      ru: "Нейтрализация: какая соль образуется и что наблюдается.",
      en: "Neutralisation: which salt forms and what you observe.",
    },
    match: isAcidBase,
  },
  {
    slug: "other",
    title: { uz: "Boshqa reaksiyalar", ru: "Другие реакции", en: "Other reactions" },
    description: {
      uz: "O‘rin olish, parchalanish, birikish va rang o‘zgarishi.",
      ru: "Замещение, разложение, соединение и изменение цвета.",
      en: "Displacement, decomposition, combination and colour changes.",
    },
    match: (r) => !isPrecipitate(r) && !isGas(r) && !isAcidBase(r),
  },
];

export const reactionsOf = (slug: GroupSlug) => reactions.filter(REACTION_GROUPS.find((g) => g.slug === slug)!.match);
