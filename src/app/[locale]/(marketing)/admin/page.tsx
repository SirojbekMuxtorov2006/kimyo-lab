import { ActivityIcon, Building2Icon, CreditCardIcon, DatabaseIcon, FileCheck2Icon, ShieldIcon, UsersIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { AccountDashboard } from "@/components/account/account-dashboard";

const ADMIN_MODULES = [
  { title: "Foydalanuvchilar & RBAC", desc: "Student, Teacher, School Admin va Super Admin rollari", icon: UsersIcon, badge: "FastAPI RBAC", href: "/account" },
  { title: "Maktablar & Tenantlar", desc: "Maktab litsenziyalari, o‘rinlar limiti va statistika", icon: Building2Icon, badge: "B2B", href: "/for-schools" },
  { title: "To‘lovlar (Click / Payme / Uzum)", desc: "Imzo tekshiruvi, webhook loglar va obunalar", icon: CreditCardIcon, badge: "Verified", href: "/pricing" },
  { title: "Kimyo Bazasi (118 Element)", desc: "Reaksiyalar, molekulalar va laboratoriya ssenariylari", icon: DatabaseIcon, badge: "PostgreSQL", href: "/reactions" },
  { title: "Audit Loglar & Xavfsizlik", desc: "Barcha muhim tizim amallari tarixi", icon: FileCheck2Icon, badge: "Argon2id + JWT", href: "/account" },
  { title: "Tizim Salomatligi", desc: "API health check, Redis cache va PostgreSQL holati", icon: ActivityIcon, badge: "99.9% SLA", href: "/dashboard" },
];

export default function AdminPage() {
  return (
    <>
      <PageHero
        eyebrow="Super Admin Panel"
        title="Kimyo-Lab Tizim Boshqaruvi"
        description="Foydalanuvchilar, maktablar, to‘lovlar, statistika va audit loglarni xavfsiz RBAC nazorati ostida boshqaring."
        icon={ShieldIcon}
      />
      <div className="container-page pt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE3F6] bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#713CF4]/45 dark:border-border"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#071638] to-[#713CF4] text-[#20D7F5] shadow-sm">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full bg-[#713CF4]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#713CF4] dark:text-violet-300">
                    {mod.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <h2 className="text-sm font-extrabold text-foreground group-hover:text-[#713CF4]">{mod.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{mod.desc}</p>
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
