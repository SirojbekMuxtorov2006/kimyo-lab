# Fanxona — Design System

> Companion skill: `.claude/skills/fanxona-ui-design/SKILL.md`
> Source of truth for tokens and utility classes: `client/src/app/globals.css`
> Compiled CSS: `client/src/styles/tailwind-compiled.css` (rebuild with `npm run build:css`)

## 1. Visual Direction

**Premium science playground.** Warm off-white paper, deep ink-navy immersive sections, lime brand primary, and three saturated subject accents. Playful enough for school students, polished enough for teachers and school buyers.

- Cards are tactile: rounded-[24–28px], hairline borders, soft shadows, colored top threads and hover lift.
- Color is everywhere but structured: each section owns one tone.
- Icons sit in glossy `icon-badge` tiles.
- Real imagery (Uzbek classroom, young scientist, 3D water molecule) wherever it adds proof or warmth.
- Full light/dark support, slick CSS illustration animations, `prefers-reduced-motion` respected.

## 2. Color Tokens

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--background` | `#f6f7f2` | `#070b14` | Page background |
| `--foreground` | `#0f172a` | `#f1f5f9` | Primary text |
| `--card` | `#ffffff` | `#0e1626` | Surfaces |
| `--muted-foreground` | `#5b6779` | `#9aa8be` | Secondary text |
| `--border` | `#e3e8dc` | `#1e2c42` | Dividers |
| `--primary` | `#65a30d` | `#a3e635` | Brand lime |
| `--primary-foreground` | `#ffffff` | `#102004` | Text on primary |
| `--navy` | `#0b1220` | — | Dark sections / footer / ink cards |

Subject colors: physics `#3b82f6`, chemistry `#8b5cf6`, biology `#f43f5e`.
Accents: sky `#0ea5e9`, amber `#f59e0b`, violet `#8b5cf6`, rose `#f43f5e`, teal `#14b8a6`, lime `#84cc16`, ink `#334155`.

### Tone classes

Add `tone-physics`, `tone-chemistry`, `tone-biology`, `tone-lime`, `tone-sky`, `tone-amber`, `tone-violet`, `tone-rose`, `tone-teal` or `tone-ink` to a wrapper. It sets `--tone`, `--tone-2` and `--tone-soft`; children use `var(--tone)` for glows, chips and hover states.

### Gradients & shadows

- `.btn-brand` — `#84cc16 → #65a30d → #4d7c0f` pill CTA with animated gradient and lime shadow.
- `.text-gradient` — dark-lime → teal → blue heading gradient.
- Dark sections use `#0b1220` / `#080d1a` plus aura radial gradients and `.bg-grid-dark`.
- Shadows: `--shadow-card`, `--shadow-float`, colored per-tone glows.

## 3. Typography

| Role | Font | Token |
| --- | --- | --- |
| Display / hero / section headings | Unbounded | `--font-heading` / `--font-display` |
| Body & UI | Lexend | `--font-body` |
| Titles fallback/latin | Inter | `--font-title` |
| Formulas, numbers, labels | JetBrains Mono | `--font-mono` |

Hero: `text-[34px] sm:text-5xl xl:text-[58px] font-black leading-[1.12]`.
Section H2: `text-3xl sm:text-4xl lg:text-[44px] font-black`.
Body: 15–17px, relaxed leading. Formulas/numbers: `font-mono tabular-nums`.

## 4. Layout & Rhythm

- `.container-page` — centered, responsive padding (max width controlled per page, header uses `max-w-[88rem]`).
- `.section-padding` — 4.5rem mobile / 6.5rem desktop vertical rhythm.
- `.page-band` — shared backdrop for inner-page `PageHero`.
- `.landing-hero` — homepage hero aurora + grid backdrop.
- Radii: pills for buttons/badges; `1.5–1.75rem` for cards; `2rem` for hero panels.
- Homepage order: Hero → experiment ribbon → subject cards → chemistry demo → tools bento → 4 steps → audience (students/teachers/schools) → pricing → FAQ → final CTA → footer.

