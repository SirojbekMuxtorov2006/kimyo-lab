"use client";

import * as React from "react";
import {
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
import { Badge } from "@/components/ui/badge";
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
  prompt: string;
}[] = [
  {
    id: "tutor",
    label: "AI O‘qituvchi",
    desc: "7–11-sinf mavzularini sodda tilda tushuntirish",
    icon: BotIcon,
    prompt: "Sulfat kislotaning fizik va kimyoviy xossalarini 9-sinf darajasida tushuntir",
  },
  {
    id: "solver",
    label: "Masala Yechuvchi",
    desc: "Berilgan → Formula → 9 bosqichli yechim",
    icon: CalculatorIcon,
    prompt: "200 g 10% li NaOH eritmasiga 50 g suv qo‘shildi va HCl bilan neytrallandi. Masalani 9 bosqichda yechib ber",
  },
  {
    id: "notebook",
    label: "Daftar Tekshiruvchi",
    desc: "Qo‘lyozma daftar rasmini yuklab xatolarni topish",
    icon: CameraIcon,
    prompt: "Daftardagi CaCO3 + 2HCl -> CaCl2 + CO2 + H2O masala yechimimni tekshirib xatolarimni ko‘rsat",
  },
  {
    id: "dtm",
    label: "DTM / BMB Mentor",
    desc: "Milliy sertifikat va abituriyent masalalari",
    icon: GraduationCapIcon,
    prompt: "DTM kimyo imtihonida ko‘p tushadigan eritmalar va oksidlanish-qaytarilish masalasini tahlil qil",
  },
  {
    id: "test_gen",
    label: "AI Test Generator",
    desc: "Sinf va mavzu bo‘yicha A/B/C/D test tuzish",
    icon: FileQuestionIcon,
    prompt: "8-sinf Anorganik birikmalar sinflari mavzusidan 3 ta variantli test va izohli kalit tuzib ber",
  },
  {
    id: "socratic",
    label: "Sokratik Ustoz",
    desc: "Tayyor javob emas, yo‘naltiruvchi savol bilan o‘rgatish",
    icon: BrainCircuitIcon,
    prompt: "KMnO4 + HCl reaksiyasini qanday tenglashtirishni menga Sokratik savollar orqali o‘rgat",
  },
  {
    id: "voice",
    label: "Ovozli Ustoz",
    desc: "Ovozli savol-javob va og‘zaki imtihon",
    icon: Volume2Icon,
    prompt: "Vodorod ko‘rsatkichi (pH) nima va u qanday aniqlanadi? Qisqa og‘zaki tushuntir",
  },
  {
    id: "olympiad",
    label: "Olimpiada Ustozi",
    desc: "Respublika va xalqaro olimpiada masalalari",
    icon: TrophyIcon,
    prompt: "Kaliy permanganatning turli muhitlarda (H+, H2O, OH-) qaytarilish mexanizmini tahlil qil",
  },
  {
    id: "book",
    label: "Kitob Yordamchisi",
    desc: "Darslik mavzularini qisqa konspekt qilish",
    icon: BookOpenIcon,
    prompt: "9-sinf Elektrolitik dissotsiatsiya nazariyasi mavzusini qisqa konspekt qilib ber",
  },
  {
    id: "planner",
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
      "Assalomu alaykum! Men **MOLARYA AI 2.0** — O‘zbekiston kimyo ta’lim ekotizimining 10 ta maxsus rejimda ishlovchi sun’iy intellekt ustoziman.\n\n- **Masala Yechuvchi:** 9 bosqichli standart yechim (*Berilgan → Topish kerak → Formula → Hisoblash → Tekshirish*)\n- **Daftar Tekshiruvchi:** Daftaringizdagi masala rasmini yuklang — xato joylarini topib, to‘g‘ri yechimni ko‘rsataman\n- **Ovozli Ustoz:** Mikrofon orqali ovozli savol bering yoki javobni ovozli tinglang!",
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

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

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

    const userMsg: Message = {
      id: `u-${Date.now()}`,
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

      if (!res.ok) throw new Error("Tarmoq xatosi");
      const data = await res.json();
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        mode: activeMode,
        content: data.reply || "Javob olindi.",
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
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 10 AI Modes Selector Grid */}
      <div className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
            <SparklesIcon className="size-3.5" />
            MOLARYA AI — 10 ta Intellektual Rejim
          </span>
          <Badge variant="accent" className="text-[11px]">
            Faol: {activeModeObj.label}
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {AI_MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={cn(
                  "flex flex-col items-start p-2.5 rounded-2xl border text-left transition-all",
                  active
                    ? "border-primary bg-primary/10 text-foreground shadow-sm"
                    : "border-border/60 bg-muted/30 hover:bg-muted/70 text-muted-foreground"
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs text-foreground">
                  <Icon className={cn("size-3.5 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
                  <span className="truncate">{m.label}</span>
                </div>
                <span className="text-[10.5px] text-muted-foreground line-clamp-1 mt-0.5">
                  {m.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="rounded-3xl border border-border/80 bg-card shadow-2xl overflow-hidden flex flex-col h-[680px]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/60 bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-gradient-to-tr from-sky-500 via-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-md">
              <activeModeObj.icon className="size-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-foreground text-sm flex items-center gap-2">
                {activeModeObj.label}
                <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
              </h3>
              <p className="text-xs text-muted-foreground">{activeModeObj.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              className="text-xs rounded-xl gap-1.5 h-8"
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
              className="text-xs rounded-xl gap-1.5 h-8"
            >
              <RotateCcwIcon className="size-3.5" />
              <span className="hidden sm:inline">Tozalash</span>
            </Button>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                "flex gap-3 max-w-[88%]",
                m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div
                className={cn(
                  "size-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold",
                  m.role === "user"
                    ? "bg-primary text-white"
                    : "bg-muted border border-border text-primary"
                )}
              >
                {m.role === "user" ? <UserIcon className="size-4" /> : <AtomIcon className="size-4" />}
              </div>

              <div
                className={cn(
                  "rounded-2xl p-4 text-sm relative group",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-muted/50 border border-border/60 text-foreground rounded-tl-sm shadow-sm"
                )}
              >
                {m.imagePreview && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-white/20 max-w-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imagePreview}
                      alt="Yuklangan daftar rasmi"
                      className="max-h-48 w-auto object-contain"
                    />
                  </div>
                )}

                <div className="prose prose-sm dark:prose-invert max-w-none break-words leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                </div>

                {m.role === "assistant" && (
                  <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakText(m.id, m.content)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted hover:text-foreground transition-colors"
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
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted hover:text-foreground transition-colors"
                        title="Nusxalash"
                      >
                        {copiedId === m.id ? (
                          <CheckIcon className="size-3.5 text-emerald-500" />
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
                          "p-1 rounded hover:bg-muted",
                          m.rating === "up" && "text-emerald-500"
                        )}
                        title="Foydali javob"
                      >
                        <ThumbsUpIcon className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRate(m.id, "down")}
                        className={cn(
                          "p-1 rounded hover:bg-muted",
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

          {loading && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="size-8 rounded-xl bg-muted border border-border text-primary flex items-center justify-center">
                <Loader2Icon className="size-4 animate-spin" />
              </div>
              <div className="rounded-2xl p-4 bg-muted/40 border border-border/50 text-muted-foreground text-xs flex items-center gap-2">
                <SparklesIcon className="size-3.5 text-primary animate-pulse" />
                {activeModeObj.label} javob tayyorlamoqda...
              </div>
            </div>
          )}
        </div>

        {/* Uploaded Image Preview Bar */}
        {imageBase64 && (
          <div className="px-4 py-2 border-t border-primary/20 bg-primary/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageBase64}
                alt="Preview"
                className="size-10 rounded-lg object-cover border border-primary/30"
              />
              <div className="text-xs">
                <p className="font-bold text-foreground">Daftar rasmi tahlilga tayyor</p>
                <p className="text-muted-foreground">Qo‘shimcha izoh yozing yoki &quot;Yuborish&quot; tugmasini bosing</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setImageBase64(null)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        )}

        {/* Mode Quick Prompt Chip */}
        <div className="px-4 py-2 border-t border-border/40 bg-background/50 overflow-x-auto flex items-center gap-2 scrollbar-none">
          <span className="text-[11px] font-semibold text-primary shrink-0">Tavsiya:</span>
          <button
            type="button"
            onClick={() => handleSend(activeModeObj.prompt, mode)}
            className="whitespace-nowrap px-3 py-1 rounded-full text-xs bg-primary/10 hover:bg-primary/20 text-primary transition-all border border-primary/20 shrink-0 font-medium"
          >
            {activeModeObj.prompt}
          </button>
        </div>

        {/* Input bar */}
        <div className="p-3.5 sm:p-4 border-t border-border/60 bg-card">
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
                "h-12 w-12 rounded-2xl shrink-0",
                listening && "border-rose-500 bg-rose-500/10 text-rose-500 animate-pulse"
              )}
              title="Ovozli savol berish"
            >
              {listening ? <MicOffIcon className="size-5" /> : <MicIcon className="size-5" />}
            </Button>

            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${activeModeObj.label}: savol, formula yoki masala shartini yozing...`}
              className="h-12 rounded-2xl text-sm"
              disabled={loading}
            />

            <Button
              type="submit"
              variant="accentGradient"
              className="h-12 px-5 rounded-2xl shrink-0 gap-2 font-medium"
              disabled={(!input.trim() && !imageBase64) || loading}
            >
              <span className="hidden sm:inline">Yuborish</span>
              <SendIcon className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
