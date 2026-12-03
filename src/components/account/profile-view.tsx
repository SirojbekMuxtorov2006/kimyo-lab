"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CopyIcon, Loader2Icon, SaveIcon, UserRoundIcon } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { trackClientEvent } from "@/lib/analytics";
import { api, ApiError, useSession, useSetSession, type SessionUser } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DashboardSubnav } from "./dashboard-subnav";

export function ProfileView() {
  const tAcc = useTranslations("Account");
  const tAuth = useTranslations("Auth");
  const { data: user, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2Icon className="size-5 animate-spin" aria-hidden="true" /> {tAcc("loading")}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-page space-y-6 py-10">
        <DashboardSubnav />
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 rounded-3xl border border-border/70 bg-card p-8 text-center">
          <UserRoundIcon className="size-10 text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">{tAcc("needLogin")}</p>
          <Button asChild variant="accentGradient">
            <Link href="/login?next=/account/profile">{tAuth("loginTitle")} →</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page space-y-6 py-10 sm:py-12">
      <DashboardSubnav />
      <ProfileEditor user={user} />
    </div>
  );
}

function ProfileEditor({ user }: { user: SessionUser }) {
  const t = useTranslations("ProfilePage");
  const tAcc = useTranslations("Account");
  const tAuth = useTranslations("Auth");
  const setSession = useSetSession();

  const [fullName, setFullName] = React.useState(user.fullName);
  const [phone, setPhone] = React.useState(user.phone ?? "");
  const [grade, setGrade] = React.useState(user.grade ?? "");
  const [region, setRegion] = React.useState(user.region ?? "");
  const [district, setDistrict] = React.useState(user.district ?? "");
  const [busy, setBusy] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) return;
    setBusy(true);
    try {
      const res = await api<{ user: SessionUser }>("/me", {
        method: "PATCH",
        body: { fullName, phone, grade, region, district },
      });
      setSession(res.user);
      toast.success(tAcc("saved"));
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "server_error";
      toast.error(code === "rate_limited" ? tAuth("errors.rate_limited") : tAuth("errors.server_error"));
    } finally {
      setBusy(false);
    }
  }

  function copyReferral() {
    if (!user.referralCode) return;
    void navigator.clipboard?.writeText(user.referralCode);
    trackClientEvent("content_share", { surface: "referral_code", code: user.referralCode });
    toast.success(t("copied"));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#713CF4] text-2xl font-black text-white">
          {user.fullName.slice(0, 1).toUpperCase()}
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-foreground">{user.fullName}</h2>
        <p className="text-sm text-muted-foreground">{user.email}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="outline">{tAcc(`roles.${user.role}`)}</Badge>
          {user.region ? <Badge variant="secondary">{user.region}</Badge> : null}
        </div>

        {user.referralCode ? (
          <div className="mt-6 rounded-2xl border border-border/70 bg-muted/40 p-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("referralLabel")}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <code className="font-mono text-base font-black text-primary">{user.referralCode}</code>
              <Button type="button" size="sm" variant="outline" onClick={copyReferral}>
                <CopyIcon className="size-3.5" aria-hidden="true" />
                {t("copyCode")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-card lg:col-span-2">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="mt-1 text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prof-name">{tAuth("fullName")}</Label>
            <Input
              id="prof-name"
              name="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              minLength={2}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-phone">{t("phoneLabel")}</Label>
            <Input
              id="prof-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-grade">{t("gradeLabel")}</Label>
            <Input
              id="prof-grade"
              name="grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder={t("gradePlaceholder")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-region">{t("regionLabel")}</Label>
            <Input
              id="prof-region"
              name="region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder={t("regionPlaceholder")}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prof-district">{t("districtLabel")}</Label>
            <Input
              id="prof-district"
              name="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder={t("districtPlaceholder")}
            />
          </div>
        </div>

        <Button type="submit" variant="accentGradient" disabled={busy}>
          {busy ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : <SaveIcon className="size-4" aria-hidden="true" />}
          {tAcc("save")}
        </Button>
      </form>
    </div>
  );
}
