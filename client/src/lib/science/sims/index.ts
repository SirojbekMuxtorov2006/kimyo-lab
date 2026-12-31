import type { L } from "@/lib/science/i18n";
import { tr } from "./dsl";
import { PHYSICS_SIMS } from "./physics";
import { CHEMISTRY_SIMS } from "./chemistry";
import { BIOLOGY_SIMS } from "./biology";
import type { Sim, Subject } from "./types";

export const SIMS: Record<Subject, Sim[]> = { physics: PHYSICS_SIMS, chemistry: CHEMISTRY_SIMS, biology: BIOLOGY_SIMS };
/** The name stored in `lab_results` before the experiment title. */
export const SUBJECT_KEY = { physics: "Fizika", chemistry: "Kimyo", biology: "Biologiya" } as const;

export const TOPICS: Record<Subject, { id: string; title: L }[]> = {
  physics: [
    { id: "mech", title: tr("Mexanika|Механика|Mechanics") },
    { id: "heat", title: tr("Issiqlik|Теплота|Heat") },
    { id: "elec", title: tr("Elektr va magnetizm|Электричество и магнетизм|Electricity and magnetism") },
    { id: "wave", title: tr("To‘lqinlar va optika|Волны и оптика|Waves and optics") },
    { id: "atom", title: tr("Atom fizikasi|Атомная физика|Atomic physics") },
  ],
  chemistry: [
    { id: "atom", title: tr("Atom va modda tuzilishi|Строение вещества|Atoms and structure") },
    { id: "stoich", title: tr("Mol va hisoblashlar|Моли и расчёты|Moles and calculations") },
    { id: "solution", title: tr("Eritmalar|Растворы|Solutions") },
    { id: "kinetics", title: tr("Tezlik, muvozanat, energiya|Скорость, равновесие, энергия|Rate, equilibrium, energy") },
    { id: "acid", title: tr("Kislota va asoslar|Кислоты и основания|Acids and bases") },
    { id: "electro", title: tr("Metallar va elektrokimyo|Металлы и электрохимия|Metals and electrochemistry") },
    { id: "organic", title: tr("Organik kimyo|Органическая химия|Organic chemistry") },
  ],
  biology: [
    { id: "cell", title: tr("Hujayra|Клетка|The cell") },
    { id: "molbio", title: tr("Molekulyar biologiya|Молекулярная биология|Molecular biology") },
    { id: "plants", title: tr("O‘simliklar|Растения|Plants") },
    { id: "human", title: tr("Odam organizmi|Организм человека|The human body") },
    { id: "genetics", title: tr("Genetika|Генетика|Genetics") },
    { id: "ecology", title: tr("Ekologiya va mikrobiologiya|Экология и микробиология|Ecology and microbiology") },
  ],
};

/** The eight hand-built experiments; their views live in physics-experiments.tsx and biology-experiments.tsx. */
export const CLASSIC: Record<Subject, { id: string; topic: string; grade: number; title: L; law: L }[]> = {
  physics: [
    { id: "pendulum", topic: "mech", grade: 9, title: tr("Mayatnik|Маятник|Pendulum"), law: tr("Mayatnik davri ip uzunligi va erkin tushish tezlanishiga bog‘liq, shar massasiga bog‘liq emas.|Период маятника зависит от длины нити и ускорения свободного падения, но не от массы.|A pendulum's period depends on its length and on gravity, not on its mass.") },
    { id: "incline", topic: "mech", grade: 9, title: tr("Qiya tekislik|Наклонная плоскость|Inclined plane"), law: tr("Jism og‘irlik kuchining tekislik bo‘ylab qismi ishqalanishdan katta bo‘lgandagina sirpanadi.|Брусок скользит, только если составляющая тяжести вдоль плоскости больше трения.|The block slides only when gravity's pull along the slope beats friction.") },
    { id: "circuit", topic: "elec", grade: 8, title: tr("Elektr zanjiri|Электрическая цепь|Electric circuit"), law: tr("Ketma-ket ulanishda tok bir xil, parallel ulanishda esa kuchlanish bir xil bo‘ladi.|При последовательном соединении одинаков ток, при параллельном — напряжение.|In series the current is shared; in parallel the voltage is.") },
    { id: "lens", topic: "wave", grade: 8, title: tr("Linza optikasi|Линзы|Lens optics"), law: tr("Tasvirning turi va o‘lchami jism bilan linza fokusi orasidagi masofaga bog‘liq.|Вид и размер изображения зависят от расстояния предмета до линзы и фокуса.|The kind and size of the image depend on where the object stands relative to the focus.") },
  ],
  chemistry: [],
  biology: [
    { id: "cell", topic: "cell", grade: 6, title: tr("Hujayra|Клетка|Cell"), law: tr("Hujayra tirik organizmning eng kichik tuzilish birligi, har bir organoid o‘z vazifasini bajaradi.|Клетка — наименьшая единица живого, и у каждой органеллы своя функция.|The cell is the smallest unit of life, and every organelle has its own job.") },
    { id: "dna", topic: "molbio", grade: 10, title: tr("DNK|ДНК|DNA"), law: tr("DNK zanjirlari komplementar: A bilan T, G bilan C juftlashadi. Undan mRNK, keyin oqsil hosil bo‘ladi.|Цепи ДНК комплементарны: A с T, G с C. По ней строится мРНК, а затем белок.|DNA strands are complementary, A with T and G with C. They give mRNA, then protein.") },
    { id: "photosynthesis", topic: "plants", grade: 6, title: tr("Fotosintez|Фотосинтез|Photosynthesis"), law: tr("Fotosintez tezligini eng yetishmayotgan omil belgilaydi: yorug‘lik, karbonat angidrid yoki harorat.|Скорость фотосинтеза определяет фактор, которого меньше всего: свет, CO₂ или температура.|Photosynthesis runs as fast as its scarcest factor allows: light, carbon dioxide or warmth.") },
    { id: "mendel", topic: "genetics", grade: 10, title: tr("Genetika|Генетика|Genetics"), law: tr("Ota-ona bittadan allel beradi, dominant allel retsessiv allelni yashiradi.|Каждый родитель передаёт один аллель, доминантный скрывает рецессивный.|Each parent passes on one allele, and a dominant allele hides a recessive one.") },
  ],
};

export interface LabCard { id: string; subject: Subject; topic: string; grade: number; title: L; law: L; formula?: string }
/** Every experiment as plain data, for the hub, the sidebar and assignments. */
export const LAB_CARDS: LabCard[] = (Object.keys(SIMS) as Subject[]).flatMap((subject) => [
  ...CLASSIC[subject].map((c) => ({ ...c, subject })),
  ...SIMS[subject].map(({ id, topic, grade, title, law, formula }) => ({ id, subject, topic, grade, title, law, formula })),
]);
export const labHref = (c: Pick<LabCard, "subject" | "id">) => `/virtual-lab/${c.subject}?exp=${c.id}`;
export const labScenario = (c: Pick<LabCard, "subject" | "title">) => `${SUBJECT_KEY[c.subject]}: ${c.title.uz}`;
