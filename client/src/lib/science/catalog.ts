import { scenarios } from "@/lib/lab/chemistry";
import { LAB_CARDS, labHref, labScenario, SUBJECT_KEY } from "./sims";

/**
 * Every experiment a teacher can assign. `scenario` is the exact string the lab
 * stores in `lab_results`, which is how completion is matched.
 */
export interface Assignable {
  ref: string;
  subject: "Kimyo" | "Fizika" | "Biologiya";
  title: string;
  scenario: string;
  href: string;
}

export const CATALOG: Assignable[] = [
  ...scenarios
    .filter((s) => s.targets.length > 0)
    .map((s) => ({ ref: `chemistry:${s.id}`, subject: "Kimyo" as const, title: s.title, scenario: s.title, href: `/virtual-lab?exp=${s.id}` })),
  ...LAB_CARDS.map((c) => ({
    ref: `${c.subject}-sim:${c.id}`.replace(/^(physics|biology)-sim/, "$1"),
    subject: SUBJECT_KEY[c.subject],
    title: c.title.uz,
    scenario: labScenario(c),
    href: labHref(c),
  })),
];

export const assignable = (ref: string) => CATALOG.find((a) => a.ref === ref);
