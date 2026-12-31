"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { SmartphoneIcon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { api, ApiError, useSetSession, type SessionUser } from "@/lib/api/client";
import { asLang } from "@/lib/science/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TEXT = {
  uz: { title: "Telefon raqam orqali kirish", phone: "Telefon raqamingiz", send: "Kod olish", have: "Kodim bor", code: "6 xonali kod", enter: "Kirish", sent: "Raqamingiz botga ulangan bo‘lsa, kod Telegramga yuborildi.", first: "Birinchi marta? Botni oching va “Raqamni ulashish” tugmasini bosing, so‘ng kodni qayta so‘rang.", bot: "Botni ochish", again: "Kodni qayta yuborish", wrong: "Kod noto‘g‘ri yoki eskirgan.", limit: "Urinishlar ko‘p. 10 daqiqadan keyin urinib ko‘ring.", bad: "Raqamni to‘g‘ri kiriting.", error: "Ulanib bo‘lmadi." },
  ru: { title: "Войти по номеру телефона", phone: "Ваш номер телефона", send: "Получить код", have: "У меня есть код", code: "6-значный код", enter: "Войти", sent: "Если номер привязан к боту, код отправлен в Telegram.", first: "Впервые? Откройте бота, нажмите «Поделиться номером» и запросите код ещё раз.", bot: "Открыть бота", again: "Отправить код ещё раз", wrong: "Код неверный или просрочен.", limit: "Слишком много попыток. Повторите через 10 минут.", bad: "Введите номер правильно.", error: "Не удалось подключиться." },
  en: { title: "Sign in with a phone number", phone: "Your phone number", send: "Get a code", have: "I have a code", code: "6-digit code", enter: "Sign in", sent: "If the number is connected to the bot, a code was sent in Telegram.", first: "First time? Open the bot, press “Share my number”, then ask for the code again.", bot: "Open the bot", again: "Send the code again", wrong: "The code is wrong or expired.", limit: "Too many attempts. Try again in 10 minutes.", bad: "Enter a valid number.", error: "Could not connect." },
};

/** Rendered only when the server has a bot configured. */
export function PhoneLogin() {
  const lang = asLang(useLocale());
  const t = TEXT[lang];
  const router = useRouter();
  const setSession = useSetSession();
  const next = useSearchParams().get("next");
  const [phone, setPhone] = React.useState("+998 ");
  const [code, setCode] = React.useState("");
  const [botUrl, setBotUrl] = React.useState("");
  const [step, setStep] = React.useState<"phone" | "code">("phone");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const config = useQuery({ queryKey: ["telegram-config"], queryFn: () => api<{ enabled: boolean }>("/auth/telegram") });

  if (!config.data?.enabled) return null;

  const explain = (error: unknown) => {
    const status = error instanceof ApiError ? error.status : 0;
    setMessage(status === 429 ? t.limit : status === 401 ? t.wrong : status === 400 ? t.bad : t.error);
  };

  async function send() {
    setBusy(true);
    setMessage("");
    try {
      setBotUrl((await api<{ botUrl: string }>("/auth/phone/send", { body: { phone } })).botUrl);
      setCode("");
      setStep("code");
    } catch (error) {
      explain(error);
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    setMessage("");
    try {
      const res = await api<{ user: SessionUser }>("/auth/phone/verify", { body: { phone, code } });
      setSession(res.user);
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
      router.refresh();
    } catch (error) {
      explain(error);
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-2 rounded-2xl border border-border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        void (step === "code" ? verify() : send());
      }}
    >
      <p className="flex items-center gap-2 text-[13.5px] font-bold text-foreground">
        <SmartphoneIcon className="size-4 text-primary" aria-hidden="true" />
        {t.title}
      </p>
      <Input type="tel" autoComplete="tel" aria-label={t.phone} value={phone} readOnly={!!botUrl} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
      {step === "code" ? (
        <>
          {botUrl ? <p className="text-[12.5px] text-muted-foreground" role="status">{t.sent}</p> : null}
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={t.code}
            placeholder={t.code}
            className="text-center font-mono text-xl tracking-[0.4em]"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
          <Button type="submit" size="lg" className="w-full" disabled={busy || code.length !== 6}>{t.enter}</Button>
          {botUrl ? (
            <p className="text-[12px] text-muted-foreground">
              {t.first}{" "}
              <a href={botUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline">{t.bot}</a>
            </p>
          ) : null}
          <button type="button" className="cursor-pointer text-[12px] font-semibold text-primary" disabled={busy} onClick={() => void send()}>{t.again}</button>
        </>
      ) : (
        <>
          <Button type="submit" variant="outline" size="lg" className="w-full" disabled={busy}>{t.send}</Button>
          {/* the bot already sends a code when the number is first shared: no need to ask for another */}
          <button type="button" className="w-full cursor-pointer text-[12px] font-semibold text-primary" onClick={() => setStep("code")}>{t.have}</button>
        </>
      )}
      {message ? <p className="text-[13px] text-destructive" role="alert">{message}</p> : null}
    </form>
  );
}
