"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { KeyRoundIcon, Loader2Icon, SettingsIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { localeNames, routing, type Locale } from "@/i18n/routing";
import { api, ApiError, useSession, useSetSession, type SessionUser } from "@/lib/api/client";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DashboardSubnav } from "./dashboard-subnav";

export function SettingsView() {
  const t = useTranslations("SettingsPage");
  const tAcc = useTranslations("Account");
  const tAuth = useTranslations("Auth");
  const { data: user, isLoading } = useSession();

  return (
    <div className="container-page space-y-6 py-10 sm:py-12">
      <DashboardSubnav />

      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="mt-1 text-2xl font-bold">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
          <div>
            <h2 className="text-base font-bold text-foreground">{t("appearanceTitle")}</h2>
            <p className="text-xs text-muted-foreground">{t("appearanceDesc")}</p>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
          <Loader2Icon className="size-5 animate-spin" aria-hidden="true" /> {tAcc("loading")}
        </div>
      ) : !user ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-border/70 bg-card p-8 text-center">
          <SettingsIcon className="size-10 text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">{tAcc("needLogin")}</p>
          <Button asChild variant="accentGradient">
            <Link href="/login?next=/account/settings">{tAuth("loginTitle")} →</Link>
          </Button>
        </div>
      ) : (
        <AuthenticatedSettings user={user} />
      )}
    </div>
  );
}

function AuthenticatedSettings({ user }: { user: SessionUser }) {
  const tAcc = useTranslations("Account");
  const tAuth = useTranslations("Auth");
  const setSession = useSetSession();
  const qc = useQueryClient();
  const router = useRouter();

  const [lang, setLang] = React.useState<Locale>(
    (routing.locales as readonly string[]).includes(user.locale) ? (user.locale as Locale) : "uz"
  );
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [deletePassword, setDeletePassword] = React.useState("");
  const [busyLang, setBusyLang] = React.useState(false);
  const [busyPass, setBusyPass] = React.useState(false);
  const [busyDel, setBusyDel] = React.useState(false);

  async function saveLocale(e: React.FormEvent) {
    e.preventDefault();
    setBusyLang(true);
    try {
      const res = await api<{ user: SessionUser }>("/me", { method: "PATCH", body: { locale: lang } });
      setSession(res.user);
      toast.success(tAcc("saved"));
      router.replace("/account/settings", { locale: lang });
    } catch {
      toast.error(tAuth("errors.server_error"));
    } finally {
      setBusyLang(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error(tAuth("validation.password"));
      return;
    }
    setBusyPass(true);
    try {
      await api("/me", { method: "PATCH", body: { currentPassword, newPassword } });
      toast.success(tAcc("passwordChanged"));
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "server_error";
      toast.error(code === "invalid_credentials" ? tAuth("errors.invalid_credentials") : tAuth("errors.server_error"));
    } finally {
      setBusyPass(false);
    }
  }

  async function removeAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!deletePassword || !window.confirm(tAcc("dangerHint"))) return;
    setBusyDel(true);
    try {
      await api("/me", { method: "DELETE", body: { password: deletePassword } });
      setSession(null);
      qc.removeQueries({ queryKey: ["me"] });
      toast.success(tAcc("deleted"));
      router.replace("/");
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "server_error";
      toast.error(code === "invalid_credentials" ? tAuth("errors.invalid_credentials") : tAuth("errors.server_error"));
    } finally {
      setBusyDel(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveLocale} className="space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <h2 className="text-lg font-bold">{tAcc("language")}</h2>
        <div className="space-y-1.5">
          <Label htmlFor="set-lang">{tAcc("language")}</Label>
          <select
            id="set-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value as Locale)}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {routing.locales.map((l) => (
              <option key={l} value={l}>
                {localeNames[l]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" disabled={busyLang}>
          {busyLang ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : null}
          {tAcc("save")}
        </Button>
      </form>

      <form onSubmit={changePassword} className="space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <KeyRoundIcon className="size-4 text-primary" aria-hidden="true" />
          {tAcc("password")}
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="set-cur">{tAcc("currentPassword")}</Label>
          <Input
            id="set-cur"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-new">{tAcc("newPassword")}</Label>
          <Input
            id="set-new"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="outline" disabled={busyPass}>
          {busyPass ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : null}
          {tAcc("changePassword")}
        </Button>
      </form>

      <form onSubmit={removeAccount} className="space-y-3 rounded-3xl border border-destructive/35 bg-card p-6 shadow-card lg:col-span-2">
        <h2 className="text-lg font-bold text-destructive">{tAcc("danger")}</h2>
        <p className="text-sm text-muted-foreground">{tAcc("dangerHint")}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Label htmlFor="del-pwd" className="sr-only">
            {tAcc("currentPassword")}
          </Label>
          <Input
            id="del-pwd"
            type="password"
            autoComplete="current-password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder={tAcc("currentPassword")}
            className="sm:max-w-xs"
          />
          <Button type="submit" variant="destructive" disabled={busyDel || !deletePassword}>
            <Trash2Icon className="size-4" aria-hidden="true" />
            {tAcc("deleteAccount")}
          </Button>
        </div>
      </form>
    </div>
  );
}