## 5. Components

### Core primitives
- **Button** — `default` (lime pill + lift), `accentGradient` (`.btn-brand`), `secondary`, `outline` (glass), `ghost`, `link`, `destructive`; sizes `sm/default/lg/icon/iconSm`.
- **Card** — `default`, `elevated`, `interactive` (`.card-hover`), `glass`; gradient top thread via `[data-slot=card]::before`.
- **Badge** — `default`, `secondary`, `outline`, `accent`, `demo`, `success`, `destructive`, `accentGradient`, `dark`, `light`.
- **IconBadge** (`shared/icon-badge.tsx`) — tones `lime | blue | violet | orange | pink | teal | dark | cream`; 3D tile that pops on hover of `a`, `.lift`, `.card-hover`, `.group`.
- **PageHero** (`shared/page-hero.tsx`) — breadcrumb, eyebrow pill, title, description, colored icon tile + desktop floating icon frame, optional children.
- **SectionHeading** — eyebrow (`w-fit`) + title + description; left/center; light/inverted.
- **Dialog / Sheet / Accordion** — Radix primitives styled with tokens; mobile nav sheet uses ink gradient active state.

### Hover system
- `.lift` — `-4px` translate, tone-tinted border and shadow.
- `.card-hover` — lighter lift + `--shadow-float`.
- `.nudge` — arrow icon slides right on ancestor hover.
- `.pop` — icon badge scales/rotates on hover.

### Illustration & motion
- `SubjectArt` — animated SVG for physics (pendulum + atom), chemistry (flasks/bubbles), biology (DNA + leaf).
- `HeroDemo` — live mini labs: pendulum period, electron-shell builder, Punnett square; dark `#0b1424` frame, `FlatStage` canvas drawings.
- CSS animation helpers: `.art-swing`, `.art-sway`, `.art-spin`, `.art-float`, `.art-rise`, `.art-twinkle`, `.ribbon`.
- Reduced motion: all animations/transitions disabled under `prefers-reduced-motion: reduce`.

## 6. Section Recipes

- **Subject cards** — 3-col grid; each card has a saturated gradient header with white `SubjectArt`, glass icon tile, count chip, 3 featured experiment rows, gradient CTA and colored hover rows.
- **Tools bento** — `md:grid-cols-2 lg:grid-cols-6`: dark virtual-lab tile (4 cols) + violet AI tutor (2), sky molecules + amber quiz + teal calculator (2 each), rose library panorama (6).
- **Pricing** — ink navy section, monthly/yearly toggle, 4 plans; student plan is lime-tinted, raised and labeled popular.
- **FAQ** — left sticky heading + navy help card; right accordion with cycle-colored number tiles.
- **Footer** — ink navy with triple aurora, newsletter panel, 3 link columns with colored hover, contact rows, social tiles.
- **Auth** — always-dark `#080d1a` aurora shell, glass header, white `AuthCard` with rainbow top thread and lime IconBadge.

## 7. Imagery

| Asset | Usage |
| --- | --- |
| `/images/landing/scientist-uz.jpg` | About mission visual |
| `/images/pilot/uz-classroom-wide.jpg` | Schools section banner, About approach panel |
| `/images/product/molecule-3d.jpg` | Molecule/science context |
| `/images/product/periodic-table.jpg` | Periodic table context |

Old Molarya/Fanxona-branded screenshots are deprecated for marketing use. Use `next/image` with explicit dimensions and localized alt text.

## 8. Development Workflow

```bash
cd client
npm run dev              # Next.js 16 dev server
npm run build:css        # Required after adding/changing classes or globals.css
npm run typecheck
npm run lint
npm test
npm run build
```

Never reintroduce Tailwind palette remaps. Legacy `#8bc540` hexes should be migrated to `primary`, `.btn-brand` or `IconBadge`. Keep all next-intl keys and functional lab/quiz/auth logic intact.
