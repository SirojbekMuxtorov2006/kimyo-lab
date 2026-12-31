---
name: fanxona-ui-design
description: Use this skill when designing, redesigning, reviewing or fixing any screen or component in the Fanxona (kimyo-lab, Next.js + Tailwind v4) client. Covers the premium science-playground visual language, color tokens, subject tones, cards, icon badges, imagery, motion, responsive rules and the compiled-CSS workflow.
---

# Fanxona UI Design Skill

Fanxona (kimyo-lab) is a virtual science laboratory for Uzbek schools (physics, chemistry, biology). The interface must feel like a **premium science playground**: warm off-white paper in light mode, deep ink-navy for immersive/dark sections, lime brand primary, and three vivid subject accents.

## 1. Golden Rules

1. **Never make the site monochrome lime.** Lime is the brand, not the only color. Every section gets at least one supporting accent (sky, violet, rose, amber, teal).
2. **Do not remap Tailwind palettes.** `globals.css` once remapped blue/indigo/violet/sky/cyan to lime, which killed all color. Keep `sky`, `blue`, `violet`, `rose`, `amber`, `teal` as real hues.
3. **Prefer semantic tokens and `.tone-*` helpers** over hardcoded hexes in components. Legacy `#8bc540` is old brand lime — migrate to `primary` / `btn-brand` / `icon-badge`.
4. **Every card is interactive.** Hover lifts, glows using the card tone, and nudges arrows. Wrap a section in one tone class so the glow follows the accent automatically.
5. **Preserve functionality and i18n.** Keep next-intl keys, all links, forms, lab/quiz logic and `prefers-reduced-motion`. Copy should use existing localized strings; only add inline `TEXT` maps when a component already uses that pattern (the marketing components do).
6. **No dead UI.** If it looks clickable, it must work. If it is decorative, mark it `aria-hidden="true"`.

## 2. Color System

Defined in `client/src/app/globals.css`.

| Role | Light | Dark |
| --- | --- | --- |
| Page background | `#f6f7f2` | `#070b14` |
| Card / surface | `#ffffff` | `#0e1626` |
| Ink text | `#0f172a` | `#f1f5f9` |
| Muted text | `#5b6779` | `#9aa8be` |
| Border | `#e3e8dc` | `#1e2c42` |
| Brand primary | `#65a30d` | `#a3e635` |
| Brand bright | `#84cc16` | `#84cc16` |
| Ink navy (dark sections) | `#0b1220` | — |

### Subject & feature tones

Use these classes on a wrapper; children use `var(--tone)`, `var(--tone-2)`, `var(--tone-soft)`.

| Class | Tone | Use for |
| --- | --- | --- |
| `.tone-physics` | `#3b82f6 → #6366f1` | Physics |
| `.tone-chemistry` | `#8b5cf6 → #d946ef` | Chemistry |
| `.tone-biology` | `#f43f5e → #fb923c` | Biology |
| `.tone-lime` | `#65a30d → #84cc16` | Brand, virtual lab |
| `.tone-sky` | `#0ea5e9 → #2563eb` | Molecules, AI, steps |
| `.tone-amber` | `#f59e0b → #f97316` | Quizzes, gamification |
| `.tone-violet` | `#8b5cf6 → #d946ef` | AI tutor, schools |
| `.tone-rose` | `#f43f5e → #ec4899` | Library, biology |
| `.tone-teal` | `#14b8a6 → #0ea5e9` | Calculators |
| `.tone-ink` | `#334155 → #0b1220` | Neutral / contact |

### Brand gradient & buttons

- Primary CTA: `<Link className="btn-brand ... rounded-full">` or `<Button variant="accentGradient">`.
- Default `<Button>`: lime pill with lift and lime shadow.
- Secondary: white/outline glass pill, `hover:-translate-y-0.5`.
- Dark sections: ink navy `#0b1220` with aurora radial gradients, `.bg-grid-dark`, and colored glows — not flat black.
- Auth: always dark aurora (`#080d1a`), glassy header, white elevated card with a lime→sky→violet top thread and `.icon-badge` icon.

