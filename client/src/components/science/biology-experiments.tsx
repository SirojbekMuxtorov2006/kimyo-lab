"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { asLang, q, same } from "@/lib/science/i18n";
import { complement, DNA_BASES, photosynthesisRate, punnett, transcribe, translate, type DnaBase, type Genotype } from "@/lib/science/biology";
import type { Experiment } from "./lab-shell";
import { type CellType, drawCell, drawDna, drawMendel, drawPhotosynthesis, type Organelle, organelleAt } from "./flat/classic";
import { FlatBoard } from "./flat/flat-stage";
import { Choice, primaryButton, Readouts, Slider } from "./ui";

/* ── Cell ── */

const ORGANELLES: Organelle[] = [
  { id: "nucleus", color: "#a07bff", at: [[-0.9, 2.05]], size: [0.72, 0.68],
    name: { uz: "Yadro", ru: "Ядро", en: "Nucleus" },
    about: { uz: "Irsiy axborot (DNK) saqlanadi va hujayra faoliyatini boshqaradi.", ru: "Хранит ДНК и управляет работой клетки.", en: "Stores DNA and controls what the cell does." } },
  { id: "mito", color: "#ff8a5b", at: [[1.55, 1.05], [-2.1, 0.95], [0.2, 3.3]], size: [0.45, 0.24],
    name: { uz: "Mitoxondriya", ru: "Митохондрия", en: "Mitochondrion" },
    about: { uz: "Hujayra nafas olishi: glyukozadan ATF (energiya) hosil qiladi.", ru: "Клеточное дыхание: получает АТФ из глюкозы.", en: "Cell respiration: makes ATP from glucose." } },
  { id: "chloro", color: "#5fbf3a", only: "plant", at: [[2.25, 2.85], [-2.25, 3.1], [2.3, 0.75]], size: [0.42, 0.24],
    name: { uz: "Xloroplast", ru: "Хлоропласт", en: "Chloroplast" },
    about: { uz: "Fotosintez: yorug‘lik energiyasi bilan glyukoza va kislorod hosil qiladi.", ru: "Фотосинтез: за счёт света образует глюкозу и кислород.", en: "Photosynthesis: uses light to make glucose and oxygen." } },
  { id: "vacuole", color: "#6fd3ff", only: "plant", at: [[1.0, 2.15]], size: [0.92, 0.75],
    name: { uz: "Vakuola", ru: "Вакуоль", en: "Vacuole" },
    about: { uz: "Hujayra shirasi bilan to‘lgan; hujayra tarangligini saqlaydi.", ru: "Заполнена клеточным соком, поддерживает тургор.", en: "Filled with cell sap; keeps the cell firm." } },
  { id: "ribo", color: "#ffd166", at: [[-0.1, 0.9], [0.6, 0.75], [-1.35, 3.1], [1.2, 3.35], [2.4, 1.85], [-2.35, 2]], size: [0.09, 0.09],
    name: { uz: "Ribosoma", ru: "Рибосома", en: "Ribosome" },
    about: { uz: "Aminokislotalardan oqsil yig‘adi.", ru: "Собирает белки из аминокислот.", en: "Builds proteins from amino acids." } },
];

