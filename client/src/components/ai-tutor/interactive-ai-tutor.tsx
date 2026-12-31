"use client";

import * as React from "react";
import {
  ArrowDownIcon,
  AtomIcon,
  BookOpenIcon,
  BotIcon,
  BrainCircuitIcon,
  CalculatorIcon,
  CameraIcon,
  CheckIcon,
  CopyIcon,
  FileQuestionIcon,
  GraduationCapIcon,
  ImagePlusIcon,
  Loader2Icon,
  MicIcon,
  MicOffIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  TrophyIcon,
  UserIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { AiTutorMode } from "@/app/api/ai-tutor/route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: AiTutorMode;
  imagePreview?: string;
  rating?: "up" | "down" | null;
}

const AI_MODES: {
  id: AiTutorMode;
  label: string;
  desc: string;
  icon: typeof BotIcon;
  color: string;
  prompt: string;
}[] = [
  {
    id: "tutor",
    color: "from-sky-500 to-blue-600",
    label: "AI O‘qituvchi",
    desc: "7–11-sinf mavzularini sodda tilda tushuntirish",
    icon: BotIcon,
    prompt: "Sulfat kislotaning fizik va kimyoviy xossalarini 9-sinf darajasida tushuntir",
  },
  {
    id: "solver",
    color: "from-violet-500 to-fuchsia-500",
    label: "Masala Yechuvchi",
    desc: "Berilgan → Formula → 9 bosqichli yechim",
    icon: CalculatorIcon,
    prompt: "200 g 10% li NaOH eritmasiga 50 g suv qo‘shildi va HCl bilan neytrallandi. Masalani 9 bosqichda yechib ber",
  },
  {
    id: "notebook",
    color: "from-amber-500 to-orange-500",
    label: "Daftar Tekshiruvchi",
    desc: "Qo‘lyozma daftar rasmini yuklab xatolarni topish",
    icon: CameraIcon,
    prompt: "Daftardagi CaCO3 + 2HCl -> CaCl2 + CO2 + H2O masala yechimimni tekshirib xatolarimni ko‘rsat",
  },
  {
    id: "dtm",
    color: "from-emerald-500 to-teal-600",
    label: "DTM / BMB Mentor",
    desc: "Milliy sertifikat va abituriyent masalalari",
    icon: GraduationCapIcon,
    prompt: "DTM kimyo imtihonida ko‘p tushadigan eritmalar va oksidlanish-qaytarilish masalasini tahlil qil",
  },
  {
    id: "test_gen",
    color: "from-rose-500 to-pink-600",
    label: "AI Test Generator",
    desc: "Sinf va mavzu bo‘yicha A/B/C/D test tuzish",
    icon: FileQuestionIcon,
    prompt: "8-sinf Anorganik birikmalar sinflari mavzusidan 3 ta variantli test va izohli kalit tuzib ber",
  },
  {
    id: "socratic",
    color: "from-indigo-500 to-violet-600",
    label: "Sokratik Ustoz",
    desc: "Tayyor javob emas, yo‘naltiruvchi savol bilan o‘rgatish",
    icon: BrainCircuitIcon,
    prompt: "KMnO4 + HCl reaksiyasini qanday tenglashtirishni menga Sokratik savollar orqali o‘rgat",
  },
  {
    id: "voice",
    color: "from-cyan-500 to-sky-600",
    label: "Ovozli Ustoz",
    desc: "Ovozli savol-javob va og‘zaki imtihon",
    icon: Volume2Icon,
    prompt: "Vodorod ko‘rsatkichi (pH) nima va u qanday aniqlanadi? Qisqa og‘zaki tushuntir",
  },
  {
    id: "olympiad",
    color: "from-yellow-500 to-amber-600",
    label: "Olimpiada Ustozi",
    desc: "Respublika va xalqaro olimpiada masalalari",
    icon: TrophyIcon,
    prompt: "Kaliy permanganatning turli muhitlarda (H+, H2O, OH-) qaytarilish mexanizmini tahlil qil",
  },
  {
    id: "book",
    color: "from-teal-500 to-cyan-600",
    label: "Kitob Yordamchisi",
    desc: "Darslik mavzularini qisqa konspekt qilish",
    icon: BookOpenIcon,
    prompt: "9-sinf Elektrolitik dissotsiatsiya nazariyasi mavzusini qisqa konspekt qilib ber",
  },
  {
    id: "planner",
    color: "from-fuchsia-500 to-rose-500",
    label: "Shaxsiy O‘quv Reja",
    desc: "Diagnostika va 7 kunlik individual reja",
    icon: SparklesIcon,
    prompt: "Tibbiyot oliygohiga tayyorlanish uchun 7 kunlik kimyo o‘quv rejamni tuzib ber",
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    mode: "tutor",
    content:
      "Assalomu alaykum! Men **3lab** — O‘zbekiston kimyo ta’lim ekotizimining 10 ta maxsus rejimda ishlovchi sun’iy intellekt ustoziman.\n\n- **Masala Yechuvchi:** 9 bosqichli standart yechim (*Berilgan → Topish kerak → Formula → Hisoblash → Tekshirish*)\n- **Daftar Tekshiruvchi:** Daftaringizdagi masala rasmini yuklang — xato joylarini topib, to‘g‘ri yechimni ko‘rsataman\n- **Ovozli Ustoz:** Mikrofon orqali ovozli savol bering yoki javobni ovozli tinglang!",
  },
];

