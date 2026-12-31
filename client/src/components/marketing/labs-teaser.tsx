import { AtomIcon, DnaIcon, FlaskConicalIcon } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: { title: "Bitta platforma, uch fan", physics: "Fizika", chemistry: "Kimyo", biology: "Biologiya", p: "70 ta tajriba", c: "70 ta tajriba", b: "70 ta tajriba" },
  ru: { title: "Одна платформа, три предмета", physics: "Физика", chemistry: "Химия", biology: "Биология", p: "70 опытов", c: "70 опытов", b: "70 опытов" },
  en: { title: "One platform, three sciences", physics: "Physics", chemistry: "Chemistry", biology: "Biology", p: "70 experiments", c: "70 experiments", b: "70 experiments" },
};

export async function LabsTeaser() {
  const t = TEXT[asLang(await getLocale())];
  const cards = [
    { href: "/virtual-lab/physics", icon: AtomIcon, name: t.physics, list: t.p, gradient: "from-sky-500 to-blue-700" },
    { href: "/virtual-lab/chemistry", icon: FlaskConicalIcon, name: t.chemistry, list: t.c, gradient: "from-blue-600 to-green-800" },
    { href: "/virtual-lab/biology", icon: DnaIcon, name: t.biology, list: t.b, gradient: "from-sky-500 to-sky-800" },
  ];
  return (
    <section className="container-page py-8">
      <h2 className="text-center text-2xl font-black text-foreground sm:text-3xl">{t.title}</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {cards.map(({ href, icon: Icon, name, list, gradient }) => (
          <Link key={href} href={href} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary">
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white`}>
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-extrabold text-foreground">{name}</span>
              <span className="block text-sm text-muted-foreground">{list}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
