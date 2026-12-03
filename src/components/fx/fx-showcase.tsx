"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AtomIcon,
  DropletsIcon,
  FlameIcon,
  FlaskConicalIcon,
  MoonStarIcon,
  SparklesIcon,
  SunIcon,
  WavesIcon,
  ZapIcon,
} from "lucide-react";
import {
  AtomStage3D,
  AuroraBackground,
  BubbleLayer,
  CountUp,
  GlowBorder,
  MagneticButton,
  Marquee,
  NoiseOverlay,
  PageTransition,
  ParticleField,
  SpotlightCard,
  SpotlightGrid,
  TextReveal,
  TiltCard,
  TiltLayer,
} from "@/components/fx";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { blurIn, fadeUp, resolveVariants, staggerContainer } from "@/lib/motion";

const SHOWCASE_ELEMENTS = [
  { z: 1, sym: "H", name: "Hydrogen", mass: "1.008" },
  { z: 2, sym: "He", name: "Helium", mass: "4.0026" },
  { z: 6, sym: "C", name: "Carbon", mass: "12.011" },
  { z: 7, sym: "N", name: "Nitrogen", mass: "14.007" },
  { z: 8, sym: "O", name: "Oxygen", mass: "15.999" },
  { z: 11, sym: "Na", name: "Sodium", mass: "22.990" },
  { z: 17, sym: "Cl", name: "Chlorine", mass: "35.45" },
  { z: 26, sym: "Fe", name: "Iron", mass: "55.845" },
  { z: 29, sym: "Cu", name: "Copper", mass: "63.546" },
  { z: 30, sym: "Zn", name: "Zinc", mass: "65.38" },
  { z: 47, sym: "Ag", name: "Silver", mass: "107.87" },
  { z: 79, sym: "Au", name: "Gold", mass: "196.97" },
  { z: 82, sym: "Pb", name: "Lead", mass: "207.2" },
  { z: 92, sym: "U", name: "Uranium", mass: "238.03" },
];

const TOKEN_SWATCHES = [
  { name: "--bg-0", hex: "#070816 / #F7F7FC", bg: "bg-bg-0 border border-[var(--glass-border)]" },
  { name: "--bg-1", hex: "#0D1026 / #FFFFFF", bg: "bg-bg-1 border border-[var(--glass-border)]" },
  { name: "--bg-2", hex: "#151938 / #EEF0FA", bg: "bg-bg-2 border border-[var(--glass-border)]" },
  { name: "--fx-primary", hex: "#7C5CFF", bg: "bg-[#7C5CFF]" },
  { name: "--primary-2", hex: "#4F7CFF", bg: "bg-[#4F7CFF]" },
  { name: "--accent-cyan", hex: "#22D3EE", bg: "bg-[#22D3EE]" },
  { name: "--accent-pink", hex: "#F472B6", bg: "bg-[#F472B6]" },
  { name: "--accent-gold", hex: "#FBBF24", bg: "bg-[#FBBF24]" },
  { name: "--fx-success", hex: "#34D399", bg: "bg-[#34D399]" },
  { name: "--fx-danger", hex: "#F87171", bg: "bg-[#F87171]" },
];

