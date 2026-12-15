# Pathogen atlas

Every slop pattern is catalogued like a pathogen: where it came from (**lineage**),
how long a fix stays fresh (**half-life**), which vital it attacks, its class, and
whether the scanner can detect it (**⚙** = automated, **👁** = human senses).

**Classes:** `L` lethal (−15, breaks Truth/Function — any L means verdict SLOP) ·
`S` severe (−6) · `M` mild (−2). Each pathogen counts at most 3× in a score.

**Lineage** explains *why* models produce it — knowing the source tells you what
regression you're fighting. **Half-life** is how fast the *replacement* also becomes
a cliché; short half-life means "don't swap it for the trendy alternative, derive it".

Format: `ID · name · class · vital · detect` → tell / lineage / cure.

---

## PIG — pigment

- **PIG-01 · Violet drift** · S · Specificity · ⚙
  Tell: gradients or accents in the 230°–290° hue band (indigo→violet→purple), esp. blue→purple.
  Lineage: 2019–24 SaaS hero templates, Tailwind `indigo-600` as default primary, AI-brand marketing.
  Cure: sample accent from the genome's pigment gene. If the anchor is genuinely violet, register a mutation.
  Half-life: short — "teal-to-lime" is already the next one.

- **PIG-02 · Chromatic noise** · S · Craft · ⚙ — > 8 distinct hues in one file / > 12 colour values. Lineage: model picks colours per component. Cure: collapse into genome palette.
- **PIG-03 · Gradient text** · S · Specificity · ⚙ — `background-clip:text` with a gradient. Lineage: 2021 landing pages. Cure: weight, size or the accent colour on one word.
- **PIG-04 · Unearned dark mode** · M · Specificity · 👁 — near-black `#0a0a0a`-ish background chosen because "it looks premium". Cure: dark only if anchor/host demands it (night use, media, terminal products).
- **PIG-05 · Accent flood** · M · Pulse · 👁 — accent used on > 10% of area or on > 3 different element types. Cure: accent marks the one action or the one live fact.
- **PIG-06 · Grey soup** · M · Pulse · ⚙ — many near-identical greys (`#6b7280`, `#71717a`, `#64748b`) mixed. Lineage: mixing framework palettes. Cure: one neutral ramp.

## TYP — typography

- **TYP-01 · Default face** · M · Specificity · ⚙ — only Inter / Geist / Poppins / Montserrat / Space Grotesk / system-ui with no second face and no genome reason. Cure: choose by voice gene. A default is legal when *registered* (e.g. clinical, invisible tool UI).
- **TYP-02 · Flat scale** · S · Pulse · ⚙ — largest/smallest font-size ratio < 2.5 on a marketing page. Cure: named ratio; hero jump ≥ 2×.
- **TYP-03 · Scale chaos** · M · Craft · ⚙ — > 9 distinct font sizes. Cure: snap to scale.
- **TYP-04 · Title Case Everything** · M · Specificity · 👁 — Every Word Capitalised In UI Labels. Cure: sentence case unless voice gene says otherwise.
- **TYP-05 · Centre-everything** · M · Pulse · 👁 — all text centred, long paragraphs centred. Cure: left-align body; centre at most the hero.

## FRM — form & layout

- **FRM-01 · Dead rhythm** · S · Pulse · ⚙ — same vertical padding on ≥ 4 sections. Lineage: `py-24` copy-paste. Cure: padding follows content weight; rhythm ratio ≥ 3.
- **FRM-02 · Triplet reflex** · M · Specificity · ⚙ — 3-column grids of same-shaped cards repeated. Lineage: "Features" block of every template. Cure: let content decide count and shape; one big + list; a table; a single annotated example.
- **FRM-03 · Template spine** · S · Specificity · 👁 — Hero → logos → 3 features → steps → testimonials → pricing (3 tiers, middle "popular") → FAQ → CTA → 4-col footer. Cure: order sections by the user's questions, in their order.
- **FRM-04 · Box in box in box** · M · Craft · 👁 — card inside card inside bordered section. Cure: one container level; separate with space or rules.
- **FRM-05 · Bento by default** · M · Specificity · ⚙ — irregular tile grid used because it's trendy. Half-life: short. Cure: only if content items truly differ in importance.
- **FRM-06 · Radius chaos** · M · Craft · ⚙ — > 3 distinct radius values, or everything `rounded-2xl`+. Cure: one radius family from material gene.

## ORN — ornament