## 3. Typography

Loaded in `src/app/[locale]/layout.tsx`:

- `--font-body` → Lexend (body/UI)
- `--font-heading` / `--font-display` → Unbounded (big hero/display)
- `--font-title` → Inter
- `--font-mono` → JetBrains Mono (formulas, numbers, labels)

Scale: hero `text-[34px] sm:text-5xl xl:text-[58px] font-black leading-[1.12]`; section H2 `text-3xl sm:text-4xl lg:text-[44px] font-black`; card title `text-lg/xl font-extrabold`. Use `text-balance` on headings.

## 4. Core Classes (globals.css)

- `.container-page` — centered max-width container with responsive padding.
- `.section-padding` — 4.5rem / 6.5rem vertical rhythm.
- `.icon-badge` + `.icon-badge-<lime|blue|violet|orange|pink|teal|dark|cream>` — glossy 3D icon tile. React wrapper: `<IconBadge icon={Icon} tone="blue" />` (`src/components/shared/icon-badge.tsx`). It bounces/rotates on hover of any `a`, `.lift`, `.card-hover` or `.group` ancestor.
- `.lift` — hover `translateY(-4px)`, border tinted by `--tone`, colored glow shadow from `--tone`.
- `.card-hover` — lighter lift + shadow.
- `.nudge` — arrow slides right on hover (`group-hover`).
- `.pop` — icon scales/rotates on hover.
- `.eyebrow` — uppercase pill label; add `w-fit` whenever it is a flex child so it does not stretch.
- `.text-gradient` — dark-lime → teal → blue gradient text (section headings).
- `.hero-mark` — rounded lime highlight behind highlighted hero words.
- `.landing-hero`, `.page-band`, `.bg-aurora-soft`, `.bg-grid`, `.bg-grid-dark` — section backdrops.
- `.btn-brand` — brand gradient pill button with moving gradient on hover.
- `.art-*` (`art-swing`, `art-spin`, `art-float`, `art-rise`, `art-twinkle`, `art-sway`) — lightweight CSS illustration animations; `.ribbon` — slow marquee of experiment chips.
- `[data-slot=card]::before` — gradient thread along the top of every `<Card>`.
- `.dark` variants + `@media (prefers-reduced-motion: reduce)` are built in; keep them working.

## 5. Components & Patterns

### Cards
Use `rounded-[28px] border border-border bg-card shadow-[var(--shadow-card)]` plus `lift group` and a tone class. Hero/feature cards may use darker/inverted surfaces (ink navy, violet gradient, lime-tinted highlight) to create rhythm. Keep body copy dark on light cards.

### Icon usage
- Subject/feature tiles: `IconBadge` with varied tones, never all the same green.
- Inline small icons: `lucide-react` at `size-4` / `size-5`, colored with the section's tone or `text-primary`.
- Brand social icons: lucide no longer ships brand glyphs — use Send/Camera/Play or inline SVG. Never import `InstagramIcon`/`YoutubeIcon` from `lucide-react`.

### Imagery
Neutral local assets in `client/public/images/`:

- `/images/landing/scientist-uz.jpg` — About mission, auth/decorative proof.
- `/images/pilot/uz-classroom-wide.jpg` — For schools / About approach.
- `/images/product/molecule-3d.jpg` — molecules / science cards.
- `/images/product/periodic-table.jpg` — periodic table context.
- Avoid old Molarya/Fanxona-branded screenshots (`virtual-lab.jpg`, `hero-laptop.png`, `screens/*`).

Use `next/image` with explicit `width`/`height`, `sizes`, meaningful localized `alt`, rounded overflow-hidden frames, and gradient overlays when text sits on top.

