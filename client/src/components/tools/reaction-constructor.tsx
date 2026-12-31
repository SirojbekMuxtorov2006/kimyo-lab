"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { FlaskConicalIcon, XIcon } from "lucide-react";
import { LabVessel } from "@/components/lab/lab-vessel";
import { Button } from "@/components/ui/button";
import { hasDrawing, MoleculeView } from "@/components/tools/molecule-view";
import { Link } from "@/i18n/navigation";
import { ANIONS, CATIONS } from "@/lib/lab/calculator";
import { combineIons, findReaction, GROUPS, itemById, ITEMS, partnersOf, SYNTHESES, yields, type Synthesis } from "@/lib/lab/constructor";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const DISCOVERED_KEY = "kimyolab-constructor-found";
const JOURNAL_KEY = "kimyolab-constructor-journal";

const TEXT = {
  uz: { title: "Moddalar konstruktori", intro: "Oddiy moddalar yoki ionlardan mahsulot hosil qiling.", reactions: "Reaksiyalar", molecules: "Molekulalar", example: "Misolni yuklash", score: "Topilgan", elements: "Elementlar", ions: "Ionlar", catalog: "Reaksiyalar katalogi", search: "Qidirish: H2O, xlor…", scheme: "Reaksiya sxemasi", formula: "Formula", structure: "Tuzilish", equationTab: "Molekulyar reaksiya", pickA: "A ni tanlang", pickB: "B ni tanlang", pickBoth: "A va B ni tanlang", amount: "miqdori, mol", heat: "Qizdirish", light: "Yorug‘lik bilan", temp: "Harorat, °C", flask: "Kolba", on: "Yoqish", off: "O‘chirish", result: "Natija", empty: "Hali natija yo‘q. Ikkita tarkibiy qismni tanlab, reaksiyani tekshiring.", run: "Reaksiyani boshlash", reset: "Qayta boshlash", equation: "Tenglama", observation: "Kuzatuv", products: "Mahsulot", left: "Ortib qoldi", none: "Bu juftlik uchun katalogda reaksiya yo‘q. Bu reaksiya umuman bo‘lmaydi degani emas.", needHeat: "Bu reaksiya uchun qizdirish kerak.", needLight: "Bu reaksiya uchun yorug‘lik yoki qizdirish kerak.", journal: "Jurnal", journalEmpty: "Jurnal bo‘sh.", cation: "Kationlar", anion: "Anionlar", lab: "Laboratoriyada sinash", clear: "Tozalash", note: "" },
  ru: { title: "Конструктор веществ", intro: "Получите продукт из простых веществ или ионов.", reactions: "Реакции", molecules: "Молекулы", example: "Загрузить пример", score: "Найдено", elements: "Элементы", ions: "Ионы", catalog: "Каталог реакций", search: "Поиск: H2O, хлор…", scheme: "Схема реакции", formula: "Формула", structure: "Строение", equationTab: "Молекулярная реакция", pickA: "Выберите A", pickB: "Выберите B", pickBoth: "Выберите A и B", amount: "количество, моль", heat: "Нагревание", light: "Освещение", temp: "Температура, °C", flask: "Колба", on: "Зажечь", off: "Погасить", result: "Результат", empty: "Пока нет результата. Выберите два компонента и проверьте реакцию.", run: "Запустить реакцию", reset: "Сбросить", equation: "Уравнение", observation: "Наблюдение", products: "Продукт", left: "В избытке", none: "Для этой пары в каталоге нет реакции. Это не значит, что она невозможна.", needHeat: "Для этой реакции нужно нагревание.", needLight: "Для этой реакции нужен свет или нагревание.", journal: "Журнал", journalEmpty: "Журнал пуст.", cation: "Катионы", anion: "Анионы", lab: "Проверить в лаборатории", clear: "Очистить", note: "Названия веществ и наблюдения пока на узбекском." },
  en: { title: "Substance constructor", intro: "Make a product from simple substances or ions.", reactions: "Reactions", molecules: "Molecules", example: "Load an example", score: "Found", elements: "Elements", ions: "Ions", catalog: "Reaction catalogue", search: "Search: H2O, chlorine…", scheme: "Reaction scheme", formula: "Formula", structure: "Structure", equationTab: "Molecular reaction", pickA: "Choose A", pickB: "Choose B", pickBoth: "Choose A and B", amount: "amount, mol", heat: "Heating", light: "Light", temp: "Temperature, °C", flask: "Flask", on: "Light burner", off: "Turn off", result: "Result", empty: "No result yet. Choose two components and check the reaction.", run: "Start reaction", reset: "Reset", equation: "Equation", observation: "Observation", products: "Product", left: "Left over", none: "The catalogue has no reaction for this pair. That does not mean none is possible.", needHeat: "This reaction needs heating.", needLight: "This reaction needs light or heating.", journal: "Journal", journalEmpty: "The journal is empty.", cation: "Cations", anion: "Anions", lab: "Try it in the lab", clear: "Clear", note: "Substance names and observations are in Uzbek for now." },
};