const CellView: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [type, setType] = React.useState<CellType>("plant");
  const [selected, setSelected] = React.useState("nucleus");
  const visible = ORGANELLES.filter((o) => !o.only || o.only === type);
  const current = visible.find((o) => o.id === selected) ?? visible[0];
  const w = {
    type: { uz: "Hujayra turi", ru: "Тип клетки", en: "Cell type" },
    plant: { uz: "O‘simlik", ru: "Растительная", en: "Plant" },
    animal: { uz: "Hayvon", ru: "Животная", en: "Animal" },
    parts: { uz: "Organoidni tanlang", ru: "Выберите органоид", en: "Pick an organelle" },
  };
  return children(
    <FlatBoard formula={current.name[lang]} label={`${w[type][lang]}: ${current.name[lang]}`} draw={drawCell} params={{ type, selected: current.id, label: current.name[lang], organelles: visible }} animated={false} onPick={(x, y) => { const id = organelleAt(visible, x, y); if (id) setSelected(id); }} />,
    <>
      <Choice label={w.type[lang]} value={type} onChange={setType} options={[{ value: "plant", label: w.plant[lang] }, { value: "animal", label: w.animal[lang] }]} />
      <Choice label={w.parts[lang]} value={current.id} onChange={setSelected} options={visible.map((o) => ({ value: o.id, label: o.name[lang] }))} />
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3" role="status">
        <p className="text-sm font-extrabold" style={{ color: current.color }}>{current.name[lang]}</p>
        <p className="mt-1 text-[13px] text-slate-300">{current.about[lang]}</p>
      </div>
    </>
  );
};

/* ── DNA ── */

const BASE_COLOR: Record<DnaBase, string> = { A: "#ff6b6b", T: "#ffd166", G: "#51cf66", C: "#4dabf7" };
const TEMPLATE: DnaBase[] = ["T", "A", "C", "A", "A", "A", "C", "C", "G", "A", "T", "T"];

const DnaView: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [built, setBuilt] = React.useState<DnaBase[]>([]);
  const [miss, setMiss] = React.useState<DnaBase | null>(null);
  const next = TEMPLATE[built.length];
  const complete = built.length === TEMPLATE.length;
  const mrna = transcribe(TEMPLATE);
  const w = {
    template: { uz: "Qolip zanjir", ru: "Матричная цепь", en: "Template strand" },
    add: { uz: "Juft asosni tanlang", ru: "Выберите парное основание", en: "Choose the pairing base" },
    wrong: { uz: "juft bo‘lmaydi. Qoida: A–T, G–C.", ru: "не образует пару. Правило: A–T, G–C.", en: "does not pair. Rule: A–T, G–C." },
    done: { uz: "Qo‘sh spiral tayyor! Endi iRNK va oqsilni ko‘ring.", ru: "Спираль готова! Смотрите иРНК и белок.", en: "Double helix done! See the mRNA and protein." },
    protein: { uz: "Oqsil (aminokislotalar)", ru: "Белок (аминокислоты)", en: "Protein (amino acids)" },
    reset: { uz: "Qaytadan", ru: "Сначала", en: "Reset" },
  };
  return children(
    <FlatBoard formula="A = T     G ≡ C" label={`${w.template[lang]}: ${TEMPLATE.join("")}, ${built.join("") || "—"}`} draw={drawDna} params={{ template: TEMPLATE, built, colors: BASE_COLOR }} />,
    <>
      <div>
        <p className="text-[13px] font-semibold">{w.template[lang]}</p>
        <div className="mt-1.5 flex flex-wrap gap-1 font-mono">
          {TEMPLATE.map((b, i) => (
            <span key={i} className="grid w-6 gap-0.5 text-center text-[13px] font-black text-slate-900">
              <span className="rounded" style={{ background: BASE_COLOR[b] }}>{b}</span>
              <span className={`rounded ${i === built.length ? "ring-2 ring-white" : ""}`} style={{ background: built[i] ? BASE_COLOR[built[i]] : "#475569" }}>{built[i] ?? "?"}</span>
            </span>
          ))}
        </div>
      </div>
      {!complete ? (
        <div>
          <p className="text-[13px] font-semibold">{w.add[lang]}</p>
          <div className="mt-1.5 flex gap-2">
            {DNA_BASES.map((b) => (
              <button
                key={b}
                type="button"
                className="size-11 rounded-xl text-lg font-black text-slate-900 hover:brightness-110"
                style={{ background: BASE_COLOR[b] }}
                onClick={() => {
                  if (complement[next] === b) {
                    setBuilt((x) => [...x, b]);
                    setMiss(null);
                  } else setMiss(b);
                }}
              >
                {b}
              </button>
            ))}
          </div>
          {miss ? <p className="mt-2 text-[12.5px] text-red-300" role="status">{next}–{miss} {w.wrong[lang]}</p> : null}
        </div>
      ) : (
        <>
          <p className="text-[13px] text-lime-300" role="status">{w.done[lang]}</p>
          <Readouts items={[["mRNA", mrna.match(/.{3}/g)!.join(" ")], [w.protein[lang], translate(mrna).join(" – ")]]} />
        </>
      )}
      <button type="button" className={primaryButton} onClick={() => { setBuilt([]); setMiss(null); }}>{w.reset[lang]}</button>
    </>
  );
};

