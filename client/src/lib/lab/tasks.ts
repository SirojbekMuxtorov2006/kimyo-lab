/** Practical lab tasks (finished when the target equation appears in the lab journal) and trainer helpers. */
import { calculateMolarMass } from "./calculator";
import { reactions } from "./chemistry";
import { library, pretty, type LibraryReaction } from "./library";

export interface PracticalTask {
  reaction: string;
  title: string;
  hint: string;
  level: 1 | 2 | 3;
  points: number;
  group: string;
}

/** Every lab reaction becomes a task, up to 24. */
export const TASKS: PracticalTask[] = reactions.slice(0, 24).map((r) => {
  const gas = r.equation.includes("↑");
  const solid = r.equation.includes("↓");
  const level = r.requiresHeat ? 3 : gas || solid ? 2 : 1;
  return {
    reaction: r.id,
    group: solid ? "Cho‘kma olish" : gas ? "Gaz olish" : "Boshqa tajribalar",
    level,
    points: 10 + level * 10,
    title: `${r.equation.split("→")[1].trim()} oling`,
    hint: `Kuzatiladigan belgi: ${r.observation}`,
  };
});

export const equationOf = (task: PracticalTask) => reactions.find((r) => r.id === task.reaction)!.equation;

export type TrainerMode = "balance" | "predict" | "reagent" | "mass";

export interface Question {
  reaction: LibraryReaction;
  /** reagent: which reactant is hidden; mass: index of the asked product. */
  index: number;
  options: string[];
  answer: string;
  given: number;
}

const pick = <T,>(list: T[], random: () => number) => list[Math.floor(random() * list.length)];

export function makeQuestion(mode: TrainerMode, random: () => number = Math.random): Question {
  // Balancing an equation that is all ones is no exercise.
  const reaction = pick(mode === "balance" ? library.filter((r) => r.coefficients.some((c) => c > 1)) : library, random);
  const shuffle = (correct: string, pool: string[]) => {
    const options = new Set([correct]);
    while (options.size < 4) options.add(pick(pool, random));
    return [...options].sort(() => random() - 0.5);
  };
  if (mode === "predict") {
    return { reaction, index: 0, given: 0, answer: reaction.observation, options: shuffle(reaction.observation, library.map((r) => r.observation)) };
  }
  if (mode === "reagent") {
    const index = Math.floor(random() * reaction.reactants.length);
    const answer = pretty(reaction.reactants[index]);
    return { reaction, index, given: 0, answer, options: shuffle(answer, library.flatMap((r) => r.reactants).map(pretty)) };
  }
  const index = Math.floor(random() * reaction.products.length);
  const given = pick([5, 10, 20, 50], random);
  const from = calculateMolarMass(reaction.reactants[0])!.totalMass;
  const to = calculateMolarMass(reaction.products[index])!.totalMass;
  const grams = (given / from) * (reaction.coefficients[reaction.reactants.length + index] / reaction.coefficients[0]) * to;
  return { reaction, index, given, options: [], answer: grams.toFixed(2) };
}