const SOLUBILITY: Record<string, string> = {
  E: "Eriydi: ionlar eritmada qoladi, cho‘kma tushmaydi.",
  K: "Kam eriydi: loyqalanish yoki oz cho‘kma kuzatiladi.",
  Ch: "Erimaydi: cho‘kma tushadi.",
  G: "Gaz ajraladi yoki modda suvda parchalanadi.",
  "-": "Bunday birikma suvli eritmada mavjud emas yoki beqaror.",
};

const read = (key: string): string[] => {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};
const write = (key: string, value: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode: progress just won't persist.
  }
};

const panel = "rounded-2xl border border-border bg-card p-4 shadow-sm";
const field = "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground";
const tabClass = (active: boolean) => cn("rounded-xl px-3 py-2 text-sm font-bold transition-colors", active ? "bg-primary text-primary-foreground" : "border border-border bg-background text-muted-foreground hover:border-primary");

export function ReactionConstructor() {
  const x = TEXT[asLang(useLocale())];
  const [mode, setMode] = React.useState<"elements" | "ions">("elements");
  const [a, setA] = React.useState<string | null>(null);
  const [b, setB] = React.useState<string | null>(null);
  const [cation, setCation] = React.useState<string | null>(null);
  const [anion, setAnion] = React.useState<string | null>(null);
  const [molA, setMolA] = React.useState(1);
  const [molB, setMolB] = React.useState(1);
  const [temp, setTemp] = React.useState(25);
  const [light, setLight] = React.useState(false);
  const [view, setView] = React.useState<"formula" | "structure" | "equation">("structure");
  const [ran, setRan] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [found, setFound] = React.useState<string[]>([]);
  const [journal, setJournal] = React.useState<string[]>([]);

  // Saved progress is read after mount so the server and first client render match.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setFound(read(DISCOVERED_KEY));
      setJournal(read(JOURNAL_KEY));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const heated = temp >= 60;
  const ionic = mode === "ions";
  const reaction = !ionic && a && b ? findReaction(a, b) : null;
  const compound = ionic && cation && anion ? combineIons(cation, anion) : null;
  const ready = ionic ? Boolean(compound) : Boolean(a && b);
  const conditionsMet = !reaction || reaction.needs === "none" || heated || (reaction.needs === "light" && light);
  const success = ran && (compound ? compound.state !== "-" : Boolean(reaction) && conditionsMet);
  const amounts = success && reaction && a && reaction.products.every((p) => p.coef > 0) ? yields(reaction, a, molA, molB) : null;
  const partners = !ionic && a && !b ? partnersOf(a) : [];
  const needle = query.trim().toLowerCase();
  const items = ITEMS.filter((i) => `${i.id} ${i.formula} ${i.name}`.normalize("NFKC").toLowerCase().includes(needle));

  const changed = () => setRan(false);

  const pick = (id: string) => {
    changed();
    if (a === id) setA(null);
    else if (b === id) setB(null);
    else if (!a) setA(id);
    else setB(id);
  };

  const load = (r: Synthesis) => {
    setMode("elements");
    setA(r.a);
    setB(r.b);
    setMolA(r.aCoef);
    setMolB(r.bCoef);
    setTemp(r.needs === "heat" ? 80 : 25);
    setLight(r.needs === "light");
    setRan(false);
  };

  const reset = () => {
    setA(null);
    setB(null);
    setCation(null);
    setAnion(null);
    setMolA(1);
    setMolB(1);
    setTemp(25);
    setLight(false);
    setRan(false);
  };

  const run = () => {
    setRan(true);
    const line = compound ? (compound.state === "-" ? null : compound.equation) : reaction && conditionsMet ? reaction.equation : null;
    if (!line) return;
    const nextJournal = [line, ...journal.filter((entry) => entry !== line)].slice(0, 20);
    setJournal(nextJournal);
    write(JOURNAL_KEY, nextJournal);
    const id = reaction && SYNTHESES.some((s) => s.id === reaction.id) ? reaction.id : null;
    if (id && !found.includes(id)) {
      const nextFound = [...found, id];
      setFound(nextFound);
      write(DISCOVERED_KEY, nextFound);
    }
  };

  const equation = compound ? compound.equation : reaction?.equation;
  const products = compound
    ? [{ formula: compound.formula, coef: 1, ions: [compound.cation.label, compound.anion.label] as [string, string] }]
    : (reaction?.products ?? []);
  const main = products[0];

  const slot = (letter: "A" | "B", id: string | null, clear: () => void, empty: string, formula?: string, name?: string) => (
    <button type="button" onClick={() => { clear(); changed(); }} disabled={!id} aria-label={id ? `${x.clear}: ${formula}` : empty} className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-muted px-3 py-2.5 text-left">
      <span className="text-xs font-bold text-muted-foreground">{letter}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-extrabold text-foreground">{id ? formula : empty}</span>
        {id ? <span className="block truncate text-xs text-muted-foreground">{name}</span> : null}
      </span>
      {id ? <XIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
    </button>
  );

  const catIon = CATIONS.find((c) => c.id === cation);
  const anIon = ANIONS.find((c) => c.id === anion);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span aria-current="page" className={tabClass(true)}>{x.reactions}</span>
        <Link href="/molecules" className={tabClass(false)}>{x.molecules}</Link>
        {x.note ? <p className="text-xs text-muted-foreground">{x.note}</p> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)_320px]">
        {/* Substances */}
        <div className={cn(panel, "min-w-0 space-y-3 lg:max-h-[52rem] lg:overflow-y-auto")}>
          <h1 className="text-xl font-black text-foreground">{x.title}</h1>
          <p className="text-sm text-muted-foreground">{x.intro}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => load(SYNTHESES[0])}>{x.example}</Button>
            <span className="rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">{x.score}: {found.length} / {SYNTHESES.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["elements", "ions"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => { setMode(id); changed(); }} className={tabClass(mode === id)}>
                {id === "elements" ? x.elements : x.ions}
              </button>
            ))}
          </div>

          {!ionic ? (
            <>
              <details className="border-y border-border py-2">
                <summary className="cursor-pointer text-sm font-bold text-primary">{x.catalog}</summary>
                <ul className="mt-2 max-h-52 space-y-1 overflow-y-auto">
                  {SYNTHESES.map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => load(r)} className="w-full rounded-lg px-2 py-1.5 text-left font-mono text-xs text-foreground hover:bg-muted">{r.equation}</button>
                    </li>
                  ))}
                </ul>
              </details>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={x.search} aria-label={x.search} className={field} />
              {GROUPS.map((group) => {
                const list = items.filter((i) => i.group === group);
                if (!list.length) return null;
                return (
                  <div key={group}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{group}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {list.map((i) => {
                        const active = a === i.id || b === i.id;
                        return (
                          <button key={i.id} type="button" aria-pressed={active} onClick={() => pick(i.id)} className={cn("relative min-w-0 rounded-xl border px-3 py-2 text-left transition-colors", active ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary")}>
                            <span className="block text-base font-extrabold text-foreground">{i.formula}</span>
                            <span className="block truncate text-[11px] text-muted-foreground">{i.name}</span>
                            {partners.includes(i.id) ? <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" aria-hidden="true" /> : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            ([[x.cation, CATIONS, cation, setCation], [x.anion, ANIONS, anion, setAnion]] as const).map(([title, list, selected, select]) => (
              <div key={title}>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {list.map((ion) => (
                    <button key={ion.id} type="button" title={ion.name} aria-pressed={selected === ion.id} onClick={() => { select(ion.id); changed(); }} className={cn("rounded-xl border py-2 text-sm font-bold", selected === ion.id ? "border-primary bg-primary/10 text-foreground" : "border-border bg-background text-foreground hover:border-primary")}>
                      {ion.label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Scheme */}
        <div className="min-w-0 space-y-4">
          <div className={panel}>
            <h2 className="text-sm font-extrabold text-foreground">{x.scheme}</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {([["formula", x.formula], ["structure", x.structure], ["equation", x.equationTab]] as const).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={tabClass(view === id)}>{label}</button>
              ))}
            </div>
            <div className="mt-3 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              {ionic
                ? slot("A", cation, () => setCation(null), x.pickA, catIon?.label, catIon?.name)
                : slot("A", a, () => setA(null), x.pickA, itemById(a ?? "")?.formula, itemById(a ?? "")?.name)}
              <span className="text-center font-black text-primary" aria-hidden="true">+</span>
              {ionic
                ? slot("B", anion, () => setAnion(null), x.pickB, anIon?.label, anIon?.name)
                : slot("B", b, () => setB(null), x.pickB, itemById(b ?? "")?.formula, itemById(b ?? "")?.name)}
              <span className="text-center font-black text-primary" aria-hidden="true">→</span>
              <span className="flex min-w-0 flex-1 items-center rounded-xl bg-muted px-3 py-2.5 font-extrabold text-foreground">{success ? products.map((p) => p.formula).join(" + ") : "—"}</span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {!ionic ? (
                <>
                  <label className="text-xs font-bold text-muted-foreground">A {x.amount}
                    <input type="number" min={0} step={0.5} value={molA} onChange={(e) => { setMolA(Math.max(0, Number(e.target.value))); changed(); }} className={field} />
                  </label>
                  <label className="text-xs font-bold text-muted-foreground">B {x.amount}
                    <input type="number" min={0} step={0.5} value={molB} onChange={(e) => { setMolB(Math.max(0, Number(e.target.value))); changed(); }} className={field} />
                  </label>
                </>
              ) : null}
              <label className="text-xs font-bold text-muted-foreground">{x.temp}
                <input type="number" min={0} max={1000} value={temp} onChange={(e) => { setTemp(Number(e.target.value)); changed(); }} className={field} />
              </label>
            </div>
            {!ionic ? (
              <div className="mt-3 flex flex-wrap gap-5 text-sm font-bold text-foreground">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={heated} onChange={(e) => { setTemp(e.target.checked ? 80 : 25); changed(); }} className="size-4 accent-[var(--primary)]" /> {x.heat}
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={light} onChange={(e) => { setLight(e.target.checked); changed(); }} className="size-4 accent-[var(--primary)]" /> {x.light}
                </label>
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
            <div className={cn(panel, "flex min-h-64 flex-col justify-center text-center")}>
              {!success || !main ? (
                <p className="text-sm text-muted-foreground">{ready ? x.run : x.pickBoth}</p>
              ) : view === "equation" ? (
                <p className="break-words font-mono text-2xl font-black text-foreground">{equation}</p>
              ) : view === "formula" ? (
                <p className="break-words font-mono text-4xl font-black text-foreground">{products.map((p) => p.formula).join(" + ")}</p>
              ) : (
                <div className={cn("grid gap-4", products.length > 1 && "sm:grid-cols-2")}>
                  {products.map((p) => (
                    <figure key={p.formula}>
                      {p.ions || hasDrawing(p.formula) ? <MoleculeView formula={p.formula} ions={p.ions} /> : <p className="py-10 font-mono text-3xl font-black text-foreground">{p.formula}</p>}
                      <figcaption className="mt-1 font-bold text-foreground">{p.formula}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
            <div className={cn(panel, "flex flex-col items-center gap-3")}>
              <p className="self-start text-sm font-extrabold text-foreground">{x.flask}</p>
              <div className="flex h-44 justify-center">
                <LabVessel vessel="flask" contents={[]} heated={heated} bubbling={success} shaking={false} className="h-full w-auto" />
              </div>
              <Button type="button" size="sm" variant={heated ? "default" : "outline"} aria-pressed={heated} onClick={() => { setTemp(heated ? 25 : 80); changed(); }}>
                {heated ? x.off : x.on}
              </Button>
            </div>
          </div>
        </div>

        {/* Result */}
        <div className={cn(panel, "flex min-w-0 flex-col gap-3 lg:col-span-2 xl:col-span-1")}>
          <h2 className="text-xl font-black text-foreground">{x.result}</h2>
          <div aria-live="polite" className="space-y-3 text-sm">
            {!ran ? (
              <p className="rounded-xl border border-border p-4 text-center text-muted-foreground">{x.empty}</p>
            ) : success ? (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{x.equation}</p>
                  <p className="mt-1 break-words font-mono text-base font-bold text-foreground">{equation}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{x.observation}</p>
                  <p className="mt-1 rounded-xl bg-muted p-3 text-foreground">{compound ? SOLUBILITY[compound.state] : reaction?.observation}</p>
                  {reaction?.note ? <p className="mt-2 text-muted-foreground">{reaction.note}</p> : null}
                  {compound?.note ? <p className="mt-2 text-muted-foreground">{compound.note}</p> : null}
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{x.products}</p>
                  {(amounts?.products ?? products.map((p) => ({ formula: p.formula, mol: null }))).map((p) => (
                    <p key={p.formula} className="mt-1 font-bold text-foreground">{p.formula}{p.mol === null ? "" : ` · ${Number(p.mol.toFixed(2))} mol`}</p>
                  ))}
                  {amounts?.excess.map((left) => (
                    <p key={left.id} className="mt-1 text-muted-foreground">{x.left}: {itemById(left.id)?.formula} · {Number(left.mol.toFixed(2))} mol</p>
                  ))}
                </div>
              </>
            ) : (
              <p className="rounded-xl border border-border p-4 text-muted-foreground">
                {compound ? SOLUBILITY["-"] : !reaction ? x.none : reaction.needs === "light" ? x.needLight : x.needHeat}
              </p>
            )}
          </div>
          <Button type="button" variant="accentGradient" disabled={!ready} onClick={run}>
            <FlaskConicalIcon className="size-4" aria-hidden="true" /> {ready ? x.run : x.pickBoth}
          </Button>
          <Button type="button" variant="outline" onClick={reset}>{x.reset}</Button>
          <Link href="/virtual-lab?exp=free" className="text-sm font-bold text-primary hover:underline">{x.lab} →</Link>
          <details className="border-t border-border pt-3">
            <summary className="cursor-pointer text-sm font-bold text-foreground">{x.journal} ({journal.length})</summary>
            {journal.length ? (
              <ul className="mt-2 space-y-1">
                {journal.map((entry) => (
                  <li key={entry} className="break-words rounded-lg bg-muted px-2 py-1.5 font-mono text-xs text-foreground">{entry}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">{x.journalEmpty}</p>
            )}
          </details>
        </div>
      </div>
    </div>
  );
}
