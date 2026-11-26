import { BarChart3Icon, BookOpenIcon, ClipboardCheckIcon, FileSpreadsheetIcon, FlaskConicalIcon, UsersIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { AccountDashboard } from "@/components/account/account-dashboard";

const TEACHER_TOOLS = [
  { title: "Sinflar va O‘quvchilar", desc: "Taklif kodi orqali o‘quvchilarni biriktirish va guruhlarni boshqarish", icon: UsersIcon, href: "/account", accent: "from-blue-500 to-cyan-500" },
  { title: "Virtual Laboratoriya Darslari", desc: "Katta ekranda namoyish rejimi va xavfsiz tajribalar", icon: FlaskConicalIcon, href: "/virtual-lab", accent: "from-violet-600 to-indigo-600" },
  { title: "Test Konstruktori (DTM / BMB)", desc: "Mavzular bo‘yicha avtomatik tekshiriladigan testlar", icon: ClipboardCheckIcon, href: "/quizzes", accent: "from-emerald-500 to-teal-500" },
  { title: "Kurslar va Darsliklar", desc: "7–11-sinf dars rejalari va o‘quv materiallari", icon: BookOpenIcon, href: "/courses", accent: "from-amber-500 to-orange-500" },
  { title: "O‘quvchi Progress Tahlili", desc: "Zaif mavzular, XP va o‘zlashtirish dinamikasi", icon: BarChart3Icon, href: "/dashboard", accent: "from-pink-500 to-rose-500" },
  { title: "Excel / PDF Hisobotlar", desc: "Sinf natijalarini yuklab olish va ota-onalarga ulashish", icon: FileSpreadsheetIcon, href: "/tools", accent: "from-sky-500 to-blue-600" },
];

export default function TeacherPage() {
  return (
    <>
      <PageHero
        eyebrow="Teacher LMS"
        title="O‘qituvchilar Boshqaruv Paneli"
        description="Sinflar yarating, o‘quvchilarni taklif kodi orqali biriktiring, laboratoriya va test natijalarini kuzating."
        icon={UsersIcon}
      />
      <div className="container-page pt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEACHER_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.title}
                href={tool.href}
                className="group flex items-start gap-4 rounded-2xl border border-[#DCE3F6] bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#713CF4]/45 dark:border-border"
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.accent} text-white shadow-md`}>
                  <Icon className="size-5" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground group-hover:text-[#713CF4]">{tool.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tool.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
      <AccountDashboard />
    </>
  );
}