- **ORN-01 · Glass plague** · S · Specificity · ⚙ — > 1 backdrop-blur surface. Cure: solid material; blur only over truly scrolling content.
- **ORN-02 · Halo glow** · S · Specificity · ⚙ — > 1 coloured big-blur shadow. Cure: glow only to signal state.
- **ORN-03 · Orb wallpaper** · S · Specificity · ⚙ — blurred colour blobs (`blur-3xl` circles, radial gradients) behind the hero.
- **ORN-04 · Graph-paper background** · M · Specificity · ⚙ — repeating 1px line grid behind hero, unearned. (Earned if anchor is drafting — see genome example.)
- **ORN-05 · Eyebrow pill** · S · Specificity · ⚙ — small rounded-full badge above H1 ("✨ New: AI-powered…"). Cure: delete, or a dated, linked changelog line.
- **ORN-06 · Sparkle sigil** · S · Specificity · ⚙ — ✨ / Sparkles icon / "magic wand" meaning "AI". Cure: say what it does in words.
- **ORN-07 · Emoji garnish** · S · Specificity · ⚙ — emoji in headings, buttons, list bullets.
- **ORN-08 · Arrow tic** · M · Specificity · ⚙ — → or ArrowRight on > 2 buttons/links. Cure: arrows only for navigation that goes somewhere.
- **ORN-09 · Side-stripe card** · M · Specificity · ⚙ — `border-left: 4px solid <accent>` callouts everywhere.
- **ORN-10 · Fake terminal** · S · Truth · ⚙ — three traffic-light dots + invented commands. Cure: real code from the real product, or nothing.
- **ORN-11 · Decorative status dot** · M · Truth · ⚙ — pulsing green dot that reports nothing live.
- **ORN-12 · Icon salad** · M · Specificity · 👁 — an icon on every heading/feature. See `icons.md`.

## KIN — motion

- **KIN-01 · Perpetual motion** · S · Pulse · ⚙ — > 1 infinite animation (`animate-pulse/ping/bounce/spin`, `infinite`).
- **KIN-02 · Fade-up everything** · M · Specificity · ⚙ — scroll-reveal fade-up on every section. Lineage: AOS / framer-motion boilerplate. Cure: motion only where the behaviour gene says something moves.
- **KIN-03 · No reduced-motion** · S · Truth · ⚙ — animations present, no `prefers-reduced-motion` handling.
- **KIN-04 · Hover lift** · M · Specificity · ⚙ — `hover:-translate-y` + shadow grow on every card.

## TRU — truth (lethal family)

- **TRU-01 · Invented metric** · L · Truth · ⚙ — "10,000+ users", "99.9% uptime", "4.9/5", "+23.5%" not supplied by user. Cure: `{{metric:…}}` slot.
- **TRU-02 · Phantom people** · L · Truth · ⚙ — John/Jane Doe, Lorem ipsum, "Sarah Johnson, CEO at Acme".
- **TRU-03 · Dead control** · L · Truth · ⚙ — `href="#"`, `javascript:void(0)`, empty `onClick`, buttons with no action.
- **TRU-04 · Placebo feedback** · L · Truth · 👁 — success toast with no real operation behind it.
- **TRU-05 · Borrowed trust** · L · Truth · ⚙ — "Trusted by" logo wall of companies that aren't customers.
- **TRU-06 · Missing states** · S · Truth · 👁 — no empty/loading/error/overflow states for data views.
- **TRU-07 · Placeholder links** · S · Truth · ⚙ — `example.com`, `your-link-here`, `TODO` in shipped markup.

## PRF — performance & reach

- **PRF-01 · Lazy hero** · S · Craft · ⚙ — first image has `loading="lazy"`.
- **PRF-02 · Unsized media** · M · Craft · ⚙ — `<img>`/`<video>` without width/height (layout shift).
- **PRF-03 · Missing alt** · S · Truth · ⚙ — `<img>` without alt.
- **PRF-04 · Div button** · S · Truth · ⚙ — `<div onClick>` instead of `<button>`.
- **PRF-05 · Focus erased** · S · Truth · ⚙ — `outline: none` / `outline-none` with no focus-visible replacement.

## VOX — voice (details in copy.md)

- **VOX-01 · Hype lexicon** · S · Specificity · ⚙ — unlock, supercharge, seamless, elevate, revolutionize…, and ID: *revolusioner, solusi terbaik, di era digital…*
- **VOX-02 · Vague hero** · S · Specificity · 👁 — headline that doesn't name what the product is or does.
- **VOX-03 · Robot errors** · S · Truth · ⚙ — "Something went wrong", "An error occurred", "Terjadi kesalahan" with no cause or next step.
- **VOX-04 · Triple-adjective** · M · Specificity · ⚙ — "Fast, simple, and powerful."
- **VOX-05 · Generic CTA** · M · Specificity · ⚙ — "Get started", "Learn more", "Mulai sekarang" as the only CTA texts.

## GEN — genome (only with a genome)

- **GEN-01 · Unregistered colour** · M · Craft · ⚙ — colour not in genome palette (ΔE > 6).
- **GEN-02 · Unregistered face** · S · Craft · ⚙ — font family not in genome.
- **GEN-03 · Unregistered radius** · M · Craft · ⚙.
- **GEN-04 · Beige genome** · S · Specificity · ⚙ — Σ|traits| < 6.
- **GEN-05 · Missing mark** · S · Specificity · ⚙ — genome has no `mark`.