/* ── Photosynthesis ── */

const Photosynthesis: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [light, setLight] = React.useState(50);
  const [co2, setCo2] = React.useState(0.1);
  const [temp, setTemp] = React.useState(25);
  const rate = photosynthesisRate(light, co2, temp);
  const w = {
    light: { uz: "Yorug‘lik", ru: "Освещённость", en: "Light" },
    temp: { uz: "Harorat", ru: "Температура", en: "Temperature" },
    co2: { uz: "CO₂ miqdori", ru: "Содержание CO₂", en: "CO₂ level" },
    rate: { uz: "O₂ pufakchalari", ru: "Пузырьки O₂", en: "O₂ bubbles" },
    min: { uz: "ta/daq", ru: "в мин", en: "per min" },
  };
  return children(
    <FlatBoard formula="6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂" label={`${w.rate[lang]}: ${rate} ${w.min[lang]}`} draw={drawPhotosynthesis} params={{ light, co2, temp, rate }} />,
    <>
      <Slider label={w.light[lang]} value={light} min={0} max={100} step={5} unit="%" onChange={setLight} />
      <Slider label={w.co2[lang]} value={co2} min={0} max={0.2} step={0.01} unit="%" onChange={setCo2} />
      <Slider label={w.temp[lang]} value={temp} min={0} max={50} unit=" °C" onChange={setTemp} />
      <Readouts items={[[w.rate[lang], `${rate} ${w.min[lang]}`]]} />
    </>
  );
};

/* ── Mendel ── */

const GENOTYPES: Genotype[] = ["AA", "Aa", "aa"];

const Mendel: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [p1, setP1] = React.useState<Genotype>("Aa");
  const [p2, setP2] = React.useState<Genotype>("Aa");
  const result = punnett(p1, p2);
  const w = {
    p1: { uz: "1-ota-ona", ru: "Родитель 1", en: "Parent 1" },
    p2: { uz: "2-ota-ona", ru: "Родитель 2", en: "Parent 2" },
    yellow: { uz: "Sariq no‘xat", ru: "Жёлтые", en: "Yellow peas" },
    green: { uz: "Yashil no‘xat", ru: "Зелёные", en: "Green peas" },
    legend: { uz: "A — sariq (dominant), a — yashil (retsessiv)", ru: "A — жёлтый (доминантный), a — зелёный (рецессивный)", en: "A = yellow (dominant), a = green (recessive)" },
  };
  const options = GENOTYPES.map((g) => ({ value: g, label: g }));
  return children(
    <FlatBoard formula={`${p1} × ${p2}`} label={`${p1} × ${p2}: AA ${result.AA}%, Aa ${result.Aa}%, aa ${result.aa}%`} draw={drawMendel} params={{ p1, p2, cells: result.cells }} animated={false} />,
    <>
      <p className="text-[12.5px] text-slate-300">{w.legend[lang]}</p>
      <Choice label={w.p1[lang]} value={p1} options={options} onChange={setP1} />
      <Choice label={w.p2[lang]} value={p2} options={options} onChange={setP2} />
      <Readouts items={[["AA", `${result.AA}%`], ["Aa", `${result.Aa}%`], ["aa", `${result.aa}%`], [`${w.yellow[lang]} / ${w.green[lang]}`, `${result.dominant}% / ${result.aa}%`]]} />
    </>
  );
};

