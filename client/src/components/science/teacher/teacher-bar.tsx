"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SendIcon, UserRoundIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { api, ApiError, useSession } from "@/lib/api/client";
import { asLang, type L } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";
import { useTeacher } from "./store";
import { TeacherAvatar } from "./teacher-avatar";

const NAMES = { nilufar: { uz: "Nilufar ustoz", ru: "Учитель Нилуфар", en: "Ms Nilufar" }, aziz: { uz: "Aziz ustoz", ru: "Учитель Азиз", en: "Mr Aziz" } } satisfies Record<string, L>;
const T = {
  start: { uz: "Darsni boshlash", ru: "Начать урок", en: "Start the lesson" },
  hello: { uz: "Tugmani bosing, tajribani qadamma-qadam tushuntiraman.", ru: "Нажмите кнопку, и я объясню опыт шаг за шагом.", en: "Press the button and I will explain the experiment step by step." },
  pause: { uz: "To‘xtatish", ru: "Пауза", en: "Pause" },
  play: { uz: "Davom ettirish", ru: "Продолжить", en: "Continue" },
  prev: { uz: "Oldingi qadam", ru: "Предыдущий шаг", en: "Previous step" },
  next: { uz: "Keyingi qadam", ru: "Следующий шаг", en: "Next step" },
  mute: { uz: "Ovozni o‘chirish", ru: "Выключить звук", en: "Mute" },
  unmute: { uz: "Ovozni yoqish", ru: "Включить звук", en: "Unmute" },
  swap: { uz: "Ustozni almashtirish", ru: "Сменить учителя", en: "Change teacher" },
  turkish: { uz: "Qurilmangizda o‘zbekcha ovoz yo‘q, turkcha ovoz o‘qiyapti.", ru: "На устройстве нет узбекского голоса, читает турецкий.", en: "No Uzbek voice on this device, so a Turkish one is reading." },
  none: { uz: "Qurilmangizda bu til uchun ovoz yo‘q. Matnni o‘qing.", ru: "На устройстве нет голоса для этого языка. Читайте текст.", en: "This device has no voice for this language. Read the captions." },
  ask: { uz: "Ustozdan so‘rang", ru: "Спросите учителя", en: "Ask the teacher" },
  placeholder: { uz: "Savolingizni yozing…", ru: "Введите вопрос…", en: "Type your question…" },
  send: { uz: "Yuborish", ru: "Отправить", en: "Send" },
  thinking: { uz: "O‘ylayapman…", ru: "Думаю…", en: "Thinking…" },
  login: { uz: "Erkin savol berish uchun kiring", ru: "Войдите, чтобы задать свой вопрос", en: "Sign in to ask your own question" },
  off: { uz: "Erkin savollar uchun AI hali ulanmagan. Yuqoridagi tayyor savollar ishlaydi.", ru: "ИИ для свободных вопросов пока не подключён. Готовые вопросы выше работают.", en: "The AI for free questions is not connected yet. The ready questions above work." },
  failed: { uz: "Javob kelmadi. Qayta urinib ko‘ring.", ru: "Ответ не пришёл. Попробуйте ещё раз.", en: "No answer came back. Please try again." },
  limited: { uz: "Savollar chegarasiga yetdingiz. Keyinroq urinib ko‘ring.", ru: "Достигнут лимит вопросов. Попробуйте позже.", en: "You have reached the question limit. Try again later." },
} satisfies Record<string, L>;

