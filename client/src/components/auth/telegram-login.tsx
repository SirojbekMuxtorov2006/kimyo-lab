"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { SendIcon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { api, useSetSession, type SessionUser } from "@/lib/api/client";
import { asLang } from "@/lib/science/i18n";
import { Button } from "@/components/ui/button";

const TEXT = {
  uz: { start: "Telegram orqali kirish", open: "Botni ochish", pick: "Botda shu raqamni tanlang:", wait: "Tasdiqlash kutilmoqda…", rejected: "Kirish bekor qilindi.", expired: "Vaqt tugadi.", again: "Qaytadan urinish", error: "Ulanib bo‘lmadi." },
  ru: { start: "Войти через Telegram", open: "Открыть бота", pick: "Выберите это число в боте:", wait: "Ждём подтверждения…", rejected: "Вход отменён.", expired: "Время истекло.", again: "Попробовать снова", error: "Не удалось подключиться." },
  en: { start: "Sign in with Telegram", open: "Open the bot", pick: "Pick this number in the bot:", wait: "Waiting for confirmation…", rejected: "Sign-in cancelled.", expired: "Time ran out.", again: "Try again", error: "Could not connect." },
};

type Status = "idle" | "waiting" | "rejected" | "expired" | "error";

/** Rendered only when the server has a bot configured. */
export function TelegramLogin() {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const router = useRouter();
  const setSession = useSetSession();
  const searchParams = useSearchParams();
  const [login, setLogin] = React.useState<{ url: string; code: string } | null>(null);
  const [status, setStatus] = React.useState<Status>("idle");
  const config = useQuery({ queryKey: ["telegram-config"], queryFn: () => api<{ enabled: boolean }>("/auth/telegram") });
  const next = searchParams.get("next");

  React.useEffect(() => {
    if (status !== "waiting") return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const res = await api<{ status: string; user?: SessionUser }>("/auth/telegram/poll", { body: {} });
        if (stopped) return;
        if (res.status === "confirmed" && res.user) {
          setSession(res.user);
          router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
          router.refresh();
          return;
        }
        if (res.status === "rejected" || res.status === "expired") return setStatus(res.status);
      } catch {
        /* a dropped request is retried on the next tick */
      }
      if (!stopped) timer = setTimeout(poll, 2000);
    }
    timer = setTimeout(poll, 2000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [status, next, router, setSession]);

  if (!config.data?.enabled) return null;

  async function start() {
    try {
      setLogin(await api<{ url: string; code: string }>("/auth/telegram/start", { body: { locale: lang } }));
      setStatus("waiting");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="space-y-2 text-center">
      {status === "waiting" && login ? (
        <div className="space-y-2 rounded-2xl border border-border p-4">
          <p className="text-[13px] text-muted-foreground">{t.pick}</p>
          <p className="font-mono text-4xl font-black text-foreground">{login.code}</p>
          <Button asChild variant="accentGradient" size="lg" className="w-full">
            <a href={login.url} target="_blank" rel="noopener noreferrer">
              <SendIcon className="size-4" aria-hidden="true" />
              {t.open}
            </a>
          </Button>
          <p className="text-[12px] text-muted-foreground" role="status">{t.wait}</p>
        </div>
      ) : (
        <Button type="button" variant="outline" size="lg" className="w-full" onClick={start}>
          <SendIcon className="size-4" aria-hidden="true" />
          {status === "idle" ? t.start : t.again}
        </Button>
      )}
      {status === "rejected" || status === "expired" || status === "error" ? (
        <p className="text-[13px] text-destructive" role="status">{t[status]}</p>
      ) : null}
    </div>
  );
}
