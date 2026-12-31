import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { CircleHelpIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Link } from "@/i18n/navigation";
import { asLang } from "@/lib/science/i18n";

const TEXT = {
  uz: {
    eyebrow: "Yordam", title: "Qanday boshlash kerak", description: "Birinchi tajriba to‘rt qadamda va ko‘p uchraydigan muammolar yechimi.", cta: "Laboratoriyani ochish", stepsTitle: "Birinchi tajriba", problemsTitle: "Nimadir ishlamasa", safetyTitle: "Tajriba xavfsizligi", contactTitle: "Kimga murojaat qilish", contact: "Aloqa sahifasi",
    steps: [["Laboratoriyani oching", "Tajribani akkauntsiz ham boshlash mumkin. Natijalarni kabinetda saqlash uchun tizimga kiring."], ["Tajribani tanlang", "Tayyor ssenariylardan birini yoki erkin rejimni tanlang."], ["Tajribani o‘tkazing", "Idishni qo‘ying va ko‘rsatma bo‘yicha reaktivlarni qo‘shing."], ["Natijani tahlil qiling", "Kuzatuvni reaksiya tenglamasi bilan solishtiring va tushuntirishni o‘qing."]],
    problems: [["Parol esdan chiqdi", "Kirish sahifasidagi parolni tiklash havolasidan foydalaning."], ["Sahifa ochilmayapti", "Internetni tekshiring, sahifani yangilang va qayta kiring."], ["Natija saqlanmadi", "Saqlash uchun tizimga kirgan bo‘lishingiz va internet bo‘lishi kerak."]],
    safety: "Virtual tajriba o‘qituvchi yo‘l-yo‘rig‘i va nazoratining o‘rnini bosmaydi. Haqiqiy moddalar bilan uyda takrorlamang.",
    help: "O‘quvchilarga o‘qituvchi yordam beradi. Muammo qolsa, nima qilganingizni yozib, parolsiz ekran rasmini yuboring.",
  },
  ru: {
    eyebrow: "Помощь", title: "Как начать работу", description: "Первый опыт за четыре шага и решения частых проблем.", cta: "Открыть лабораторию", stepsTitle: "Первый опыт", problemsTitle: "Если что-то не работает", safetyTitle: "Безопасность опытов", contactTitle: "К кому обратиться", contact: "Страница контактов",
    steps: [["Откройте лабораторию", "Начать можно без аккаунта. Войдите, чтобы сохранять результаты в кабинете."], ["Выберите опыт", "Возьмите готовый сценарий или свободный режим."], ["Проведите опыт", "Поставьте сосуд и добавьте реактивы по подсказкам."], ["Разберите результат", "Сравните наблюдение с уравнением и прочитайте объяснение."]],
    problems: [["Забыли пароль", "Воспользуйтесь восстановлением пароля на странице входа."], ["Страница не открывается", "Проверьте интернет, обновите страницу и войдите ещё раз."], ["Результат не сохранился", "Для сохранения нужны вход в аккаунт и интернет."]],
    safety: "Виртуальный опыт не заменяет инструктаж и контроль учителя. Не повторяйте его дома с настоящими веществами.",
    help: "Ученикам поможет учитель. Если проблема осталась, опишите свои действия и приложите снимок экрана без паролей.",
  },
  en: {
    eyebrow: "Help", title: "Getting started", description: "Your first experiment in four steps, plus fixes for common problems.", cta: "Open the lab", stepsTitle: "First experiment", problemsTitle: "If something goes wrong", safetyTitle: "Experiment safety", contactTitle: "Who to contact", contact: "Contact page",
    steps: [["Open the lab", "You can start without an account. Sign in to keep your results in your dashboard."], ["Choose an experiment", "Take a ready scenario or the free mode."], ["Run it", "Place a vessel and add reagents as the guide suggests."], ["Review the result", "Compare what you saw with the equation and read the explanation."]],
    problems: [["Forgot your password", "Use password recovery on the sign-in page."], ["A page will not open", "Check your connection, reload and sign in again."], ["A result was not saved", "Saving needs you to be signed in and online."]],
    safety: "A virtual experiment does not replace a teacher’s instruction and supervision. Do not repeat it at home with real chemicals.",
    help: "Students can ask their teacher. If the problem remains, describe what you did and attach a screenshot without passwords.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const x = TEXT[asLang(await getLocale())];
  return { title: `${x.title} | Fanxona`, description: x.description };
}

export default async function HelpPage() {
  const x = TEXT[asLang(await getLocale())];
  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} description={x.description} icon={CircleHelpIcon}>
        <Link href="/virtual-lab" className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">{x.cta}</Link>
      </PageHero>
      <div className="container-page space-y-12 py-12">
        <section>
          <h2 className="text-2xl font-black text-foreground">{x.stepsTitle}</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {x.steps.map(([title, text], i) => (
              <li key={title} className="rounded-3xl border border-border bg-card p-6">
                <span className="font-mono text-2xl font-black text-primary">{i + 1}</span>
                <h3 className="mt-3 text-base font-extrabold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="max-w-3xl">
          <h2 className="text-2xl font-black text-foreground">{x.problemsTitle}</h2>
          <div className="mt-5 space-y-3">
            {x.problems.map(([title, text]) => (
              <details key={title} className="rounded-2xl border border-border bg-card p-5">
                <summary className="cursor-pointer text-sm font-extrabold text-foreground">{title}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-lg font-extrabold text-foreground">{x.safetyTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.safety}</p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-lg font-extrabold text-foreground">{x.contactTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.help}</p>
            <Link href="/contact" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">{x.contact} →</Link>
          </div>
        </section>
      </div>
    </>
  );
}
