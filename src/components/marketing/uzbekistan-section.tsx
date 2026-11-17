"use client";

import * as React from "react";
import {
  BookOpenCheck,
  GraduationCap,
  Languages,
  Laptop,
  MonitorPlay,
  School,
  Wallet,
  ShieldCheck,
  Sparkles,
  MapPin,
  CheckCircle2,
  Award,
} from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { TiltCard } from "@/components/shared/tilt-card";
import { Badge } from "@/components/ui/badge";

const REGIONS = [
  "Toshkent shahri", "Samarqand", "Farg‘ona", "Andijon", "Namangan",
  "Buxoro", "Xorazm", "Qashqadaryo", "Surxondaryo", "Navoiy", "Jizzax", "Sirdaryo", "Qoraqalpog‘iston"
];

const CURRICULUM_GRADES = [
  { grade: "7-sinf", topic: "Dastlabki kimyoviy tushunchalar, toza moddalar va aralashmalar, kislorod va vodorod." },
  { grade: "8-sinf", topic: "Davriy qonun, atom tuzilishi, asosiy anorganik birikmalar sinflari (oksid, asos, kislota, tuz)." },
  { grade: "9-sinf", topic: "Elektrolitik dissotsiatsiya, metallar va nometallar, sifat reaksiyalari." },
  { grade: "10-11 sinf", topic: "Organik kimyo, uglevodorodlar, spirtlar, aldegidlar, aminokislotalar va DTM masalalari." },
];

const institutions = [
  {
    icon: School,
    title: "10,000+ Umumta’lim maktablari",
    description:
      "Ko‘plab maktablarda kimyo xonasida tortma shkaf, shisha idishlar yoki qimmat reaktivlar yetishmaydi. Molarya orqali o‘qituvchi elektron doskada tajribani xavfsiz ko‘rsatadi, o‘quvchilar esa uyda smartfon yoki kompyuterda bemalol takrorlaydi.",
    accent: "from-sky-500 to-blue-600",
    badge: "Maktab dasturi",
  },
  {
    icon: BookOpenCheck,
    title: "Prezident va Ixtisoslashtirilgan maktablar, Litseylar",
    description:
      "Chuqurlashtirilgan kimyo kursi, xalqaro olimpiadalarga (IChO, Mendeleyev) tayyorgarlik va sifat reaksiyalari tahlili uchun to‘liq raqamli poligon.",
    accent: "from-teal-400 to-emerald-600",
    badge: "Olimpiada & Litsey",
  },
  {
    icon: GraduationCap,
    title: "Tibbiyot va Farmatsevtika abituriyentlari",
    description:
      "Toshkent Tibbiyot Akademiyasi (TMA), Samarqand Davlat Tibbiyot Universiteti (SamDTU) va Farmatsevtika institutiga kiruvchi yoshlar uchun DTM/BMB savollari bo‘yicha sifat reaksiyalari trenajyori.",
    accent: "from-indigo-500 to-violet-600",
    badge: "DTM / BMB tayyorgarlik",
  },
];

const facts = [
  { icon: Languages, title: "100% O‘zbek tilida", text: "Barcha atamalar O‘zbekiston maktab darsliklariga to‘liq mos keladi" },
  { icon: MonitorPlay, title: "Elektron doskalar uchun", text: "Maktabdagi smart doskalar va proyektorlar uchun maxsus moslashgan" },
  { icon: Laptop, title: "Oddiy kompyuterda ishlaydi", text: "Qimmat videokarta shart emas, oddiy brauzerda bir zumda ochiladi" },
  { icon: Award, title: "Milliy Sertifikat & DTM", text: "Kimyoviy testlar va masalalarni tushuntirish bilan birga o‘rgatadi" },
];

export function UzbekistanSection() {
  return (
    <section
      id="ozbekiston"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-background via-card to-background py-16 lg:py-24 border-y border-border/60"
    >
      {/* Flag accent lines: blue, white with red margins, green */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-1.5" aria-hidden="true">
        <span className="flex-1 bg-[#0099b5]" />
        <span className="w-1 bg-[#ce1126]" />
        <span className="flex-1 bg-white" />
        <span className="w-1 bg-[#ce1126]" />
        <span className="flex-1 bg-[#1eb53a]" />
      </div>

      <div className="container-page mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              O‘zbekiston Ta’lim Tizimi Uchun Yaratilgan
            </span>
            <Badge variant="outline" className="text-xs">
              7–11 sinf DTS Davlat Standartlari
            </Badge>
          </div>

          <h2 className="mt-4 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Maktabdan oliygohgacha — <span className="bg-gradient-to-r from-sky-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent">barcha o‘quvchilar uchun yagona platforma</span>
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            O‘zbekiston Respublikasi maktablaridagi kimyo xonalari ehtiyojlarini inobatga olgan holda: reaktiv yetishmovchiligi, xavfsizlik talablari va laboratoriya mashg‘ulotlarini 100% amaliyotga aylantirish uchun ishlab chiqilgan.
          </p>
        </Reveal>

        {/* 3 Main Segments */}
        <div className="mt-10 grid gap-5 md:grid-cols-3" style={{ perspective: 1200 }}>
          {institutions.map(({ icon: Icon, title, description, accent, badge }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <TiltCard className="h-full rounded-3xl">
                <div className="relative h-full overflow-hidden rounded-3xl border border-border/80 bg-card p-7 shadow-card flex flex-col justify-between">
                  <div
                    className={`absolute -right-10 -top-10 size-36 rounded-full bg-gradient-to-br ${accent} opacity-10 blur-xl`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-lg`}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-muted text-muted-foreground border border-border/50">
                        {badge}
                      </span>
                    </div>

                    <h3 className="mt-5 text-[18px] font-bold text-foreground">{title}</h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-muted-foreground">{description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/50 flex items-center gap-1.5 text-xs text-primary font-medium">
                    <CheckCircle2 className="size-4 text-emerald-500" />
                    <span>Amaliy mashg‘ulotlar mavjud</span>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {/* Maktab Darsliklari Bilan Muvofiqlik Bloki */}
        <div className="mt-10 rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-primary/5 p-6 sm:p-8 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-foreground flex items-center gap-2">
                <BookOpenCheck className="size-5 text-primary" />
                O‘zbekiston Maktab Kimyo Darsliklari Rejasi
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Har bir laboratoriya ishi amaldagi darsliklar tartibi asosida joylashtirilgan
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
              100% Rasmiy Dastur
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURRICULUM_GRADES.map((item) => (
              <div key={item.grade} className="rounded-2xl border border-border/70 bg-background/60 p-4 space-y-2">
                <span className="inline-block px-2.5 py-0.5 text-xs font-bold rounded-lg bg-primary text-white">
                  {item.grade}
                </span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.topic}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Regions Coverage */}
        <div className="mt-6 rounded-2xl border border-border/60 bg-muted/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <MapPin className="size-4 text-primary shrink-0" />
            <span>O‘zbekiston bo‘ylab barcha hududlar maktablari uchun:</span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
            {REGIONS.map((r) => (
              <span key={r} className="px-2 py-0.5 rounded-md bg-card border border-border/50">
                {r}
              </span>
            ))}
          </div>
        </div>

        {/* Key Features List */}
        <Reveal delay={0.1}>
          <ul className="mt-8 grid gap-3 rounded-3xl border border-border/80 bg-card/60 p-4 backdrop-blur sm:grid-cols-2 lg:grid-cols-4 lg:p-5">
            {facts.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-cyan/15 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14.5px] font-bold text-foreground">{title}</span>
                  <span className="block text-[13px] text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
