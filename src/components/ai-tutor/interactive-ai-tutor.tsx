"use client";

import * as React from "react";
import {
  BotIcon,
  SendIcon,
  SparklesIcon,
  UserIcon,
  RotateCcwIcon,
  CopyIcon,
  CheckIcon,
  Loader2Icon,
  AtomIcon,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Assalomu alaykum! Men **Molarya AI** — sizning shaxsiy kimyo repetitoringizman. Kimyoviy reaksiyalar, formulalar, DTM masalalari yoki virtual laboratoriya bo‘yicha istalgan savolingizni berishingiz mumkin!",
  },
];

const SUGGESTIONS = [
  "Sulfat kislotaning xossalarini tushuntir",
  "Menga DTM darajasidagi eritma masalasini ber",
  "KMnO4 va HCl reaksiyasini yechib ber",
  "pH ko‘rsatkichi nima va u qanday topiladi?",
  "Oksidlanish-qaytarilish reaksiyalarini tushuntir",
];

export function InteractiveAiTutor() {
  const [messages, setMessages] = React.useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) throw new Error("Tarmoq xatosi");
      const data = await res.json();
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply || "Javob olindi.",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      toast.error("AI bilan bog‘lanishda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Nusxalandi!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    toast.info("Yangi suhbat boshlandi");
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-card shadow-2xl overflow-hidden flex flex-col h-[700px] max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/60 bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-2xl bg-gradient-to-tr from-primary to-cyan flex items-center justify-center text-white shadow-md shadow-primary/20">
            <BotIcon className="size-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-foreground text-sm flex items-center gap-2">
              Molarya AI Repetitor
              <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <p className="text-xs text-muted-foreground">O‘zbekiston maktab va oliygohlari kimyo dasturi asosida</p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="text-xs rounded-xl gap-1.5 h-8"
        >
          <RotateCcwIcon className="size-3.5" />
          Tozalash
        </Button>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex gap-3 max-w-[85%]",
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
              <div className="prose prose-sm dark:prose-invert max-w-none break-words leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              </div>

              {m.role === "assistant" && (
                <button
                  type="button"
                  onClick={() => handleCopy(m.id, m.content)}
                  className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                  title="Nusxalash"
                >
                  {copiedId === m.id ? (
                    <CheckIcon className="size-3.5 text-emerald-500" />
                  ) : (
                    <CopyIcon className="size-3.5" />
                  )}
                </button>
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
              Kimyogar Ustoz javob tayyorlamoqda...
            </div>
          </div>
        )}
      </div>

      {/* Suggestions Chips */}
      <div className="px-4 py-2 border-t border-border/40 bg-background/50 overflow-x-auto flex gap-1.5 scrollbar-none">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => handleSend(s)}
            className="whitespace-nowrap px-3 py-1 rounded-full text-xs bg-muted/60 hover:bg-primary/10 hover:text-primary transition-all text-muted-foreground border border-border/50 shrink-0"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="p-4 border-t border-border/60 bg-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Kimyo bo‘yicha savolingizni yozing..."
            className="h-12 rounded-2xl text-sm"
            disabled={loading}
          />
          <Button
            type="submit"
            variant="accentGradient"
            className="h-12 px-5 rounded-2xl shrink-0 gap-2 font-medium"
            disabled={!input.trim() || loading}
          >
            <span>Yuborish</span>
            <SendIcon className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