export function FxShowcase() {
  const t = useTranslations("DevFx");
  const { resolvedTheme, setTheme } = useTheme();
  const {
    reducedMotion,
    liteMode,
    manualLiteMode,
    manualReducedMotion,
    setManualLiteMode,
    setManualReducedMotion,
  } = useMotionPreferences();

  const [waveStep, setWaveStep] = React.useState(0);
  const gsapBoxRef = React.useRef<HTMLDivElement>(null);
  const gsapFillRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (reducedMotion || !gsapBoxRef.current || !gsapFillRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        gsapFillRef.current,
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: gsapBoxRef.current,
            start: "top 85%",
            end: "bottom 35%",
            scrub: 0.5,
          },
        }
      );
    }, gsapBoxRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <PageTransition transitionKey={waveStep}>
      <AuroraBackground className="relative min-h-screen bg-bg-0 text-foreground">
        <NoiseOverlay />
        <ParticleField count={200} />

        <div className="container-page relative z-10 space-y-16 py-12 sm:py-16">
          {/* Hero Header */}
          <motion.section
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="visible"
            className="space-y-6 text-center"
          >
            <motion.div variants={resolveVariants(fadeUp, reducedMotion)}>
              <span className="fx-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#22D3EE] shadow-glow-sm">
                <SparklesIcon className="size-3.5 text-[#7C5CFF]" aria-hidden="true" />
                {t("eyebrow")}
              </span>
            </motion.div>

            <TextReveal
              as="h1"
              text={t("heroTitle")}
              trigger="mount"
              gradientWords={["laboratoriya", "kechasi", "цифровой", "лаборатории", "Laboratory", "Night"]}
              className="fx-h1 mx-auto max-w-4xl"
            />

            <motion.p
              variants={resolveVariants(blurIn, reducedMotion)}
              className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              {t("heroSubtitle")}
            </motion.p>

            {/* Runtime & Accessibility Controls */}
            <motion.div
              variants={resolveVariants(fadeUp, reducedMotion)}
              className="fx-glass mx-auto max-w-4xl rounded-[28px] p-5 shadow-glow-sm"
            >
              <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("controlsTitle")}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  className="fx-focus-ring fx-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors hover:border-[#7C5CFF]/60"
                >
                  {resolvedTheme === "dark" ? (
                    <MoonStarIcon className="size-3.5 text-[#7C5CFF]" aria-hidden="true" />
                  ) : (
                    <SunIcon className="size-3.5 text-[#FBBF24]" aria-hidden="true" />
                  )}
                  {resolvedTheme === "dark" ? t("themeDark") : t("themeLight")}
                </button>

                <button
                  type="button"
                  onClick={() => setManualLiteMode(manualLiteMode === null ? !liteMode : !manualLiteMode)}
                  className="fx-focus-ring fx-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors hover:border-[#22D3EE]/60"
                >
                  <ZapIcon className="size-3.5 text-[#22D3EE]" aria-hidden="true" />
                  {t("liteMode")}:{" "}
                  <span className="font-mono text-[#22D3EE]">
                    {liteMode ? t("statusActive") : t("statusAuto")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setManualReducedMotion(
                      manualReducedMotion === null ? !reducedMotion : !manualReducedMotion
                    )
                  }
                  className="fx-focus-ring fx-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors hover:border-[#F472B6]/60"
                >
                  <AtomIcon className="size-3.5 text-[#F472B6]" aria-hidden="true" />
                  {t("reducedMotion")}:{" "}
                  <span className="font-mono text-[#F472B6]">
                    {reducedMotion ? t("statusActive") : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setWaveStep((s) => s + 1)}
                  className="fx-focus-ring inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#7C5CFF,#22D3EE)] px-4 py-2 text-xs font-bold text-white shadow-glow-sm"
                >
                  <WavesIcon className="size-3.5" aria-hidden="true" />
                  {t("triggerWave")}
                </button>
              </div>
            </motion.div>
          </motion.section>

          {/* Design Tokens & Typography */}
          <section className="space-y-5">
            <div>
              <h2 className="fx-h2">{t("tokensTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("tokensSub")}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {TOKEN_SWATCHES.map((sw) => (
                <div key={sw.name} className="fx-glass rounded-[20px] p-3.5">
                  <div className={`h-11 w-full rounded-[12px] ${sw.bg}`} />
                  <p className="mt-2.5 font-mono text-xs font-bold">{sw.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{sw.hex}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 1. MagneticButton */}
          <section className="fx-glass rounded-[28px] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold sm:text-2xl">{t("buttonsTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("buttonsSub")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <MagneticButton variant="brand">
                <FlaskConicalIcon className="size-4" aria-hidden="true" />
                {t("btnBrand")}
              </MagneticButton>
              <MagneticButton variant="glass">{t("btnGlass")}</MagneticButton>
              <MagneticButton variant="gold">{t("btnGold")}</MagneticButton>
              <MagneticButton variant="pink">
                <DropletsIcon className="size-4" aria-hidden="true" />
                {t("btnPink")}
              </MagneticButton>
            </div>
          </section>

          {/* 2 & 3. TiltCard + TiltLayer + GlowBorder */}
          <section className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold sm:text-2xl">{t("tiltTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("tiltSub")}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <GlowBorder mode="hover">
                <TiltCard className="h-full border-0 bg-transparent p-6">
                  <TiltLayer depth={36}>
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#7C5CFF]/20 text-[#7C5CFF] shadow-glow-sm">
                      <FlaskConicalIcon className="size-6" aria-hidden="true" />
                    </span>
                  </TiltLayer>
                  <TiltLayer depth={22} className="mt-4">
                    <span className="font-mono text-[11px] font-semibold text-[#22D3EE]">
                      {t("card1Tag")}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold">{t("card1Title")}</h3>
                  </TiltLayer>
                  <TiltLayer depth={12} className="mt-2">
                    <p className="text-sm text-muted-foreground">{t("card1Desc")}</p>
                    <p className="mt-3 font-mono text-xs text-[#7C5CFF]">N₂ + 3H₂ ⇌ 2NH₃</p>
                  </TiltLayer>
                </TiltCard>
              </GlowBorder>

              <GlowBorder mode="always">
                <TiltCard glareColor="rgba(251, 191, 36, 0.22)" className="h-full border-0 bg-transparent p-6">
                  <TiltLayer depth={40}>
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#FBBF24]/20 text-[#FBBF24]">
                      <SparklesIcon className="size-6" aria-hidden="true" />
                    </span>
                  </TiltLayer>
                  <TiltLayer depth={24} className="mt-4">
                    <span className="font-mono text-[11px] font-semibold text-[#FBBF24]">
                      {t("card2Tag")}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold">{t("card2Title")}</h3>
                  </TiltLayer>
                  <TiltLayer depth={12} className="mt-2">
                    <p className="text-sm text-muted-foreground">{t("card2Desc")}</p>
                    <p className="mt-3 font-mono text-xs text-[#FBBF24]">
                      Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃
                    </p>
                  </TiltLayer>
                </TiltCard>
              </GlowBorder>

              <GlowBorder mode="hover">
                <TiltCard glareColor="rgba(244, 114, 182, 0.25)" className="h-full border-0 bg-transparent p-6">
                  <TiltLayer depth={36}>
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#F472B6]/20 text-[#F472B6]">
                      <FlameIcon className="size-6" aria-hidden="true" />
                    </span>
                  </TiltLayer>
                  <TiltLayer depth={22} className="mt-4">
                    <span className="font-mono text-[11px] font-semibold text-[#F472B6]">
                      {t("card3Tag")}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold">{t("card3Title")}</h3>
                  </TiltLayer>
                  <TiltLayer depth={12} className="mt-2">
                    <p className="text-sm text-muted-foreground">{t("card3Desc")}</p>
                    <p className="mt-3 font-mono text-xs text-[#F472B6]">NaOH + HIn → In⁻ (pink)</p>
                  </TiltLayer>
                </TiltCard>
              </GlowBorder>
            </div>
          </section>

          {/* 4, 5, 6. SpotlightGrid + CountUp */}
          <section className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold sm:text-2xl">{t("spotlightTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("spotlightSub")}</p>
            </div>

            <SpotlightGrid className="sm:grid-cols-2 lg:grid-cols-4">
              <SpotlightCard accentColor="rgba(124,92,255,0.65)">
                <p className="font-heading text-3xl font-extrabold text-[#7C5CFF]">
                  <CountUp to={118} />
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{t("stat1Label")}</p>
              </SpotlightCard>
              <SpotlightCard accentColor="rgba(34,211,238,0.65)">
                <p className="font-heading text-3xl font-extrabold text-[#22D3EE]">
                  <CountUp to={90} suffix="+" />
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{t("stat2Label")}</p>
              </SpotlightCard>
              <SpotlightCard accentColor="rgba(52,211,153,0.65)">
                <p className="font-heading text-3xl font-extrabold text-[#34D399]">
                  <CountUp to={0.05} decimals={2} prefix="< " />
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{t("stat3Label")}</p>
              </SpotlightCard>
              <SpotlightCard accentColor="rgba(251,191,36,0.65)">
                <p className="font-heading text-3xl font-extrabold text-[#FBBF24]">
                  <CountUp to={60} suffix=" FPS" />
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{t("stat4Label")}</p>
              </SpotlightCard>
            </SpotlightGrid>
          </section>

          {/* 7, 8, 9. R3F 3D GLSL Shader + BubbleLayer + ParticleField */}
          <section className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold sm:text-2xl">{t("stage3dTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("stage3dSub")}</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <AtomStage3D caption={t("stage3dCaption")} />

              <div className="fx-glass relative flex h-[320px] flex-col justify-between overflow-hidden rounded-[28px] p-6">
                <BubbleLayer count={22} tint="cyan" />
                <div className="relative z-10">
                  <span className="rounded-full bg-[#22D3EE]/15 px-3 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
                    H₂↑ · CO₂↑ · O₂↑
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold">{t("bubbleCardTitle")}</h3>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    {t("bubbleCardDesc")}
                  </p>
                </div>
                <div className="relative z-10 font-mono text-xs text-[#22D3EE]">
                  CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑
                </div>
              </div>
            </div>
          </section>

          {/* GSAP ScrollTrigger + Lenis Scrubbed Reaction Bar */}
          <section ref={gsapBoxRef} className="fx-glass rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold sm:text-2xl">{t("gsapTitle")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("gsapSub")}</p>
              </div>
              <span className="rounded-full border border-[#7C5CFF]/40 bg-[#7C5CFF]/15 px-3.5 py-1 font-mono text-xs font-bold text-[#7C5CFF]">
                {t("gsapEquation")}
              </span>
            </div>
            <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-bg-2">
              <div
                ref={gsapFillRef}
                className="h-full w-full origin-left rounded-full bg-[linear-gradient(90deg,#7C5CFF,#4F7CFF,#22D3EE,#34D399)] shadow-glow-sm"
              />
            </div>
          </section>

          {/* 14. Marquee */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold sm:text-2xl">{t("marqueeTitle")}</h2>
            <Marquee
              durationSec={30}
              showPauseControl
              pauseLabel={t("pauseTicker")}
              playLabel={t("playTicker")}
            >
              {SHOWCASE_ELEMENTS.map((el) => (
                <div
                  key={el.z}
                  className="fx-glass flex items-center gap-3 rounded-2xl px-4 py-2.5 shadow-sm"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#7C5CFF,#22D3EE)] font-heading text-sm font-extrabold text-white">
                    {el.sym}
                  </span>
                  <div>
                    <p className="text-xs font-bold">
                      {el.z}. {el.name}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">{el.mass} u</p>
                  </div>
                </div>
              ))}
            </Marquee>
          </section>
        </div>
      </AuroraBackground>
    </PageTransition>
  );
}
