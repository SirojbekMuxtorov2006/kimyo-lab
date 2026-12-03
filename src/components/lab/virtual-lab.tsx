"use client";

import * as React from "react";
import {
  Atom,
  Beaker,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Droplet,
  Eraser,
  Flame,
  FlaskConical,
  FlaskRound,
  Gauge,
  Grip,
  HelpCircle,
  History,
  Lightbulb,
  Maximize,
  Minus,
  MousePointer2,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Shovel,
  TestTube,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { playPourSound, playBubbleSound, playSuccessChime } from "@/lib/lab/sound";
import { Link } from "@/i18n/navigation";
import {
  elementShelf,
  estimatePh,
  reactions,
  runReactions,
  scenarioSteps,
  scenarios,
  shelf,
  substances,
  vesselInfo,
  type LabState,
  type Reaction,
  type ReactionRun,
  type Scenario,
  type Substance,
  type Vessel,
} from "@/lib/lab/chemistry";
import { ELEMENT_BY_SYMBOL, explainNoReactionForElements } from "@/lib/lab/elements-lab";
import type { ProblemBuildConfig } from "@/lib/lab/problems";
import { posterCells, type Block } from "@/lib/lab/periodic";
import { LabVessel } from "./lab-vessel";
import { LabDialogs, type LabDialog } from "./lab-dialogs";
import { SidebarElementsExplorer } from "./periodic-lab-panel";
import { ProblemTutor } from "./problem-tutor";
import { AccountLink } from "@/components/layout/account-link";
import { trackClientEvent } from "@/lib/analytics";
import { api, useSession } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Mode = "demo" | "practice" | "free" | "exam";
type Hints = "short" | "detailed" | "none";
type Tool = "select" | "pipette" | "spatula" | "tongs";
type LeftTab = "equipment" | "elements" | "reagents" | "heating" | "measure" | "notes";
type RightTab = "guide" | "conditions" | "result" | "problems" | "journal";
type Selection = { kind: "reagent" | "content"; id: string } | { kind: "vessel"; id: Vessel } | null;

interface UndoSnapshot {
  vessel: Vessel | null;
  contents: string[];
  heated: boolean;
  history: string[];
  lastRun: { performed: Reaction[] } | null;
}

interface JournalEntry {
  at: string;
  equation: string;
  scenario: string;
}

const JOURNAL_KEY = "kimyolab-lab-journal";
const NOTES_KEY = "kimyolab-lab-notes";
const MAX_CONTENTS = 6;
const vesselOrder: Vessel[] = ["tube", "flask", "round", "beaker", "dish"];
const vesselIcons: Record<Vessel, typeof FlaskConical> = {
  tube: TestTube,
  flask: FlaskConical,
  round: FlaskRound,
  beaker: Beaker,
  dish: Droplet,
};
const catalogCategories = [
  "Idishlar",
  "118 Element",
  "Kislotalar",
  "Asoslar",
  "Tuzlar",
  "Metallar",
  "Metallmaslar",
  "Oksidlar",
  "Indikatorlar",
  "Suv",
] as const;

const bottleStyles: Record<Substance["category"], string> = {
  Kislotalar: "from-rose-200 to-rose-300",
  Asoslar: "from-emerald-200 to-emerald-300",
  Tuzlar: "from-sky-200 to-sky-300",
  Indikatorlar: "from-violet-200 to-violet-300",
  Metallar: "from-zinc-200 to-zinc-300",
  Metallmaslar: "from-lime-200 to-teal-300",
  "Inert gazlar": "from-cyan-200 to-indigo-200",
  Oksidlar: "from-amber-200 to-amber-300",
  Suv: "from-cyan-100 to-cyan-200",
  Mahsulot: "from-slate-200 to-slate-300",
};

const blockStyles: Record<Block, string> = {
  s: "bg-rose-300 hover:bg-rose-200",
  d: "bg-amber-200 hover:bg-amber-100",
  p: "bg-sky-300 hover:bg-sky-200",
  noble: "bg-indigo-300 hover:bg-indigo-200",
  f: "bg-violet-300 hover:bg-violet-200",
};

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "demo", label: "Namoyish", hint: "Namoyish: tajriba bosqichma-bosqich avtomatik bajariladi." },
  { id: "practice", label: "Amaliyot", hint: "Amaliyot: mos asboblardan foydalanib, qurilmani yig‘ing." },
  { id: "free", label: "Erkin", hint: "Erkin: 118 element va reaktivlarni istalgancha aralashtirib sinang." },
  { id: "exam", label: "Baholash", hint: "Baholash: bosqichlar yashirilgan — tajribani mustaqil bajaring." },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); data just won't persist.
  }
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function VirtualLab({ initialScenario }: { initialScenario?: string }) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rightTabRefs = React.useRef<Record<RightTab, HTMLButtonElement | null>>({
    guide: null,
    conditions: null,
    result: null,
    problems: null,
    journal: null,
  });
  const rightTabIdPrefix = React.useId();
  // Bumped on reset: pending reactions and demo steps check it and stop if stale.
  const demoToken = React.useRef(0);
  const resultSaved = React.useRef(false);

  const [scenarioId, setScenarioId] = React.useState(
    scenarios.some((s) => s.id === initialScenario) ? initialScenario! : "reagents"
  );
  const [mode, setMode] = React.useState<Mode>(initialScenario === "free" ? "free" : "practice");
  const [hints, setHints] = React.useState<Hints>("short");
  const [guided, setGuided] = React.useState(true);
  const [tool, setTool] = React.useState<Tool>("select");
  const [leftTab, setLeftTab] = React.useState<LeftTab>("equipment");
  const [rightTab, setRightTab] = React.useState<RightTab>("guide");
  const [leftOpen, setLeftOpen] = React.useState(true);
  const [rightOpen, setRightOpen] = React.useState(true);
  const [catalogOpen, setCatalogOpen] = React.useState(false);
  const [catalogCategory, setCatalogCategory] = React.useState<(typeof catalogCategories)[number]>("Idishlar");
  const [dialog, setDialog] = React.useState<LabDialog>(null);

  const [selectedElementSymbol, setSelectedElementSymbol] = React.useState("Na");
  const [problemConfig, setProblemConfig] = React.useState<ProblemBuildConfig>({
    type: "stoichiometry",
    difficulty: "medium",
    elementSymbol: "Na",
    reactionId: "carbonate-marble",
  });

  const [vessel, setVessel] = React.useState<Vessel | null>(null);
  const [contents, setContents] = React.useState<string[]>([]);
  const [undoStack, setUndoStack] = React.useState<UndoSnapshot[]>([]);
  const [heated, setHeated] = React.useState(false);
  const [warm, setWarm] = React.useState(false);
  const [history, setHistory] = React.useState<string[]>([]);
  const [lastRun, setLastRun] = React.useState<{ performed: Reaction[] } | null>(null);
  const [running, setRunning] = React.useState(false);
  const [demoPlaying, setDemoPlaying] = React.useState(false);
  const [gas, setGas] = React.useState(false);
  const [selected, setSelected] = React.useState<Selection>(null);
  const [zoom, setZoom] = React.useState(100);
  const [message, setMessage] = React.useState<string | null>(null);
  const [mistakes, setMistakes] = React.useState(0);
  const [verdict, setVerdict] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [journal, setJournal] = React.useState<JournalEntry[]>([]);
  const [notes, setNotes] = React.useState("");
  const { data: session } = useSession();

  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const currentScenario = scenario;
  const steps = scenarioSteps(scenario);
  const labState: LabState = { vessel: vessel ?? "tube", contents, heated, history };
  const doneSteps = vessel ? steps.map((step) => step.done(labState)) : steps.map(() => false);
  const completed = doneSteps.filter(Boolean).length;
  const nextStepIndex = doneSteps.indexOf(false);
  const busy = running || demoPlaying;

  const activePosterElement = ELEMENT_BY_SYMBOL[selectedElementSymbol] ?? ELEMENT_BY_SYMBOL.Na;
  const latestReaction = lastRun?.performed.at(-1) ?? null;

  React.useEffect(() => {
    if (!gas) return;
    const timer = window.setTimeout(() => setGas(false), 4500);
    return () => window.clearTimeout(timer);
  }, [gas]);

  // Stop a running demo when the component unmounts.
  React.useEffect(() => () => void (demoToken.current += 1), []);

  // Scroll selected right-panel tab into view inside its horizontal scroller (modern tabs UX).
  React.useEffect(() => {
    rightTabRefs.current[rightTab]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      container: "nearest",
    } as ScrollIntoViewOptions);
  }, [rightTab]);

  // What guided mode points at next.
  const guideTarget: { kind: "vessel" | "reagent"; id: string } | null = (() => {
    if (!guided || mode === "exam" || mode === "free" || scenario.targets.length === 0) return null;
    if (scenario.vessel && vessel !== scenario.vessel && !history.includes(scenario.targets[0])) {
      return { kind: "vessel", id: scenario.vessel };
    }
    const reagent = scenario.reagents.find((id) => !contents.includes(id) && !history.includes(scenario.targets[0]));
    return reagent ? { kind: "reagent", id: reagent } : null;
  })();

  function snapshot() {
    setUndoStack((stack) => [...stack.slice(-19), { vessel, contents, heated, history, lastRun }]);
  }

  function resetLab() {
    demoToken.current += 1;
    setDemoPlaying(false);
    setVessel(null);
    setContents([]);
    setUndoStack([]);
    setHeated(false);
    setWarm(false);
    setHistory([]);
    setLastRun(null);
    setRunning(false);
    setGas(false);
    setSelected(null);
    setMistakes(0);
    setVerdict(null);
    setMessage(null);
    resultSaved.current = false;
  }

  function selectScenario(id: string) {
    resetLab();
    setScenarioId(id);
    setMode(id === "free" ? "free" : mode === "free" ? "practice" : mode);
    setRightTab("guide");
    const sc = scenarios.find((s) => s.id === id);
    if (sc?.targets[0]) {
      setProblemConfig((prev) => ({
        ...prev,
        type: "stoichiometry",
        reactionId: sc.targets[0],
        massGrams: undefined,
      }));
    }
  }

  function placeVessel(id: Vessel) {
    if (busy) return;
    if (vessel !== id) snapshot();
    setVessel(id);
    setSelected({ kind: "vessel", id });
    setMessage(`${vesselInfo[id].name} stolga qo‘yildi.`);
  }

  function addReagent(id: string, via: Tool | "auto" = "auto", autoPlaceBeaker = false) {
    if (busy) return;
    const s = substances[id];
    if (!s) return;
    let activeVessel = vessel;
    if (!activeVessel) {
      if (autoPlaceBeaker) {
        activeVessel = "beaker";
        setVessel("beaker");
      } else {
        setMessage("Avval idish tanlang: “Jihozlar” yoki “Tezkor kirish”dan.");
        return;
      }
    }
    if (via === "pipette" && s.state === "s") {
      setMistakes((m) => m + 1);
      setMessage(`${s.formula} — qattiq modda. Uni shpatel bilan oling.`);
      return;
    }
    if (via === "spatula" && s.state !== "s") {
      setMistakes((m) => m + 1);
      setMessage(`${s.formula} — eritma yoki gaz. Uni pipetka bilan qo‘shing.`);
      return;
    }
    if (contents.includes(id)) {
      setMessage(`${s.formula} idishda allaqachon bor.`);
      return;
    }
    if (contents.length >= MAX_CONTENTS) {
      setMessage("Idish to‘ldi. Keraksiz moddani olib tashlang yoki idishni tozalang.");
      return;
    }
    snapshot();
    playPourSound();
    setContents((prev) => [...prev, id]);
    setVerdict(null);
    if (s.atomicNumber) setSelectedElementSymbol(s.id);
    setMessage(
      `${s.formula} (${s.name}) ${vesselInfo[activeVessel].name.toLowerCase()}ga qo‘shildi.`
    );
  }

  function openProblemForElement(symbol: string) {
    setSelectedElementSymbol(symbol);
    setProblemConfig({
      type: "atom",
      difficulty: problemConfig.difficulty ?? "medium",
      elementSymbol: symbol,
    });
    setRightOpen(true);
    setRightTab("problems");
    setMessage(`${symbol} (${ELEMENT_BY_SYMBOL[symbol]?.name.uz ?? symbol}) bo‘yicha masala tuzildi!`);
  }

  function openProblemForReaction(reaction: Reaction) {
    setProblemConfig({
      type: "stoichiometry",
      difficulty: problemConfig.difficulty ?? "medium",
      reactionId: reaction.id,
      elementSymbol: reaction.reactants.find((r) => Boolean(ELEMENT_BY_SYMBOL[r])) ?? selectedElementSymbol,
    });
    setRightOpen(true);
    setRightTab("problems");
  }

  function onBottleClick(id: string) {
    if (tool === "pipette" || tool === "spatula") return addReagent(id, tool);
    if (tool === "tongs") {
      setMessage("Qisqich idishdagi qattiq moddani olish uchun. Idishdagi moddani tanlang.");
      return;
    }
    setSelected({ kind: "reagent", id });
    if (substances[id]?.atomicNumber) setSelectedElementSymbol(id);
    setMessage(`${substances[id].formula} tanlandi — pipetka, shpatel yoki “+” bilan qo‘shing.`);
  }

  function removeFromVessel(id: string) {
    if (busy) return;
    snapshot();
    setContents(contents.filter((c) => c !== id));
    setSelected(null);
    setMessage(`${substances[id].formula} idishdan olib tashlandi.`);
  }

  function onContentClick(id: string) {
    if (tool === "tongs") {
      if (substances[id].state !== "s") {
        setMistakes((m) => m + 1);
        setMessage("Qisqich bilan faqat qattiq moddani olish mumkin.");
        return;
      }
      return removeFromVessel(id);
    }
    setSelected({ kind: "content", id });
    if (substances[id]?.atomicNumber) setSelectedElementSymbol(id);
    setMessage(`Idishdagi ${substances[id].formula} tanlandi.`);
  }

  function removeSelected() {
    if (selected?.kind === "content") return removeFromVessel(selected.id);
    if (selected?.kind === "vessel" && vessel) {
      snapshot();
      setVessel(null);
      setContents([]);
      setHeated(false);
      setSelected(null);
      setMessage("Idish stoldan olib tashlandi.");
      return;
    }
    setMessage("Olib tashlash uchun idishdagi modda yoki idishni tanlang.");
  }

  function clearVessel() {
    if (busy) return;
    snapshot();
    setContents([]);
    setHeated(false);
    setWarm(false);
    setGas(false);
    setSelected(null);
    setMessage("Idish tozalandi.");
  }

  function undo() {
    const previous = undoStack.at(-1);
    if (!previous || busy) return;
    setUndoStack(undoStack.slice(0, -1));
    setVessel(previous.vessel);
    setContents(previous.contents);
    setHeated(previous.heated);
    setHistory(previous.history);
    setLastRun(previous.lastRun);
    setGas(false);
    setVerdict(null);
    setMessage("Oxirgi amal bekor qilindi.");
  }

  function toggleHeat() {
    if (busy) return;
    if (!vessel) {
      setMessage("Qizdirish uchun avval idish qo‘ying.");
      return;
    }
    snapshot();
    setHeated(!heated);
    setMessage(heated ? "Qizdirgich o‘chirildi." : "Qizdirgich yoqildi.");
  }

  function commitRun(result: ReactionRun, sc: Scenario = scenario, attemptedContents: string[] = contents) {
    setLastRun({ performed: result.performed });
    setRightTab("result");
    if (result.performed.length === 0) {
      if (mode !== "free") setMistakes((m) => m + 1);
      const elementReason = explainNoReactionForElements(attemptedContents, heated);
      setMessage(elementReason ?? "Reaksiya kuzatilmadi.");
      return;
    }
    setContents(result.contents);
    setHistory((h) => [...h, ...result.performed.map((r) => r.id)]);
    resultSaved.current = false;
    playSuccessChime();
    if (result.performed.some((r) => r.products.some((p) => substances[p]?.state === "g"))) {
      setGas(true);
      playBubbleSound();
    }
    if (
      result.performed.some(
        (r) =>
          r.type.includes("Neytrallanish") ||
          r.type.includes("ishqoriy") ||
          r.id === "magnesium-hcl"
      )
    ) {
      setWarm(true);
    }
    const lastPerf = result.performed.at(-1)!;
    setMessage(lastPerf.observation);

    const entries = result.performed.map((r) => ({
      at: new Date().toISOString(),
      equation: r.equation,
      scenario: sc.title,
    }));
    const next = [...entries.reverse(), ...readStorage<JournalEntry[]>(JOURNAL_KEY, [])].slice(0, 30);
    setJournal(next);
    writeStorage(JOURNAL_KEY, next);
    if (session) {
      void api("/lab/journal", { body: { entries } }).catch(() => undefined);
    }
  }

  async function loadJournal() {
    if (!session) {
      setJournal(readStorage<JournalEntry[]>(JOURNAL_KEY, []));
      return;
    }
    try {
      const res = await api<{ entries: JournalEntry[] }>("/lab/journal");
      setJournal(res.entries);
    } catch {
      setJournal(readStorage<JournalEntry[]>(JOURNAL_KEY, []));
    }
  }

  function saveResult(result: { success: boolean; score: number | null }) {
    if (!session || resultSaved.current) return;
    resultSaved.current = true;
    void api("/lab/results", {
      body: {
        scenario: scenario.title,
        mode,
        score: result.score,
        success: result.success,
        stepsDone: completed,
        stepsTotal: steps.length,
        mistakes,
      },
    }).catch(() => undefined);
  }

  function startReaction() {
    if (busy) return;
    if (!vessel || contents.length === 0) {
      setMessage("Idishga reaktiv yoki element qo‘shing, so‘ng reaksiyani boshlang.");
      return;
    }
    snapshot();
    trackClientEvent("lab_start", { scenario: scenario.id, mode, reagents: contents });
    setRunning(true);
    const token = demoToken.current;
    const runContents = contents;
    const runHeated = heated;
    window.setTimeout(() => {
      if (demoToken.current !== token) return;
      setRunning(false);
      commitRun(runReactions(runContents, runHeated), scenario, runContents);
    }, 900);
  }

  async function playDemo(sc: Scenario = currentScenario) {
    if (sc.targets.length === 0) {
      setMessage("Namoyish uchun ssenariy tanlang.");
      return;
    }
    resetLab();
    const token = ++demoToken.current;
    const alive = () => demoToken.current === token;
    setDemoPlaying(true);
    setRightTab("guide");

    const target = sc.vessel ?? "beaker";
    await wait(500);
    if (!alive()) return;
    setVessel(target);
    setMessage(`${vesselInfo[target].name} stolga qo‘yildi.`);

    let current: string[] = [];
    for (const id of sc.reagents) {
      await wait(900);
      if (!alive()) return;
      current = [...current, id];
      setContents(current);
      setMessage(`${substances[id].formula} qo‘shildi.`);
    }

    let isHeated = false;
    if (sc.heat && reactions.find((r) => r.id === sc.targets[0])?.requiresHeat) {
      await wait(800);
      if (!alive()) return;
      isHeated = true;
      setHeated(true);
      setMessage("Qizdirgich yoqildi.");
    }
    for (let pass = 0; pass < 2; pass++) {
      await wait(800);
      if (!alive()) return;
      setRunning(true);
      await wait(900);
      if (!alive()) return;
      setRunning(false);
      const beforeContents = current;
      const result = runReactions(current, isHeated);
      current = result.contents;
      commitRun(result, sc, beforeContents);
      if (!sc.heat || isHeated) break;
      await wait(1400);
      if (!alive()) return;
      isHeated = true;
      setHeated(true);
      setRightTab("guide");
      setMessage("Qizdirgich yoqildi.");
    }
    setDemoPlaying(false);
  }

  function chooseMode(next: Mode) {
    setVerdict(null);
    if (next === "free") {
      selectScenario("free");
      setMode("free");
      return;
    }
    let target = scenario;
    if (scenario.id === "free") {
      resetLab();
      target = scenarios.find((s) => s.id === "reagents")!;
      setScenarioId(target.id);
    }
    setMode(next);
    if (next === "demo") void playDemo(target);
  }

  function checkResult() {
    if (scenario.targets.length === 0) {
      setVerdict(
        history.length > 0
          ? { ok: true, text: `Erkin rejimda ${history.length} ta reaksiya bajarildi. Natijalar jurnalda saqlandi.` }
          : { ok: false, text: "Hali reaksiya bajarilmadi." }
      );
      if (history.length > 0) saveResult({ success: true, score: null });
      return;
    }
    const done = scenario.targets.every((t) => history.includes(t));
    if (mode === "exam") {
      const score = Math.max(0, Math.round((completed / steps.length) * 100) - mistakes * 10);
      setVerdict({ ok: done, text: `Baho: ${score}/100. Bajarilgan bosqichlar: ${completed}/${steps.length}, xatolar: ${mistakes}.` });
      saveResult({ success: done, score });
      return;
    }
    setVerdict(
      done
        ? { ok: true, text: "To‘g‘ri! Tajriba muvaffaqiyatli bajarildi — endi “Masala” bo‘limida hisoblashni mashq qiling!" }
        : { ok: false, text: `Hali tugamadi. Keyingi qadam: ${steps[nextStepIndex]?.label ?? "reaksiyani boshlang"}.` }
    );
    if (done) saveResult({ success: true, score: Math.max(0, 100 - mistakes * 10) });
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.();
  }

  // The wall holds 12 bottles; the current scenario's reagents always get a place.
  const wallShelf = [...new Set([...scenario.reagents, ...shelf])].slice(0, 12);
  const temperature = heated ? 85 : warm ? 29 : 22;
  const ph = estimatePh(contents);
  const volume = contents.filter((id) => ["aq", "l"].includes(substances[id]?.state)).length * 10;
  const statusText =
    message ??
    (guided && nextStepIndex >= 0 && mode !== "exam" && mode !== "free"
      ? `Keyingi qadam: ${steps[nextStepIndex].label}`
      : "118 ta element yoki reaktivlardan tanlang va idishni stolga qo‘ying");
  const showSteps = mode !== "exam" && hints !== "none";

  const selectedLabel =
    selected?.kind === "vessel"
      ? { title: vesselInfo[selected.id].name, text: vesselInfo[selected.id].description }
      : selected
        ? {
            title: `${substances[selected.id].formula} — ${substances[selected.id].name}`,
            text: `${substances[selected.id].category}${
              substances[selected.id].atomicNumber ? ` · Z=${substances[selected.id].atomicNumber}` : ""
            } · ${substances[selected.id].state === "s" ? "qattiq (shpatel)" : substances[selected.id].state === "g" ? "gaz" : "eritma/suyuq (pipetka)"}${
              selected.kind === "content" ? " · idishda" : ""
            }`,
          }
        : null;

  const catalogCount =
    catalogCategory === "Idishlar"
      ? vesselOrder.length
      : catalogCategory === "118 Element"
        ? elementShelf.length
        : shelf.filter((id) => substances[id].category === catalogCategory).length;

  const panel = "rounded-2xl border border-white/10 bg-[#0B1F4D]/45 backdrop-blur-sm";
  const toolButton = (active: boolean) =>
    cn(
      "flex flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[12px] font-semibold transition-all disabled:opacity-40",
      active
        ? "border-[#713CF4]/60 bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white shadow-[0_6px_20px_-6px_rgba(113,60,244,0.85)]"
        : "border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-400/30 hover:bg-white/[0.08]"
    );
  const sectionLabel = "text-[11px] font-bold uppercase tracking-[0.12em] text-cyan-200/70";
  const noReactionElementExplanation =
    lastRun && lastRun.performed.length === 0 ? explainNoReactionForElements(contents, heated) : null;

  return (
    <div ref={rootRef} className="flex min-h-dvh flex-col bg-[#071638] text-slate-100 lg:h-dvh lg:overflow-hidden">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-[#071638]/95 px-4 backdrop-blur-xl">
        <Link href="/" className="group flex shrink-0 items-center gap-2" aria-label="Kimyo-Lab — bosh sahifa">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#20D7F5] via-[#2563EB] to-[#713CF4] p-[1px] shadow-[0_0_20px_-4px_rgba(32,215,245,0.6)]">
            <span className="flex size-full items-center justify-center rounded-[10px] bg-[#091A40]">
              <FlaskConical className="size-4 text-[#20D7F5]" aria-hidden="true" />
            </span>
          </span>
          <span className="whitespace-nowrap text-[16px] font-black tracking-tight text-white">
            Kimyo<span className="text-[#20D7F5]">-Lab</span>
          </span>
        </Link>
        <nav aria-label="Laboratoriya bo‘limlari" className="mx-auto flex min-w-0 items-center gap-1 overflow-x-auto text-[13px] font-semibold">
          <button
            type="button"
            onClick={() => setDialog("periodic")}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#20D7F5]/40 bg-[#20D7F5]/12 px-3 py-1.5 text-cyan-100 transition-colors hover:bg-[#20D7F5]/22"
          >
            <Atom className="size-3.5 text-[#20D7F5]" aria-hidden="true" />
            118 Element
          </button>
          <button
            type="button"
            onClick={() => setDialog("problems")}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1.5 text-emerald-100 transition-colors hover:bg-emerald-500/22"
          >
            <Calculator className="size-3.5 text-emerald-300" aria-hidden="true" />
            Masala ishlash
          </button>
          <button type="button" onClick={() => setDialog("solubility")} className="whitespace-nowrap rounded-full px-3 py-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
            Eruvchanlik
          </button>
          <span className="whitespace-nowrap rounded-full border border-[#713CF4]/60 bg-gradient-to-r from-[#2563EB]/30 to-[#713CF4]/35 px-3.5 py-1.5 text-white shadow-[0_0_18px_-6px_rgba(113,60,244,0.8)]" aria-current="page">
            Laboratoriya
          </span>
          <button type="button" onClick={() => setDialog("reactions")} className="whitespace-nowrap rounded-full px-3 py-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
            Reaksiyalar
          </button>
          <Link href="/periodic-table" className="whitespace-nowrap rounded-full px-3 py-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
            Ensiklopediya
          </Link>
          <button type="button" onClick={() => setDialog("guide")} className="whitespace-nowrap rounded-full px-3 py-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
            Qo‘llanma
          </button>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setDialog("guide")} aria-label="Yordam va qo‘llanma" className="flex size-8 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#713CF4] text-white shadow-sm">
            <HelpCircle className="size-4.5" aria-hidden="true" />
          </button>
          <AccountLink className="hidden text-[14px] text-white hover:text-[#20D7F5] sm:inline-flex" />
        </div>
      </header>

      <div
        className={cn(
          "grid min-h-0 flex-1 grid-cols-1",
          leftOpen && rightOpen && "lg:grid-cols-[310px_minmax(0,1fr)_360px]",
          leftOpen && !rightOpen && "lg:grid-cols-[310px_minmax(0,1fr)_56px]",
          !leftOpen && rightOpen && "lg:grid-cols-[56px_minmax(0,1fr)_360px]",
          !leftOpen && !rightOpen && "lg:grid-cols-[56px_minmax(0,1fr)_56px]"
        )}
      >
        {/* Left panel */}
        <aside aria-label="Laboratoriya jihozlari va 118 element paneli" className="order-2 min-h-0 overflow-y-auto border-white/10 bg-[#091A40] lg:order-1 lg:border-r">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 p-3">
            {leftOpen ? <h2 className="pl-1 text-[15px] font-bold">Jihoz va 118 Element</h2> : null}
            <button
              type="button"
              onClick={() => setLeftOpen(!leftOpen)}
              aria-label={leftOpen ? "Chap panelni yig‘ish" : "Chap panelni ochish"}
              className="hidden size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/[0.07] lg:flex"
            >
              {leftOpen ? <PanelLeftClose className="size-4" aria-hidden="true" /> : <PanelLeftOpen className="size-4" aria-hidden="true" />}
            </button>
          </div>

          {leftOpen ? (
            <div className="space-y-4 p-3">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["equipment", "Jihozlar", FlaskConical],
                    ["elements", "118 Element", Atom],
                    ["reagents", "Reaktivlar", Beaker],
                    ["heating", "Qizdirish", Flame],
                    ["measure", "O‘lchashlar", Gauge],
                    ["notes", "Qaydlar", NotebookPen],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={leftTab === id}
                    onClick={() => {
                      if (id === "notes") setNotes(readStorage(NOTES_KEY, ""));
                      setLeftTab(id);
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-[13px] font-semibold transition-colors",
                      leftTab === id
                        ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white"
                        : id === "elements"
                          ? "border border-[#20D7F5]/30 bg-[#20D7F5]/[0.07] text-cyan-100 hover:bg-[#20D7F5]/15"
                          : "text-slate-300 hover:bg-white/[0.06]"
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>

              {leftTab === "elements" ? (
                <SidebarElementsExplorer
                  selectedSymbol={selectedElementSymbol}
                  onSelectSymbol={setSelectedElementSymbol}
                  contents={contents}
                  busy={busy}
                  onAddElement={(sym) => addReagent(sym, "auto", true)}
                  onBuildProblem={openProblemForElement}
                  onOpenFullTable={() => setDialog("periodic")}
                />
              ) : null}

              {leftTab !== "elements" ? (
                <>
                  <div className={cn(panel, "space-y-3 p-3")}>
                    <div>
                      <p className={sectionLabel}>Sahna amallari</p>
                      <p className="mt-0.5 text-[13.5px] font-semibold">Stoldagi jihozni tanlang</p>
                    </div>
                    <p className={sectionLabel}>Ko‘rish</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button type="button" onClick={() => setTool("select")} className={toolButton(tool === "select")}>
                        <MousePointer2 className="size-4" aria-hidden="true" />
                        Tanlash
                      </button>
                      <button type="button" onClick={() => setZoom((z) => Math.min(150, z + 10))} className={toolButton(false)}>
                        <ZoomIn className="size-4" aria-hidden="true" />
                        Yaqinroq
                      </button>
                      <button type="button" onClick={() => setZoom((z) => Math.max(60, z - 10))} className={toolButton(false)}>
                        <ZoomOut className="size-4" aria-hidden="true" />
                        Uzoqroq
                      </button>
                    </div>
                    <p className={sectionLabel}>Tajriba asboblari</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button type="button" onClick={() => setTool("pipette")} className={toolButton(tool === "pipette")}>
                        <Droplet className="size-4" aria-hidden="true" />
                        Pipetka
                      </button>
                      <button type="button" onClick={() => setTool("spatula")} className={toolButton(tool === "spatula")}>
                        <Shovel className="size-4" aria-hidden="true" />
                        Shpatel
                      </button>
                      <button type="button" onClick={() => setTool("tongs")} className={toolButton(tool === "tongs")}>
                        <Grip className="size-4" aria-hidden="true" />
                        Qisqich
                      </button>
                      <button type="button" onClick={() => setLeftTab("measure")} className={toolButton(leftTab === "measure")}>
                        <Gauge className="size-4" aria-hidden="true" />
                        O‘lchash
                      </button>
                      <button type="button" onClick={toggleHeat} disabled={busy} className={toolButton(heated)}>
                        <Flame className="size-4" aria-hidden="true" />
                        Qizdirish
                      </button>
                    </div>
                    <p className={sectionLabel}>Boshqarish</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button type="button" onClick={clearVessel} disabled={busy} className={toolButton(false)}>
                        <Eraser className="size-4" aria-hidden="true" />
                        Tozalash
                      </button>
                      <button type="button" onClick={removeSelected} disabled={busy} className={toolButton(false)}>
                        <Trash2 className="size-4" aria-hidden="true" />
                        Olib tashlash
                      </button>
                      <button type="button" onClick={undo} disabled={busy || undoStack.length === 0} className={toolButton(false)}>
                        <Undo2 className="size-4" aria-hidden="true" />
                        Bekor qilish
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#20D7F5]/30 bg-[#20D7F5]/[0.08] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#20D7F5]">Tanlangan jihoz</p>
                    <p className="mt-1 text-[14px] font-semibold">{selectedLabel?.title ?? "Jihoz tanlanmagan"}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-slate-400">
                      {selectedLabel?.text ?? "Katalogdan, 118 element jadvalidan yoki stoldan jihozni tanlang."}
                    </p>
                    {selected?.kind === "reagent" ? (
                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => addReagent(selected.id)}
                          disabled={busy}
                          className="flex-1 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#713CF4] py-2 text-[12.5px] font-semibold text-white hover:brightness-110"
                        >
                          Idishga qo‘shish
                        </button>
                        {substances[selected.id]?.atomicNumber ? (
                          <button
                            type="button"
                            onClick={() => openProblemForElement(selected.id)}
                            className="rounded-lg border border-[#20D7F5]/40 px-2.5 py-2 text-[12px] font-semibold text-cyan-200 hover:bg-[#20D7F5]/15"
                          >
                            Masala
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                    {selected?.kind === "content" ? (
                      <button
                        type="button"
                        onClick={() => removeFromVessel(selected.id)}
                        disabled={busy}
                        className="mt-2.5 w-full rounded-lg border border-white/15 py-2 text-[13px] font-semibold hover:bg-white/[0.07]"
                      >
                        Idishdan olib tashlash
                      </button>
                    ) : null}
                  </div>
                </>
              ) : null}

              {leftTab === "equipment" ? (
                <div>
                  <h3 className="text-[17px] font-bold">Jihozlar</h3>
                  <p className="mt-1 text-[12.5px] text-slate-400">Idishni stolga qo‘ying. Asosiy idish markaziy joyni egallaydi.</p>
                  <ul className="mt-3 space-y-2">
                    {vesselOrder.map((id) => {
                      const Icon = vesselIcons[id];
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => placeVessel(id)}
                            className={cn(
                              panel,
                              "flex w-full items-center gap-3 p-3 text-left hover:bg-white/[0.06]",
                              vessel === id && "border-teal-400/50",
                              guideTarget?.kind === "vessel" && guideTarget.id === id && "ring-2 ring-amber-300/70"
                            )}
                          >
                            <Icon className="size-5 shrink-0 text-sky-300" aria-hidden="true" />
                            <span className="min-w-0">
                              <span className="block text-[13.5px] font-semibold">{vesselInfo[id].name}</span>
                              <span className="block text-[12px] leading-snug text-slate-400">{vesselInfo[id].description}</span>
                            </span>
                            <span className="ml-auto shrink-0 text-[11.5px] font-semibold text-[#20D7F5]">
                              {vessel === id ? "stolda" : scenario.vessel === id ? "kerakli" : "qo‘yish"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {leftTab === "reagents" ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[17px] font-bold">Reaktivlar</h3>
                    <button
                      type="button"
                      onClick={() => setLeftTab("elements")}
                      className="text-[12px] font-semibold text-[#20D7F5] hover:underline"
                    >
                      118 Element →
                    </button>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400">Bosing — idishga qo‘shiladi ({contents.length}/{MAX_CONTENTS}).</p>
                  <ul className="mt-3 space-y-1.5">
                    {shelf.map((id) => (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => addReagent(id)}
                          disabled={busy}
                          className={cn(
                            panel,
                            "flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-white/[0.06]",
                            contents.includes(id) && "border-[#20D7F5]/45"
                          )}
                        >
                          <span className="w-16 shrink-0 text-[13.5px] font-semibold">{substances[id].formula}</span>
                          <span className="min-w-0 flex-1 truncate text-[12px] text-slate-400">{substances[id].name}</span>
                          <Plus className="size-4 shrink-0 text-[#20D7F5]" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {leftTab === "heating" ? (
                <div className="space-y-3">
                  <h3 className="text-[17px] font-bold">Qizdirish</h3>
                  <button
                    type="button"
                    onClick={toggleHeat}
                    disabled={busy}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-semibold",
                      heated ? "bg-orange-500/80 text-white" : "border border-white/10 hover:bg-white/[0.06]"
                    )}
                  >
                    <Flame className="size-4" aria-hidden="true" />
                    {heated ? "Spirt lampasini o‘chirish" : "Spirt lampasini yoqish"}
                  </button>
                  <p className="text-[13px] text-slate-400">
                    Harorat: <span className="font-semibold text-white">{temperature} °C</span>
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-slate-400">
                    Parchalanish (Cu(OH)₂, CaCO₃) va oddiy moddalarning kislorod/oltingugurt bilan birikish reaksiyalari qizdirilganda boradi.
                  </p>
                </div>
              ) : null}

              {leftTab === "measure" ? (
                <div>
                  <h3 className="text-[17px] font-bold">O‘lchashlar</h3>
                  <dl className="mt-3 grid grid-cols-2 gap-2">
                    {[
                      ["Harorat", `${temperature} °C`],
                      ["pH", ph === null ? "—" : String(ph)],
                      ["Hajm", `${volume} ml`],
                      ["Moddalar", String(contents.length)],
                    ].map(([label, value]) => (
                      <div key={label} className={cn(panel, "p-3")}>
                        <dt className="text-[11.5px] text-slate-400">{label}</dt>
                        <dd className="mt-0.5 text-[18px] font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-2 text-[12px] text-slate-500">pH — maktab darajasidagi taxminiy qiymat.</p>
                </div>
              ) : null}

              {leftTab === "notes" ? (
                <div>
                  <h3 className="text-[17px] font-bold">Qaydlar</h3>
                  <textarea
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      writeStorage(NOTES_KEY, e.target.value);
                    }}
                    rows={8}
                    aria-label="Tajriba qaydlari"
                    placeholder="Kuzatuv va hisoblash qaydlaringizni yozing — ular shu brauzerda saqlanadi."
                    className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-[#071638] p-3 text-[13.5px] text-slate-100 placeholder:text-slate-500"
                  />
                </div>
              ) : null}
            </div>
          ) : null}
        </aside>

        {/* Scene (Main workspace) */}
        <main className="order-1 flex min-h-0 flex-col lg:order-2">
          <h1 className="sr-only">Virtual Kimyo Laboratoriyasi — 118 ta element va masalalar ustaxonasi</h1>

          {/* Wall: shelf and interactive 118-element periodic table poster */}
          <div className="relative flex shrink-0 gap-5 bg-gradient-to-b from-[#59636f] to-[#424b56] px-5 pb-3 pt-4">
            <div className="min-w-0">
              <div className="grid grid-cols-4 gap-x-3 gap-y-4">
                {wallShelf.map((id) => {
                  const s = substances[id];
                  return (
                    <div key={id} className="relative w-[76px]">
                      <span className="absolute left-1/2 top-0 h-3 w-7 -translate-x-1/2 rounded-t-md bg-[#151a21]" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => onBottleClick(id)}
                        aria-label={`${s.formula} — ${s.name}`}
                        className={cn(
                          "mt-2.5 flex h-[72px] w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b p-1.5 shadow-[0_6px_14px_rgba(0,0,0,.25)] transition-transform hover:-translate-y-0.5",
                          bottleStyles[s.category],
                          contents.includes(id) && "ring-2 ring-teal-300",
                          selected?.kind === "reagent" && selected.id === id && "ring-2 ring-white",
                          guideTarget?.kind === "reagent" && guideTarget.id === id && "ring-2 ring-amber-300 animate-pulse"
                        )}
                      >
                        <span className="w-full rounded-md bg-white/90 px-1 py-1.5 text-center">
                          <span className="block truncate text-[12px] font-bold text-slate-900">{s.formula}</span>
                          <span className="block truncate text-[8.5px] text-slate-500">{s.category}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addReagent(id)}
                        aria-label={`${s.formula} (${s.name}) ni idishga qo‘shish`}
                        className="absolute -right-1.5 top-0 flex size-6 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#713CF4] text-white shadow hover:brightness-110"
                      >
                        <Plus className="size-3.5" strokeWidth={3} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#2b323b]" aria-hidden="true" />
            </div>

            {/* Interactive 118-element Periodic Table Poster on the wall */}
            <div className="ml-auto hidden w-[clamp(250px,38%,410px)] shrink-0 self-start rounded-lg bg-[#f5f1e8] p-2.5 shadow-[0_10px_24px_rgba(0,0,0,.3)] xl:block">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-slate-800">118 Element Davriy Jadvali</p>
                <button
                  type="button"
                  onClick={() => setDialog("periodic")}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-slate-700"
                >
                  Kattalashtirish
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px]">
                {posterCells.map((cell) => {
                  const isSel = cell.symbol === selectedElementSymbol;
                  const inVessel = contents.includes(cell.symbol);
                  return (
                    <button
                      key={cell.z}
                      type="button"
                      onClick={() => {
                        setSelectedElementSymbol(cell.symbol);
                        setSelected({ kind: "reagent", id: cell.symbol });
                      }}
                      aria-label={`${cell.z} ${cell.symbol} ${ELEMENT_BY_SYMBOL[cell.symbol]?.name.uz ?? ""}`}
                      style={{ gridRow: cell.row >= 9 ? cell.row + 1 : cell.row, gridColumn: cell.column }}
                      className={cn(
                        "flex aspect-square items-center justify-center rounded-[2px] text-[6.8px] font-extrabold text-slate-900 transition-transform",
                        blockStyles[cell.block],
                        isSel && "ring-2 ring-blue-700 scale-110 z-10",
                        inVessel && "ring-1 ring-emerald-700"
                      )}
                    >
                      {cell.symbol}
                    </button>
                  );
                })}
                <span style={{ gridRow: 8, gridColumn: 1 }} className="h-1" aria-hidden="true" />
              </div>

              {/* Selected element quick bar right on the poster */}
              <div className="mt-2 flex items-center justify-between gap-1.5 rounded bg-slate-900/90 px-2 py-1 text-[10.5px] text-white">
                <span className="truncate font-semibold">
                  #{activePosterElement.atomicNumber} {activePosterElement.symbol} — {activePosterElement.name.uz} (Ar={activePosterElement.atomicMass})
                </span>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => addReagent(activePosterElement.symbol, "auto", true)}
                    className="rounded bg-blue-600 px-1.5 py-0.5 font-bold hover:bg-blue-500 disabled:opacity-40"
                  >
                    + Idishga
                  </button>
                  <button
                    type="button"
                    onClick={() => openProblemForElement(activePosterElement.symbol)}
                    className="rounded bg-emerald-600 px-1.5 py-0.5 font-bold hover:bg-emerald-500"
                  >
                    Masala
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Control strip */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-y border-white/10 bg-[#0B1F4D]/80 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.04]">
              <button type="button" onClick={() => setZoom((z) => Math.max(60, z - 10))} aria-label="Kichraytirish" className="flex size-9 items-center justify-center hover:bg-white/[0.08]">
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="w-12 text-center text-[13px] font-semibold">{zoom}%</span>
              <button type="button" onClick={() => setZoom((z) => Math.min(150, z + 10))} aria-label="Kattalashtirish" className="flex size-9 items-center justify-center hover:bg-white/[0.08]">
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDialog("periodic")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#20D7F5]/35 bg-[#20D7F5]/10 px-3 py-2 text-[12.5px] font-bold text-cyan-100 hover:bg-[#20D7F5]/20 xl:hidden"
            >
              <Atom className="size-4 text-[#20D7F5]" aria-hidden="true" />
              118 Element jadvali
            </button>
            <button
              type="button"
              onClick={() => {
                setRightOpen(true);
                setRightTab("problems");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-[12.5px] font-bold text-emerald-100 hover:bg-emerald-500/20"
            >
              <Calculator className="size-4 text-emerald-300" aria-hidden="true" />
              Masala tuzib ishlash
            </button>
            <div className="ml-auto flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <span className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Boshqarish</span>
              <button
                type="button"
                aria-pressed={guided}
                onClick={() => setGuided(true)}
                className={cn("rounded-lg px-2.5 py-1 text-[12.5px] font-semibold transition-all", guided ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white" : "text-slate-300")}
              >
                Yo‘riqnoma bilan
              </button>
              <button
                type="button"
                aria-pressed={!guided}
                onClick={() => setGuided(false)}
                className={cn("rounded-lg px-2.5 py-1 text-[12.5px] font-semibold transition-all", !guided ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white" : "text-slate-300")}
              >
                Qo‘lda
              </button>
            </div>
            <button type="button" onClick={toggleFullscreen} aria-label="To‘liq ekran" className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08]">
              <Maximize className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Bench */}
          <div className="relative flex min-h-[400px] flex-1 flex-col items-center justify-end overflow-hidden bg-[radial-gradient(ellipse_at_50%_78%,rgba(22,139,255,0.24)_0%,#091A40_58%,#071638_100%)] px-4 pb-4 pt-28 sm:pt-16">
            <p
              className="absolute left-1/2 top-3 z-10 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-xl border border-[#20D7F5]/35 bg-[#091A40]/90 px-4 py-2 text-center text-[13px] font-medium text-cyan-100 shadow-[0_0_24px_-8px_rgba(32,215,245,0.5)] backdrop-blur-md"
              aria-live="polite"
            >
              {statusText}
            </p>
            <div className="flex min-h-[190px] w-full flex-1 items-end justify-center" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "50% 100%" }}>
              {vessel ? (
                <LabVessel
                  vessel={vessel}
                  contents={contents}
                  heated={heated}
                  bubbling={gas || running}
                  shaking={running}
                  className="h-full max-h-[330px] w-auto"
                />
              ) : (
                <div className="mb-14 rounded-2xl border border-dashed border-white/20 px-6 py-8 text-center text-[13.5px] text-slate-400">
                  Stol bo‘sh.
                  <br />
                  Idishni “Jihozlar”dan qo‘ying yoki “118 Element”dan element tanlang.
                </div>
              )}
            </div>

            {contents.length > 0 ? (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {contents.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onContentClick(id)}
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[12.5px] font-medium",
                      selected?.kind === "content" && selected.id === id ? "bg-white text-slate-900" : "bg-white/10 text-slate-200 hover:bg-white/20"
                    )}
                  >
                    {substances[id]?.formula ?? id}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={startReaction}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#713CF4] to-[#2563EB] px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_28px_-6px_rgba(113,60,244,0.85)] transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
              >
                <Play className="size-4" aria-hidden="true" />
                {running ? "Reaksiya ketmoqda…" : demoPlaying ? "Namoyish…" : "Reaksiyani boshlash"}
              </button>
              <button
                type="button"
                onClick={toggleHeat}
                disabled={busy}
                aria-pressed={heated}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[14px] font-medium",
                  heated ? "border-orange-400/60 bg-orange-400/15 text-orange-200" : "border-white/10 hover:bg-white/[0.07]"
                )}
              >
                <Flame className="size-4" aria-hidden="true" />
                {heated ? "Qizdirish yoqilgan" : "Qizdirish"}
              </button>
            </div>

            {/* Quick access */}
            <div className="mt-4 w-full max-w-5xl rounded-2xl border border-white/10 bg-[#0f1b29]/95 p-3 shadow-[0_-8px_30px_rgba(0,0,0,.3)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[14.5px] font-bold">Tezkor kirish (Idishlar · 118 Element · Reaktivlar)</p>
                  <p className="text-[12px] text-slate-400">
                    {catalogCategory} · {catalogCount} ta · Stolda: {vessel ? 1 : 0}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogOpen(true);
                      setCatalogCategory("118 Element");
                      setLeftOpen(true);
                      setLeftTab("elements");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#20D7F5]/35 bg-[#20D7F5]/10 px-3 py-2 text-[13px] font-semibold text-cyan-100 hover:bg-[#20D7F5]/20"
                  >
                    <Atom className="size-4" aria-hidden="true" />
                    118 Element
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogOpen(true);
                      setLeftOpen(true);
                      setLeftTab("reagents");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-[13px] font-semibold hover:bg-white/[0.07]"
                  >
                    <BookOpen className="size-4" aria-hidden="true" />
                    Katalog
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatalogOpen(!catalogOpen)}
                    className="rounded-xl border border-white/10 px-3 py-2 text-[13px] font-semibold hover:bg-white/[0.07]"
                  >
                    {catalogOpen ? "Yig‘ish" : "Yoyish"}
                  </button>
                </div>
              </div>
              {catalogOpen ? (
                <>
                  <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                    {catalogCategories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={catalogCategory === category}
                        onClick={() => setCatalogCategory(category)}
                        className={cn(
                          "whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-semibold",
                          catalogCategory === category
                            ? "bg-gradient-to-r from-[#4F46E5] to-[#713CF4] text-white"
                            : "border border-white/10 text-slate-300 hover:bg-white/[0.06]"
                        )}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                    {catalogCategory === "Idishlar"
                      ? vesselOrder.map((id) => {
                          const Icon = vesselIcons[id];
                          return (
                            <div key={id} className={cn(panel, "flex w-[200px] shrink-0 items-center gap-2.5 p-2.5")}>
                              <Icon className="size-7 shrink-0 text-sky-300" aria-hidden="true" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-semibold">{vesselInfo[id].name}</p>
                                <p className="text-[11.5px] text-slate-400">{scenario.vessel === id ? "kerakli" : "idish"}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => placeVessel(id)}
                                aria-label={`${vesselInfo[id].name}ni qo‘yish`}
                                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] to-[#713CF4] text-white hover:brightness-110"
                              >
                                <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
                              </button>
                            </div>
                          );
                        })
                      : (catalogCategory === "118 Element"
                          ? elementShelf
                          : shelf.filter((id) => substances[id].category === catalogCategory)
                        ).map((id) => (
                          <div key={id} className={cn(panel, "flex w-[196px] shrink-0 items-center gap-2.5 p-2.5")}>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-semibold">
                                {substances[id].atomicNumber ? `#${substances[id].atomicNumber} ` : ""}
                                {substances[id].formula}
                              </p>
                              <p className="truncate text-[11.5px] text-slate-400">{substances[id].name}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addReagent(id, "auto", catalogCategory === "118 Element")}
                              aria-label={`${substances[id].formula} (${substances[id].name}) ni idishga qo‘shish`}
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] to-[#713CF4] text-white hover:brightness-110"
                            >
                              <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </main>

        {/* Right panel */}
        <aside aria-label="Tajriba yo‘riqnomasi, natijalar va masala ishlash paneli" className="order-3 flex min-h-0 flex-col border-white/10 bg-[#091A40] lg:border-l">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 p-3">
            {rightOpen ? <h2 className="pl-1 text-[15px] font-bold">Tajriba va Masala</h2> : null}
            <button
              type="button"
              onClick={() => setRightOpen(!rightOpen)}
              aria-label={rightOpen ? "O‘ng panelni yig‘ish" : "O‘ng panelni ochish"}
              className="hidden size-9 items-center justify-center rounded-lg border border-white/10 hover:bg-white/[0.07] lg:flex"
            >
              {rightOpen ? <PanelRightClose className="size-4" aria-hidden="true" /> : <PanelRightOpen className="size-4" aria-hidden="true" />}
            </button>
          </div>

          {rightOpen ? (
            <>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
                <div className={cn(panel, "p-3.5")}>
                  <p className={sectionLabel}>Joriy ssenariy</p>
                  <p className="mt-1 text-[16px] font-bold">{scenario.title}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#20D7F5]/45 px-2.5 py-0.5 text-[11.5px] font-semibold text-cyan-200">{scenario.tag}</span>
                    <select
                      value={scenario.id}
                      onChange={(e) => selectScenario(e.target.value)}
                      aria-label="Ssenariyni almashtirish"
                      className="ml-auto max-w-[190px] rounded-lg border border-white/10 bg-[#071638] px-2 py-1 text-[12px] text-slate-300"
                    >
                      {scenarios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Accessible single-row scrollable tablist with non-color underline shape indicator */}
                <div
                  role="tablist"
                  aria-label="Tajriba va masala bo‘limlari"
                  className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#071638]/60 p-1"
                >
                  {(
                    [
                      ["guide", "Yo‘riqnoma"],
                      ["conditions", "Sharoit"],
                      ["result", "Natija"],
                      ["problems", "Masala"],
                      ["journal", "Jurnal"],
                    ] as const
                  ).map(([id, label]) => {
                    const tabId = `${rightTabIdPrefix}-tab-${id}`;
                    const selectedTab = rightTab === id;
                    return (
                      <button
                        key={id}
                        ref={(el) => {
                          rightTabRefs.current[id] = el;
                        }}
                        id={tabId}
                        type="button"
                        role="tab"
                        aria-selected={selectedTab}
                        onClick={() => {
                          if (id === "journal") void loadJournal();
                          setRightTab(id);
                        }}
                        className={cn(
                          "relative flex-none whitespace-nowrap rounded-lg px-2.5 py-2 text-[12px] font-semibold transition-colors",
                          "aria-selected:text-white aria-selected:after:absolute aria-selected:after:inset-x-1.5 aria-selected:after:bottom-0.5 aria-selected:after:border-b-2 aria-selected:after:border-[#20D7F5]",
                          selectedTab ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div role="tabpanel" aria-labelledby={`${rightTabIdPrefix}-tab-${rightTab}`}>
                  {rightTab === "guide" ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-2">
                        {modes.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            aria-pressed={mode === m.id}
                            onClick={() => chooseMode(m.id)}
                            disabled={demoPlaying && m.id === "demo"}
                            className={cn(
                              "rounded-xl py-2.5 text-[14.5px] font-bold transition-colors",
                              mode === m.id ? "bg-brand-gradient text-white" : "border border-white/10 hover:bg-white/[0.06]"
                            )}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                      <p className="border-l-2 border-teal-400 pl-3 text-[13px] text-slate-300">{modes.find((m) => m.id === mode)!.hint}</p>
                      {mode === "demo" && !demoPlaying ? (
                        <button type="button" onClick={() => void playDemo()} className="w-full rounded-xl border border-white/10 py-2 text-[13px] font-semibold hover:bg-white/[0.06]">
                          Namoyishni qayta ko‘rish
                        </button>
                      ) : null}

                      <label className="block">
                        <span className="text-[13px] text-slate-400">Izohlar darajasi</span>
                        <select
                          value={hints}
                          onChange={(e) => setHints(e.target.value as Hints)}
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#071638] px-3 py-2.5 text-[13.5px] text-slate-200"
                        >
                          <option value="short">Qisqa maslahatlar</option>
                          <option value="detailed">Batafsil izohlar</option>
                          <option value="none">Maslahatsiz</option>
                        </select>
                      </label>

                      <div>
                        <h3 className="text-[17px] font-bold">{scenario.title}</h3>
                        <p className="mt-1.5 text-[13.5px] text-slate-300">
                          <span className="font-semibold text-white">Maqsad:</span> {scenario.goal}
                        </p>
                        {scenario.equation ? <p className="mt-2 font-mono text-[13px] text-slate-200">{scenario.equation}</p> : null}
                      </div>

                      {scenario.reagents.length > 0 ? (
                        <div className={cn(panel, "divide-y divide-white/5 text-[13px]")}>
                          <p className={cn(sectionLabel, "px-3 py-2")}>Reaktivlar</p>
                          {scenario.reagents.map((id) => {
                            const ok = contents.includes(id) || history.includes(scenario.targets[0]);
                            return (
                              <p key={id} className="flex items-center gap-2 px-3 py-2">
                                {ok ? <CheckCircle2 className="size-4 text-[#20D7F5]" aria-hidden="true" /> : <Circle className="size-4 text-slate-600" aria-hidden="true" />}
                                {substances[id].formula}
                                <span className={cn("ml-auto text-[11px] font-bold uppercase", ok ? "text-[#20D7F5]" : "text-amber-300")}>{ok ? "qo‘shildi" : "kerak"}</span>
                              </p>
                            );
                          })}
                          {scenario.vessel ? (
                            <>
                              <p className={cn(sectionLabel, "px-3 py-2")}>Jihoz</p>
                              <p className="flex items-center gap-2 px-3 py-2">
                                {vessel === scenario.vessel ? <CheckCircle2 className="size-4 text-[#20D7F5]" aria-hidden="true" /> : <Circle className="size-4 text-slate-600" aria-hidden="true" />}
                                {vesselInfo[scenario.vessel].name}
                                <span className={cn("ml-auto text-[11px] font-bold uppercase", vessel === scenario.vessel ? "text-[#20D7F5]" : "text-amber-300")}>
                                  {vessel === scenario.vessel ? "stolda" : "kerak"}
                                </span>
                              </p>
                            </>
                          ) : null}
                          <p className={cn(sectionLabel, "px-3 py-2")}>Sharoit</p>
                          <p className="flex items-center gap-2 px-3 py-2">
                            <CheckCircle2 className={cn("size-4", !scenario.heat || heated ? "text-[#20D7F5]" : "text-slate-600")} aria-hidden="true" />
                            {scenario.heat ? "Qizdirish kerak" : "Qizdirish talab qilinmaydi"}
                          </p>
                        </div>
                      ) : null}

                      {showSteps ? (
                        <div>
                          <p className={sectionLabel}>
                            Bosqichlar · {completed}/{steps.length}
                          </p>
                          <ol className="mt-2 space-y-2">
                            {steps.map((step, i) => (
                              <li key={step.label} className="flex items-start gap-2.5 text-[13.5px]">
                                {doneSteps[i] ? (
                                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#20D7F5]" aria-hidden="true" />
                                ) : (
                                  <Circle className={cn("mt-0.5 size-4 shrink-0", i === nextStepIndex ? "text-amber-300" : "text-slate-600")} aria-hidden="true" />
                                )}
                                <span className={doneSteps[i] ? "text-slate-500 line-through decoration-slate-600" : "text-slate-200"}>{step.label}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      ) : null}

                      {hints === "detailed" && mode !== "exam" ? (
                        <ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-slate-400">
                          {scenario.instructions.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}

                  {rightTab === "conditions" ? (
                    <dl className={cn(panel, "divide-y divide-white/5 text-[13.5px]")}>
                      {[
                        ["Idish", vessel ? vesselInfo[vessel].name : "qo‘yilmagan"],
                        ["Qizdirish", heated ? "yoqilgan" : "o‘chirilgan"],
                        ["Harorat", `${temperature} °C`],
                        ["pH", ph === null ? "—" : String(ph)],
                        ["Hajm", `${volume} ml`],
                        ["Tarkib", contents.length ? contents.map((id) => substances[id]?.formula ?? id).join(", ") : "bo‘sh"],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3 px-3 py-2.5">
                          <dt className="text-slate-400">{label}</dt>
                          <dd className="text-right font-semibold">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  {rightTab === "result" ? (
                    <div className="space-y-3">
                      {!lastRun ? (
                        <p className="text-[13.5px] text-slate-400">
                          Hali reaksiya boshlanmadi. 118 element yoki reaktivlarni qo‘shib, “Reaksiyani boshlash”ni bosing.
                        </p>
                      ) : lastRun.performed.length === 0 ? (
                        <div className={cn(panel, "space-y-2.5 p-4")}>
                          <p className="text-[15px] font-semibold">Reaksiya kuzatilmadi</p>
                          <p className="text-[13px] leading-relaxed text-slate-300">
                            {noReactionElementExplanation ??
                              `Bu moddalar orasida cho‘kma, gaz yoki suv hosil bo‘lmaydi — ionlar eritmada o‘zgarmay qoladi.${
                                !heated ? " Ba’zi reaksiyalar uchun qizdirish kerak." : ""
                              }`}
                          </p>
                          <button
                            type="button"
                            onClick={() => openProblemForElement(selectedElementSymbol)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#20D7F5]/40 bg-[#20D7F5]/12 px-3 py-2 text-[12.5px] font-bold text-cyan-100 hover:bg-[#20D7F5]/22"
                          >
                            <Calculator className="size-3.5" aria-hidden="true" />
                            Element bo‘yicha masala tuzib ishlash →
                          </button>
                        </div>
                      ) : (
                        lastRun.performed.map((r) => (
                          <div key={r.id} className={cn(panel, "p-4")}>
                            <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#20D7F5]">{r.type}</p>
                            <p className="mt-2 font-mono text-[14.5px] text-white">{r.equation}</p>
                            <p className={cn(sectionLabel, "mt-3")}>Kuzatuv</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{r.observation}</p>
                            {hints !== "none" ? (
                              <>
                                <p className={cn(sectionLabel, "mt-3")}>Nega?</p>
                                <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{r.explanation}</p>
                              </>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => openProblemForReaction(r)}
                              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 text-[12.5px] font-bold text-emerald-100 hover:bg-emerald-500/25"
                            >
                              <Calculator className="size-4" aria-hidden="true" />
                              Shu reaksiyadan masala tuzish va ishlash →
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  ) : null}

                  {rightTab === "problems" ? (
                    <ProblemTutor
                      compact
                      config={problemConfig}
                      onConfigChange={setProblemConfig}
                      lastReactionId={latestReaction?.id ?? null}
                      lastReactionEquation={latestReaction?.equation ?? null}
                      selectedElementSymbol={selectedElementSymbol}
                      onExpandModal={() => setDialog("problems")}
                    />
                  ) : null}

                  {rightTab === "journal" ? (
                    journal.length === 0 ? (
                      <p className="text-[13.5px] text-slate-400">Jurnal bo‘sh. Bajarilgan reaksiyalar shu yerda saqlanadi.</p>
                    ) : (
                      <div>
                        <ul className="space-y-2">
                          {journal.map((entry, i) => (
                            <li key={`${entry.at}-${i}`} className={cn(panel, "px-3 py-2.5")}>
                              <p className="font-mono text-[12.5px] text-slate-100">{entry.equation}</p>
                              <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-slate-500">
                                <History className="size-3" aria-hidden="true" />
                                {new Date(entry.at).toLocaleString("uz-UZ", { dateStyle: "short", timeStyle: "short" })} · {entry.scenario}
                              </p>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              trackClientEvent("content_share", { surface: "lab_journal_pdf", count: journal.length });
                              window.print();
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-[12px] font-semibold text-[#20D7F5] hover:bg-teal-500/20"
                          >
                            <Printer className="size-3.5" aria-hidden="true" />
                            Hisobotni chop etish (PDF)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setJournal([]);
                              writeStorage(JOURNAL_KEY, []);
                              if (session) void api("/lab/journal", { method: "DELETE" }).catch(() => undefined);
                            }}
                            className="text-[12px] text-slate-500 underline-offset-4 hover:text-slate-300 hover:underline"
                          >
                            Tozalash
                          </button>
                        </div>
                      </div>
                    )
                  ) : null}
                </div>

                {verdict ? (
                  <p
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-[13.5px]",
                      verdict.ok ? "border-[#20D7F5]/45 bg-teal-400/10 text-teal-100" : "border-amber-400/40 bg-amber-400/10 text-amber-100"
                    )}
                  >
                    {verdict.text}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2 border-t border-white/10 p-3">
                <button type="button" onClick={checkResult} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] py-2.5 text-[13.5px] font-semibold hover:bg-white/[0.1]">
                  <ClipboardCheck className="size-4" aria-hidden="true" />
                  Natijani tekshirish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetLab();
                    setMessage("Tajriba qayta boshlandi.");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 py-2.5 text-[13.5px] font-semibold text-rose-100 hover:bg-rose-500/25"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Tajribani qayta boshlash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHints("detailed");
                    setGuided(true);
                    setRightTab("guide");
                  }}
                  className="flex w-full items-center justify-center gap-2 py-1 text-[12.5px] font-semibold text-slate-300 underline underline-offset-4 hover:text-white"
                >
                  <Lightbulb className="size-4" aria-hidden="true" />
                  Maslahatlarni yana ko‘rsatish
                </button>
              </div>
            </>
          ) : null}
        </aside>
      </div>

      <LabDialogs
        open={dialog}
        onOpenChange={setDialog}
        selectedElementSymbol={selectedElementSymbol}
        onSelectElementSymbol={setSelectedElementSymbol}
        contents={contents}
        busy={busy}
        onAddElement={(sym) => addReagent(sym, "auto", true)}
        onBuildProblemFromElement={openProblemForElement}
        problemConfig={problemConfig}
        onProblemConfigChange={setProblemConfig}
        lastReactionId={latestReaction?.id ?? null}
        lastReactionEquation={latestReaction?.equation ?? null}
      />
    </div>
  );
}