/** Lesson player over the drawing. `steps` may change while it runs; the next step always uses fresh text. */
export function TeacherBar({ steps }: { steps: string[] }) {
  const lang = asLang(useLocale());
  const { who, caption, muted, voice, speaking, say, stop, setMuted, setPointing, setWho } = useTeacher();
  const [at, setAt] = React.useState(-1);
  const [playing, setPlaying] = React.useState(false);
  const latest = React.useRef(steps);
  React.useEffect(() => void (latest.current = steps), [steps]);
  React.useEffect(() => () => useTeacher.getState().stop(), []);

  const token = React.useRef(0);
  async function play(from: number) {
    const mine = ++token.current;
    setPlaying(true);
    for (let n = from; n < latest.current.length; n++) {
      setAt(n);
      const promise = say(latest.current[n], lang);
      setPointing(n >= 2 && n <= 4);
      const finished = await promise;
      if (!finished || mine !== token.current) return;
    }
    setPlaying(false);
    setAt(-1);
  }
  function pause() {
    token.current++;
    stop();
    setPlaying(false);
  }
  // an answer from "Ask the teacher" takes over the voice, so the lesson is no longer playing
  const lessonText = at >= 0 ? steps[at] : null;
  const active = playing && speaking;
  const round = "grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-100 transition hover:bg-white/15 disabled:opacity-35";

  return (
    <div className="absolute inset-x-2 bottom-2 mx-auto max-w-3xl rounded-2xl border border-white/15 bg-[#080b14] p-2.5 shadow-2xl sm:inset-x-4 sm:bottom-4 sm:p-3">
      <div className="flex items-start gap-3">
        <TeacherAvatar who={who} speaking={speaking} className="size-14 shrink-0 sm:size-16" />
        <p className="min-h-10 flex-1 text-[13px] leading-snug text-slate-100 sm:text-sm" role="status">
          <b className="text-blue-300">{NAMES[who][lang]}: </b>
          {speaking ? caption : lessonText ?? (caption || T.hello[lang])}
        </p>
        <button type="button" className={round} title={T.swap[lang]} aria-label={T.swap[lang]} onClick={() => { pause(); setWho(who === "nilufar" ? "aziz" : "nilufar"); }}>
          <UserRoundIcon className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className={round} aria-pressed={muted} title={T[muted ? "unmute" : "mute"][lang]} aria-label={T[muted ? "unmute" : "mute"][lang]} onClick={() => setMuted(!muted)}>
          {muted ? <VolumeXIcon className="size-4" aria-hidden="true" /> : <Volume2Icon className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className={round} disabled={at <= 0} aria-label={T.prev[lang]} onClick={() => void play(at - 1)}>
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-blue-400 px-4 text-[13px] font-extrabold text-[#0d1220] transition hover:bg-blue-300" onClick={() => (active ? pause() : void play(Math.max(0, at)))}>
          {active ? <PauseIcon className="size-4" aria-hidden="true" /> : <PlayIcon className="size-4" aria-hidden="true" />}
          {active ? T.pause[lang] : at >= 0 ? T.play[lang] : T.start[lang]}
        </button>
        <button type="button" className={round} disabled={at < 0 || at >= steps.length - 1} aria-label={T.next[lang]} onClick={() => void play(at + 1)}>
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </button>
        <div className="ml-auto flex gap-1" aria-hidden="true">
          {steps.map((_, n) => <span key={n} className={cn("h-1.5 w-2.5 rounded-full sm:w-4", n <= at ? "bg-blue-300" : "bg-white/20")} />)}
        </div>
      </div>
      {!muted && (voice === "turkish" || voice === "none") ? <p className="mt-1.5 text-[11px] text-amber-200/90">{T[voice][lang]}</p> : null}
    </div>
  );
}

/** Ready questions answered from the experiment itself, plus free questions to the AI. */
export function AskTeacher({ ready, context }: { ready: { q: string; a: string }[]; context: string }) {
  const lang = asLang(useLocale());
  const { data: user } = useSession();
  const say = useTeacher((s) => s.say);
  const [text, setText] = React.useState("");
  const [answer, setAnswer] = React.useState<{ q: string; a: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  function reply(q: string, a: string, speak = true) {
    setAnswer({ q, a });
    if (speak) void say(a.replace(/[*_#`$\\]/g, ""), lang);
  }
  async function ask(event: React.FormEvent) {
    event.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true);
    setText("");
    setAnswer({ q, a: T.thinking[lang] });
    try {
      const { reply: a } = await api<{ reply: string }>("/ai-tutor", { body: { mode: "lab", lang, context: context.slice(0, 2000), messages: [{ role: "user", content: q }] } });
      reply(q, a);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "";
      reply(q, (code === "ai_unavailable" ? T.off : code === "unauthorized" ? T.login : code === "rate_limited" ? T.limited : T.failed)[lang], false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-2.5">
      <h2 className="text-sm font-extrabold text-white">{T.ask[lang]}</h2>
      <div className="flex flex-wrap gap-1.5">
        {ready.map((item) => (
          <button key={item.q} type="button" onClick={() => reply(item.q, item.a)} className="rounded-full border border-white/15 px-3 py-1.5 text-left text-[12.5px] font-semibold text-slate-200 hover:bg-white/10">
            {item.q}
          </button>
        ))}
      </div>
      {answer ? (
        <div className="rounded-2xl border border-blue-300/30 bg-blue-500/10 p-3 text-[13px] leading-relaxed" role="status">
          <p className="font-bold text-blue-200">{answer.q}</p>
          <p className="mt-1 whitespace-pre-wrap text-slate-100">{answer.a}</p>
        </div>
      ) : null}
      {user ? (
        <form onSubmit={ask} className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={T.placeholder[lang]} aria-label={T.ask[lang]} className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 text-[13px] text-white placeholder:text-slate-400" />
          <button type="submit" disabled={busy || !text.trim()} aria-label={T.send[lang]} className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#8bc540] text-white disabled:opacity-40">
            <SendIcon className="size-4" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <Link href="/login" className="inline-block text-[13px] font-bold text-blue-300 underline">{T.login[lang]}</Link>
      )}
    </section>
  );
}
