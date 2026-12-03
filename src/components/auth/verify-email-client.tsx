"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2Icon, Loader2Icon, MailCheckIcon, XCircleIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError, SESSION_KEY, useSession } from "@/lib/api/client";
import { errorKey } from "./login-form";
import { DevLinkNotice } from "./dev-link-notice";

/**
 * Two modes:
 * - `?token=…` → confirms the address via the API.
 * - no token   → shows the signed-in user's address and lets them resend the link.
 */
export function VerifyEmailClient() {
  const t = useTranslations("Auth");
  const token = useSearchParams().get("token");
  const qc = useQueryClient();
  const { data: user, isLoading } = useSession();
  const [verifyState, setVerifyState] = React.useState<"pending" | "ok" | "error">("pending");
  const [sendState, setSendState] = React.useState<"idle" | "sending" | "done">("idle");
  const [devLink, setDevLink] = React.useState<string | null>(null);
  const started = React.useRef(false);

  const storedDevLink = React.useSyncExternalStore(noopSubscribe, readStoredDevLink, () => null);

  React.useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    api("/auth/verify-email", { body: { token } })
      .then(() => {
        setVerifyState("ok");
        try {
          sessionStorage.removeItem("kimyolab-dev-link");
        } catch {
          /* ignore */
        }
        void qc.invalidateQueries({ queryKey: SESSION_KEY });
      })
      .catch(() => setVerifyState("error"));
  }, [token, qc]);

  async function resend() {
    setSendState("sending");
    try {
      const res = await api<{ sent?: boolean; alreadyVerified?: boolean; devLink?: string }>("/auth/resend-verification", {
        method: "POST",
      });
      if (res.devLink) setDevLink(res.devLink);
      toast.success(res.alreadyVerified ? t("verifySuccess") : t("resendSuccess"));
      setSendState("done");
    } catch (error) {
      toast.error(t(`errors.${errorKey(error instanceof ApiError ? error.code : "server_error")}`));
      setSendState("idle");
    }
  }

  if (token) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-surface-raised p-4">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {verifyState === "pending" ? (
              <Loader2Icon className="size-5 animate-spin" aria-hidden="true" />
            ) : verifyState === "ok" ? (
              <CheckCircle2Icon className="size-5 text-success" aria-hidden="true" />
            ) : (
              <XCircleIcon className="size-5 text-destructive" aria-hidden="true" />
            )}
          </span>
          <p className="text-[13.5px] leading-snug text-muted-foreground" role="status">
            {verifyState === "pending" ? t("verifying") : verifyState === "ok" ? t("verifySuccess") : t("errors.invalid_token")}
          </p>
        </div>
        {verifyState !== "pending" ? (
          <Button asChild variant="accentGradient" className="w-full">
            <Link href={user ? "/account" : "/login"}>{user ? t("goToAccount") : t("signIn")}</Link>
          </Button>
        ) : null}
      </div>
    );
  }

  if (!isLoading && !user) {
    return (
      <div className="space-y-4">
        <p className="text-[13.5px] text-muted-foreground">{t("verifyNeedLogin")}</p>
        <Button asChild variant="accentGradient" className="w-full">
          <Link href="/login?next=/verify-email">{t("signIn")}</Link>
        </Button>
      </div>
    );
  }

  const verified = user?.emailVerified;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-surface-raised p-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {verified || sendState === "done" ? (
            <CheckCircle2Icon className="size-5 text-success" aria-hidden="true" />
          ) : (
            <MailCheckIcon className="size-5" aria-hidden="true" />
          )}
        </span>
        <p className="text-[13.5px] leading-snug text-muted-foreground">{verified ? t("verifySuccess") : t("verifyHint")}</p>
      </div>
      <Input value={user?.email ?? ""} type="email" readOnly aria-label={t("verifyTitle")} />
      {verified ? (
        <Button asChild variant="accentGradient" className="w-full">
          <Link href="/account">{t("goToAccount")}</Link>
        </Button>
      ) : (
        <>
          <Button type="button" variant="outline" className="w-full" onClick={resend} disabled={sendState === "sending" || isLoading}>
            {sendState === "sending" ? (
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <MailCheckIcon className="size-4" aria-hidden="true" />
            )}
            {t("resend")}
          </Button>
          <DevLinkNotice link={devLink ?? storedDevLink} />
          <Link href="/account" className="block text-center text-[13px] font-semibold text-primary underline-offset-4 hover:underline">
            {t("skipForNow")}
          </Link>
        </>
      )}
    </div>
  );
}

const noopSubscribe = () => () => {};
function readStoredDevLink(): string | null {
  try {
    return sessionStorage.getItem("kimyolab-dev-link");
  } catch {
    return null;
  }
}