export function InteractiveAiTutor() {
  const [mode, setMode] = React.useState<AiTutorMode>("tutor");
  const [messages, setMessages] = React.useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const [listening, setListening] = React.useState(false);
  const [imageBase64, setImageBase64] = React.useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = React.useState<string>("image/jpeg");

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const msgSeqRef = React.useRef(0);
  const [showScrollDown, setShowScrollDown] = React.useState(false);

  const scrollToBottom = React.useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  React.useEffect(() => {
    // Keep the greeting at the top until the conversation starts
    if (messages.length > 1 || loading) scrollToBottom(true);
  }, [messages, loading, scrollToBottom]);

  const handleScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 120);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Faqat rasm fayllarini (JPG, PNG, WEBP) yuklang");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Rasm hajmi 5 MB dan oshmasligi kerak");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageBase64(reader.result);
        setImageMimeType(file.type);
        setMode("notebook");
        toast.success("Daftar rasmi yuklandi! 'AI Daftar Tekshiruvchi' rejimi yoqildi.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (textToSend?: string, overrideMode?: AiTutorMode) => {
    const activeMode = overrideMode ?? mode;
    const text = (textToSend || input).trim() || (imageBase64 ? "Ushbu daftardagi kimyo masalasi yechimini tekshirib bering" : "");
    if (!text || loading) return;

    const currentImg = imageBase64;
    const currentMime = imageMimeType;

    msgSeqRef.current += 1;
    const userMsg: Message = {
      id: `u-${msgSeqRef.current}`,
      role: "user",
      content: text,
      mode: activeMode,
      imagePreview: currentImg ?? undefined,
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setImageBase64(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: activeMode,
          imageBase64: currentImg ?? undefined,
          imageMimeType: currentImg ? currentMime : undefined,
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const json = (await res.json().catch(() => null)) as
        | { ok: true; data: { reply: string } }
        | { ok: false; error: { code: string } }
        | null;
      if (!json?.ok) {
        const reason: Record<string, string> = {
          ai_unavailable: "AI ustoz hozircha ulanmagan. Laboratoriya va testlar ishlayveradi.",
          unauthorized: "AI ustozdan foydalanish uchun hisobingizga kiring.",
          rate_limited: "Savollar limiti tugadi. Birozdan keyin qayta urinib ko‘ring.",
        };
        toast.error(reason[json?.error.code ?? ""] ?? "AI javob bera olmadi. Qayta urinib ko‘ring.");
        // give the question back so it is not lost
        setMessages(messages);
        setInput(text);
        setImageBase64(currentImg);
        return;
      }
      const data = json.data;
      msgSeqRef.current += 1;
      const assistantMsg: Message = {
        id: `a-${msgSeqRef.current}`,
        role: "assistant",
        mode: activeMode,
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (activeMode === "voice") {
        speakText(assistantMsg.id, assistantMsg.content);
      }
    } catch {
      toast.error("AI bilan bog‘lanishda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const speakText = (id: string, markdown: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi");
      return;
    }
    window.speechSynthesis.cancel();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    const cleanText = markdown
      .replace(/[#*`_~>$\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "uz-UZ";
    utterance.rate = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast.info("Ovozli kiritish ushbu brauzerda mavjud emas. Savolingizni matn shaklida yozishingiz mumkin.");
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    try {
      const rec = new (SpeechRec as new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: { 0: { 0: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      })();
      rec.lang = "uz-UZ";
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setListening(false);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleRate = (id: string, rating: "up" | "down") => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, rating } : m))
    );
    toast.success(rating === "up" ? "Fikringiz uchun rahmat! (Foydali)" : "Fikringiz qabul qilindi, javob sifatini yaxshilaymiz.");
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Nusxalandi!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleReset = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setMessages(INITIAL_MESSAGES);
    setImageBase64(null);
    toast.info("Yangi suhbat boshlandi");
  };

  const activeModeObj = AI_MODES.find((m) => m.id === mode) ?? AI_MODES[0];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        {/* Mode picker: a strip on phones, a two-column tile grid on desktop */}
        <aside className="min-w-0 rounded-3xl border border-border/80 bg-card p-3 shadow-card lg:sticky lg:top-24">
          <p className="mb-3 flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <SparklesIcon className="size-4 text-primary" aria-hidden="true" />
            10 ta AI rejim
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:grid lg:grid-cols-2 lg:overflow-visible lg:pb-0">
            {AI_MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={active}
                  title={m.desc}
                  className={cn(
                    "group flex shrink-0 items-center gap-2 rounded-2xl border p-2 pr-3 text-left transition-all lg:shrink lg:flex-col lg:items-start lg:p-3",
                    active
                      ? cn("border-transparent bg-gradient-to-br text-white shadow-lg", m.color)
                      : "border-border/70 bg-muted/30 text-foreground hover:-translate-y-0.5 hover:border-border hover:bg-muted/70"
                  )}
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-white", active ? "bg-white/25" : cn("bg-gradient-to-br", m.color))}>
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap text-xs font-bold leading-tight lg:whitespace-normal">{m.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Chat Canvas */}
        <div className="relative flex h-[calc(100dvh-13rem)] min-h-[560px] max-h-[820px] min-w-0 flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl">
          <div className={cn("h-1.5 shrink-0 bg-gradient-to-r", activeModeObj.color)} aria-hidden="true" />
          {/* Top Header */}
          <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/30 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md", activeModeObj.color)}>
                <activeModeObj.icon className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 truncate font-display text-sm font-bold text-foreground">
                  <span className="truncate">{activeModeObj.label}</span>
                  <span className="inline-flex size-2 shrink-0 rounded-full bg-blue-500 animate-pulse" />
                </h3>
                <p className="truncate text-xs text-muted-foreground">{activeModeObj.desc}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 gap-1.5 rounded-xl text-xs"
                title="Daftardagi masala rasmini yuklash"
              >
                <ImagePlusIcon className="size-3.5 text-primary" />
                <span className="hidden sm:inline">Daftar rasmi</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="h-8 gap-1.5 rounded-xl text-xs"
              >
                <RotateCcwIcon className="size-3.5" />
                <span className="hidden sm:inline">Tozalash</span>
              </Button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex max-w-[90%] gap-3 sm:max-w-[85%]",
                  m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                    m.role === "user"
                      ? "bg-gradient-to-br from-slate-600 to-slate-800 text-white"
                      : cn("bg-gradient-to-br text-white", AI_MODES.find((x) => x.id === m.mode)?.color)
                  )}
                >
                  {m.role === "user" ? <UserIcon className="size-4" /> : <AtomIcon className="size-4" />}
                </div>

                <div
                  className={cn(
                    "group relative rounded-2xl p-4 text-sm",
                    m.role === "user"
                      ? "rounded-tr-sm bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-md"
                      : "rounded-tl-sm border border-border/70 bg-muted/45 text-foreground shadow-xs"
                  )}
                >
                  {m.imagePreview && (
                    <div className="mb-3 max-w-xs overflow-hidden rounded-xl border border-white/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.imagePreview}
                        alt="Yuklangan daftar rasmi"
                        className="max-h-48 w-auto object-contain"
                      />
                    </div>
                  )}

                  <div className={cn("prose prose-sm max-w-none break-words leading-relaxed", m.role === "user" ? "prose-invert" : "dark:prose-invert")}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                  </div>

                  {m.role === "assistant" && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => speakText(m.id, m.content)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
                          title="Ovozli eshitish"
                        >
                          {speakingId === m.id ? (
                            <>
                              <VolumeXIcon className="size-3.5 text-rose-500" />
                              <span>To‘xtatish</span>
                            </>
                          ) : (
                            <>
                              <Volume2Icon className="size-3.5 text-primary" />
                              <span>Tinglash</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopy(m.id, m.content)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
                          title="Nusxalash"
                        >
                          {copiedId === m.id ? (
                            <CheckIcon className="size-3.5 text-blue-500" />
                          ) : (
                            <CopyIcon className="size-3.5" />
                          )}
                          <span>Nusxa</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleRate(m.id, "up")}
                          className={cn(
                            "rounded-lg p-1.5 transition-colors hover:bg-muted",
                            m.rating === "up" && "text-blue-500"
                          )}
                          title="Foydali javob"
                        >
                          <ThumbsUpIcon className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRate(m.id, "down")}
                          className={cn(
                            "rounded-lg p-1.5 transition-colors hover:bg-muted",
                            m.rating === "down" && "text-rose-500"
                          )}
                          title="Yaxshilash kerak"
                        >
                          <ThumbsDownIcon className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="grid gap-3 pt-1 sm:grid-cols-2 sm:pl-11">
                {AI_MODES.slice(0, 4).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id);
                      handleSend(m.prompt, m.id);
                    }}
                    className="group flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform group-hover:-rotate-6", m.color)}>
                      <m.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-foreground">{m.label}</span>
                      <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">{m.prompt}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="mr-auto flex max-w-[85%] gap-3">
                <div className="flex size-8 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                  <Loader2Icon className="size-4 animate-spin" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-muted/40 p-4 text-xs text-muted-foreground">
                  <SparklesIcon className="size-3.5 animate-pulse text-primary" />
                  {activeModeObj.label} javob tayyorlamoqda...
                </div>
              </div>
            )}
          </div>

          {showScrollDown && (
            <button
              type="button"
              onClick={() => scrollToBottom(true)}
              aria-label="Pastga tushish"
              className="absolute bottom-28 right-5 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-lg transition-transform hover:scale-105"
            >
              <ArrowDownIcon className="size-4" />
            </button>
          )}

          {/* Uploaded Image Preview Bar */}
          {imageBase64 && (
            <div className="flex items-center justify-between border-t border-primary/20 bg-primary/5 px-4 py-2">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageBase64}
                  alt="Preview"
                  className="size-10 rounded-lg border border-primary/30 object-cover"
                />
                <div className="text-xs">
                  <p className="font-bold text-foreground">Daftar rasmi tahlilga tayyor</p>
                  <p className="text-muted-foreground">Qo‘shimcha izoh yozing yoki &quot;Yuborish&quot; tugmasini bosing</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImageBase64(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <XIcon className="size-4" />
              </button>
            </div>
          )}

          {/* Mode Quick Prompt Chip */}
          <div className="flex items-center gap-2 overflow-x-auto border-t border-border/50 bg-muted/20 px-4 py-2 scrollbar-none">
            <span className="shrink-0 text-[11px] font-semibold text-primary">Tavsiya:</span>
            <button
              type="button"
              onClick={() => handleSend(activeModeObj.prompt, mode)}
              className="shrink-0 whitespace-nowrap rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-all hover:bg-primary/20"
            >
              {activeModeObj.prompt}
            </button>
          </div>

          {/* Input bar */}
          <div className="border-t border-border/70 bg-card p-3 sm:p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleVoiceInput}
                className={cn(
                  "shrink-0",
                  listening && "animate-pulse border-rose-500 bg-rose-500/10 text-rose-500"
                )}
                title="Ovozli savol berish"
              >
                {listening ? <MicOffIcon className="size-5" /> : <MicIcon className="size-5" />}
              </Button>

              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`${activeModeObj.label}: savol, formula yoki masala shartini yozing...`}
                className="h-11 rounded-xl text-[15px]"
                disabled={loading}
              />

              <Button
                type="submit"
                variant="accentGradient"
                size="default"
                className="shrink-0"
                disabled={(!input.trim() && !imageBase64) || loading}
              >
                <span className="hidden sm:inline">Yuborish</span>
                <SendIcon className="size-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