export const BIOLOGY: Experiment[] = [
  {
    id: "cell",
    title: { uz: "Hujayra", ru: "Клетка", en: "Cell" },
    goal: { uz: "Organoidni bosing va uning vazifasini bilib oling.", ru: "Нажмите на органоид и узнайте его функцию.", en: "Click an organelle to learn what it does." },
    View: CellView,
    questions: [
      q({ uz: "Qaysi organoid faqat o‘simlik hujayrasida bor?", ru: "Что есть только у растительной клетки?", en: "Which is found only in plant cells?" },
        [{ uz: "Xloroplast", ru: "Хлоропласт", en: "Chloroplast" }, { uz: "Mitoxondriya", ru: "Митохондрия", en: "Mitochondrion" }, { uz: "Yadro", ru: "Ядро", en: "Nucleus" }], 0,
        { uz: "Xloroplast fotosintez uchun kerak; hayvonlar ovqatni tayyor oladi.", ru: "Хлоропласты нужны для фотосинтеза.", en: "Chloroplasts are for photosynthesis; animals eat ready-made food." }),
      q({ uz: "ATF asosan qayerda hosil bo‘ladi?", ru: "Где в основном образуется АТФ?", en: "Where is most ATP made?" },
        [{ uz: "Ribosomada", ru: "В рибосоме", en: "Ribosome" }, { uz: "Mitoxondriyada", ru: "В митохондрии", en: "Mitochondrion" }, { uz: "Vakuolada", ru: "В вакуоли", en: "Vacuole" }], 1,
        { uz: "Mitoxondriya — hujayraning energiya stansiyasi.", ru: "Митохондрия — энергетическая станция клетки.", en: "Mitochondria are the cell's power stations." }),
      q({ uz: "Oqsilni nima sintez qiladi?", ru: "Что синтезирует белок?", en: "What builds proteins?" },
        [{ uz: "Ribosoma", ru: "Рибосома", en: "Ribosome" }, { uz: "Vakuola", ru: "Вакуоль", en: "Vacuole" }, { uz: "Hujayra devori", ru: "Клеточная стенка", en: "Cell wall" }], 0,
        { uz: "Ribosoma iRNK bo‘yicha aminokislotalarni ulaydi.", ru: "Рибосома соединяет аминокислоты по иРНК.", en: "Ribosomes join amino acids following mRNA." }),
    ],
  },
  {
    id: "dna",
    title: { uz: "DNK", ru: "ДНК", en: "DNA" },
    goal: { uz: "Qolip zanjirga juft asoslarni qo‘yib, qo‘sh spiralni yig‘ing.", ru: "Достройте спираль, подбирая пары оснований.", en: "Build the double helix by pairing each base." },
    View: DnaView,
    questions: [
      q({ uz: "DNKda adenin nima bilan juftlashadi?", ru: "С чем в ДНК соединяется аденин?", en: "In DNA, adenine pairs with…" }, [same("T"), same("G"), same("U")], 0,
        { uz: "A–T ikkita, G–C uchta vodorod bog‘i bilan.", ru: "A–T двумя, G–C тремя водородными связями.", en: "A–T use two hydrogen bonds, G–C three." }),
      q({ uz: "iRNKda timin o‘rnida nima bo‘ladi?", ru: "Что в иРНК вместо тимина?", en: "What replaces thymine in mRNA?" }, [same("U"), same("C"), same("A")], 0,
        { uz: "RNKda uratsil (U) ishlatiladi.", ru: "В РНК используется урацил (U).", en: "RNA uses uracil (U)." }),
      q({ uz: "Bitta aminokislotani nechta nukleotid kodlaydi?", ru: "Сколько нуклеотидов кодируют аминокислоту?", en: "How many nucleotides code one amino acid?" }, [same("1"), same("2"), same("3")], 2,
        { uz: "Uchtalik — kodon (triplet).", ru: "Три нуклеотида образуют кодон.", en: "Three nucleotides form a codon." }),
    ],
  },
  {
    id: "photosynthesis",
    title: { uz: "Fotosintez", ru: "Фотосинтез", en: "Photosynthesis" },
    goal: { uz: "Elodeya qachon eng ko‘p kislorod ajratadi?", ru: "Когда элодея выделяет больше всего кислорода?", en: "When does the pondweed release the most oxygen?" },
    View: Photosynthesis,
    questions: [
      q({ uz: "Fotosintezda qaysi gaz ajraladi?", ru: "Какой газ выделяется при фотосинтезе?", en: "Which gas does photosynthesis release?" }, [same("O₂"), same("CO₂"), same("N₂")], 0,
        { uz: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.", ru: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.", en: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂." }),
      q({ uz: "Harorat 45 °C dan oshsa nima bo‘ladi?", ru: "Что будет выше 45 °C?", en: "What happens above 45 °C?" },
        [{ uz: "Jarayon to‘xtaydi: fermentlar buziladi", ru: "Процесс останавливается: ферменты разрушаются", en: "It stops: enzymes denature" }, { uz: "Ikki marta tezlashadi", ru: "Ускоряется вдвое", en: "It doubles" }], 0,
        { uz: "Fermentlar oqsil, yuqori haroratda shakli buziladi.", ru: "Ферменты — белки и теряют форму при нагреве.", en: "Enzymes are proteins and lose their shape when hot." }),
      q({ uz: "CO₂ juda kam bo‘lsa, yorug‘likni ko‘paytirish…", ru: "Если CO₂ очень мало, усиление света…", en: "With very little CO₂, adding more light…" },
        [{ uz: "deyarli yordam bermaydi", ru: "почти не помогает", en: "barely helps" }, { uz: "tezlikni 2 baravar oshiradi", ru: "удваивает скорость", en: "doubles the rate" }], 0,
        { uz: "Eng kam bo‘lgan omil jarayonni cheklaydi.", ru: "Процесс ограничивает самый дефицитный фактор.", en: "The scarcest factor limits the process." }),
    ],
  },
  {
    id: "mendel",
    title: { uz: "Genetika", ru: "Генетика", en: "Genetics" },
    goal: { uz: "Ota-onalarni tanlang va avlod nisbatini ko‘ring.", ru: "Выберите родителей и посмотрите потомство.", en: "Choose the parents and see the offspring ratio." },
    View: Mendel,
    questions: [
      q({ uz: "Aa × Aa chatishtirishda fenotip nisbati?", ru: "Расщепление по фенотипу при Aa × Aa?", en: "Phenotype ratio for Aa × Aa?" }, [same("3 : 1"), same("1 : 1"), same("1 : 2 : 1")], 0,
        { uz: "75% sariq, 25% yashil. 1:2:1 esa genotip nisbati.", ru: "75% жёлтых, 25% зелёных. 1:2:1 — по генотипу.", en: "75% yellow, 25% green. 1:2:1 is the genotype ratio." }),
      q({ uz: "AA × aa avlodi qanday bo‘ladi?", ru: "Каким будет потомство AA × aa?", en: "What are the offspring of AA × aa?" }, [same("100% Aa"), same("50% aa"), same("100% AA")], 0,
        { uz: "Har bir avlod bittadan A va a oladi.", ru: "Каждый получает по одной A и a.", en: "Each gets one A and one a." }),
      q({ uz: "Yashil no‘xatning genotipi?", ru: "Генотип зелёного гороха?", en: "Genotype of a green pea?" }, [same("aa"), same("Aa"), same("AA")], 0,
        { uz: "Retsessiv belgi faqat gomozigota holda ko‘rinadi.", ru: "Рецессивный признак виден только в гомозиготе.", en: "A recessive trait shows only when homozygous." }),
    ],
  },
];