### Section order (homepage)
1. `KimyoLabHero` — pilot badge, bold headline with `.hero-mark`, two CTAs, 3 colored stat cards, interactive `HeroDemo` in dark glass frame with floating formula chips.
2. Experiment ribbon marquee.
3. Subject cards (`SubjectCards`) — blue physics, violet chemistry, rose biology, each with `SubjectArt` illustration and three starter experiments.
4. Chemistry demo strip + `HowItWorks`/walkthrough.
5. `ToolsBento` — 6-tile bento: dark virtual-lab tile with periodic mini-grid, violet AI tutor tile, sky molecules (H₂O SVG), amber quiz, teal calculator, rose library. Grid is `md:grid-cols-2 lg:grid-cols-6`.
6. `StepProcessSection` — 4 colored step cards (sky → violet → amber → rose).
7. `AudienceSection` — students/teachers/schools colored cards.
8. `PricingSection` — ink navy section, 4 plans with highlighted lime student plan.
9. `FaqSection` — sticky left heading + navy help card, accordion on right.
10. `CtaSection` — ink navy rounded panel with floating glass flasks and subject chips.
11. Footer — ink navy, aurora glows, newsletter card, colored link columns.

### Inner pages
- Shared `PageHero`: breadcrumb, eyebrow pill, big heading, colored icon tile + floating decorative tile on desktop, optional children (stats chips).
- Auth: `AuthCard` in `(auth)/layout.tsx` dark aurora shell.
- Labs/immersive experiences keep their own dark UI (`#0d1220`); only surrounding marketing chrome follows the new system.

## 6. Motion & Accessibility

- Easing: `--ease-out-expo` (`cubic-bezier(.16,1,.3,1)`) for enter, spring for play.
- Hover transitions 200–300ms; nothing over 500ms except ambient loops (ribbon 64s, art-spin 14s).
- Touch targets ≥ 40px (`size-10`/`size-11`).
- Focus rings: `focus-visible:outline-2 focus-visible:outline-ring`.
- Respect `.dark` contrast and `prefers-reduced-motion`; decorative layers are `pointer-events-none` + `aria-hidden`.
- Responsive: design mobile-first. Test 390, 768, 1024, 1280, 1440. Cards stack on mobile; bento switches from 1-col to 2-col (`md`) to 6-col (`lg`).

## 7. Mandatory Workflow

This project compiles Tailwind v4 to a static CSS file. **Any new class name or edit in `globals.css` requires rebuilding:**

```bash
cd client
node scripts/build-css.js      # regenerates src/styles/tailwind-compiled.css
npx tsc --noEmit               # type safety
npx eslint <changed files>     # lint
```

Before finishing a change:
1. Rebuild CSS (`npm run build:css`).
2. Check TypeScript, lint, and ideally `npm run build` / `npm test`.
3. Open dev server (`npm run dev` — currently `http://localhost:3001/uz` if 3000 is busy) and review:
   - `/uz` homepage at top and each section,
   - `/uz/labs`, `/uz/labs/chemistry`, `/uz/courses`, `/uz/tools`, `/uz/pricing`, `/uz/login`, `/uz/about`, `/uz/features`, `/uz/for-schools`, `/uz/quizzes`,
   - light + dark theme, and narrow (~390px) viewport.
4. Look for: overflow/clipped text, stretched flex eyebrows (add `w-fit`), low-contrast text on dark overlays, stale old-lime buttons, layout shifts, and console errors.

## 8. Common Pitfalls

- New Tailwind class not reflected in browser → forgot `node scripts/build-css.js`.
- Eyebrow pill spans full width → flex child without `w-fit`.
- All cards look identical → add `tone-*` and vary dark/light/colored surfaces, icon tones, and illustration.
- Colors vanished into lime → check for palette remaps at the bottom of `globals.css` (do not reintroduce them).
- Hardcoded old lime `#8bc540` in an older inner component → replace with `primary`, `btn-brand`, or an `IconBadge` tone.
- Copy hardcoded in a component that supports next-intl → use translation keys or extend the existing local `TEXT` map pattern for marketing sections.
