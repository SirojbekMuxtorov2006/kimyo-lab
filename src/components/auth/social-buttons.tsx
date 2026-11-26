"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const TELEGRAM_BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "KimyoLabBot";

declare global {
  interface Window {
    onKimyoLabTelegramAuth?: (user: Record<string, unknown>) => void;
  }
}

/**
 * Real Google OAuth 2.0 & Telegram Bot (@KimyoLabBot) authentication buttons.
 * Connects directly to the FastAPI backend (`/api/v1/auth/google/login` & `/api/v1/auth/telegram/verify`).
 */
export function AuthSocialButtons() {
  const t = useTranslations("Auth");
  const [loadingGoogle, setLoadingGoogle] = React.useState(false);
  const [showTelegramWidget, setShowTelegramWidget] = React.useState(false);
  const tgContainerRef = React.useRef<HTMLDivElement>(null);

  async function handleGoogleLogin() {
    setLoadingGoogle(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/auth/google/login`, { credentials: "include" });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { authorization_url?: string };
      } | null;

      if (!res.ok || !json?.success || !json.data?.authorization_url) {
        toast.error(json?.message ?? "Google OAuth backend (.env) sozlanmagan yoki server ishlamayapti.");
        return;
      }
      window.location.href = json.data.authorization_url;
    } catch {
      toast.error("Backend server (http://localhost:8000) bilan aloqa o‘rnatilmadi.");
    } finally {
      setLoadingGoogle(false);
    }
  }

  React.useEffect(() => {
    if (!showTelegramWidget || !tgContainerRef.current) return;

    window.onKimyoLabTelegramAuth = async (tgUser: Record<string, unknown>) => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/v1/auth/telegram/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(tgUser),
        });
        const json = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
        if (!res.ok || !json?.success) {
          toast.error(json?.message ?? "Telegram autentifikatsiyasi tasdiqlanmadi.");
          return;
        }
        toast.success("Telegram (@KimyoLabBot) orqali muvaffaqiyatli kirdingiz!");
        window.location.href = "/account";
      } catch {
        toast.error("Telegram tasdiqlashda backend bilan aloqa xatosi.");
      }
    };

    const container = tgContainerRef.current;
    container.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", TELEGRAM_BOT);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "12");
    script.setAttribute("data-onauth", "onKimyoLabTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    container.appendChild(script);

    return () => {
      delete window.onKimyoLabTelegramAuth;
    };
  }, [showTelegramWidget]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("or")}
        </span>
        <Separator className="flex-1" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button type="button" variant="outline" disabled={loadingGoogle} onClick={() => void handleGoogleLogin()}>
          {loadingGoogle ? "Yo‘naltirilmoqda..." : t("continueWithGoogle")}
        </Button>
        <Button type="button" variant="outline" onClick={() => setShowTelegramWidget((v) => !v)}>
          {t("continueWithTelegram")} (@{TELEGRAM_BOT})
        </Button>
      </div>
      {showTelegramWidget && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-center">
          <div ref={tgContainerRef} className="min-h-[42px]" />
          <p className="text-[11px] text-muted-foreground">
            Telegram Login Widget (@{TELEGRAM_BOT}) orqali xavfsiz HMAC-SHA256 tasdiqlash.
          </p>
        </div>
      )}
    </div>
  );
}
