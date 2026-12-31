import type { Metadata } from "next";
import {
  BarChart3Icon,
  BookOpenIcon,
  ClipboardCheckIcon,
  FlaskConicalIcon,
  LibraryIcon,
  UsersIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { AccountDashboard } from "@/components/account/account-dashboard";
import { PanelShell } from "@/components/account/panel-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SecondaryPages.teacher");
  return {
    title: `${t("title")} | Fanxona`,
    description: t("description"),
  };
}

export default async function TeacherPage() {
  const t = await getTranslations("SecondaryPages.teacher");
  const tc = await getTranslations("SecondaryPages.teacherCards");

  const teacherTools = [
    { title: tc("c1Title"), desc: tc("c1Desc"), icon: UsersIcon, href: "/account", accent: "from-blue-600 to-blue-500" },
    { title: tc("c2Title"), desc: tc("c2Desc"), icon: FlaskConicalIcon, href: "/virtual-lab", accent: "from-blue-600 to-blue-600" },
    { title: tc("c3Title"), desc: tc("c3Desc"), icon: ClipboardCheckIcon, href: "/quizzes", accent: "from-blue-600 to-blue-500" },
    { title: tc("c4Title"), desc: tc("c4Desc"), icon: BookOpenIcon, href: "/courses", accent: "from-amber-500 to-orange-500" },
    { title: tc("c5Title"), desc: tc("c5Desc"), icon: BarChart3Icon, href: "/dashboard", accent: "from-blue-600 to-blue-600" },
    { title: tc("c6Title"), desc: tc("c6Desc"), icon: LibraryIcon, href: "/library", accent: "from-slate-700 to-slate-900" },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        icon={UsersIcon}
      />
      <PanelShell role="teacher">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {teacherTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
                >
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tool.accent} text-white shadow-sm`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-foreground group-hover:text-primary">{tool.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tool.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <AccountDashboard />
        </div>
      </PanelShell>
    </>
  );
}
