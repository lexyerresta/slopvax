---
name: slopvax
description: Design-genome engine against AI slop. Use for ANY work that produces something people see or read — web pages, apps, dashboards, components, icon sets, docs, UI copy, CLI output, API error messages — and for reviewing or redesigning existing UI. It grows a machine-readable design genome from the product's own world, builds inside that genome, then runs an automated scanner that measures drift, entropy and known slop pathogens and scores four vitals (Truth, Specificity, Craft, Pulse). Standalone; no other skill required.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# SLOPVAX

> **slop** + **vax**: a vaccine against slop. It doesn't treat symptoms one by one;
> it gives the design an immune system (a genome) so slop can't take hold.

## 0. The theory in four sentences

1. A language model designs by **regression to the mean**: every unanchored decision
   slides toward the most common choice in its training data.
2. That average is not ugly — it is **interchangeable**, and interchangeable work is
   invisible. We call it *slop*.
3. Banning specific clichés does not cure it; the model simply regresses to the
   *next* most common choice. Banned-list thinking produces **second-order slop**.
4. The cure is **heredity**: every visible decision must be inherited from a written
   genome that comes from the product's own world — and a machine must check that it was.

So Slopvax is not a list of don'ts. It is a lifecycle with a genome at the centre.

```
            ┌──────────── slopvax.genome.json ────────────┐
            │  (the DNA: anchor, tension, traits, tokens) │
            └───────▲───────────────┬────────────────────┘
                    │ written by    │ enforced on
   SEED ──► GROW ───┘        EXPRESS ──► SCAN ──► VITALS ──► VERDICT
  (read)  (genome)          (build)   (machine) (4 scores)  (report)
```

## Ready-made templates

If the user wants to start from a finished page, or names a template (goraiko, kotak, lowlight,
tailrace, sajen, nada, loka, batu, perigee, tinta, roda, tanah, janji, meja, receh, cukur,
sill, runout, selasar, seduh, lereng, overlap, warung, margin), run `node <skill>/scripts/slopvax.mjs templates` to list them and
`… new <template> <dir>` to write one. Then adapt it in GRAFT mode: replace the invented brand, copy,
photos, prices and `example.com` addresses with the user's real ones, ask for any fact you don't have,
and change the palette and type if the user's business calls for it.

## 1. Modes — pick one before doing anything

| Mode | When | Stages |
|---|---|---|
| **FORGE** | building something new | SEED → GROW → EXPRESS → SCAN → VITALS |
| **GRAFT** | adding to an existing product | SEED (extract genome from existing code) → EXPRESS → SCAN → VITALS |
| **AUTOPSY** | reviewing / critiquing a UI | SEED → SCAN → VITALS → prescription (no rebuild) |
| **TRANSPLANT** | redesigning while keeping identity | SEED → *sequence* the old genome → mutate ≤ 3 genes → EXPRESS → SCAN → VITALS |
| **VACCINE** | setting a project up to stay clean | write genome + add scanner to CI/pre-commit (see §7) |

If the user didn't say, infer: new files → FORGE; existing UI + "fix/review" → AUTOPSY;
"redesign/refresh" → TRANSPLANT.

## 2. SEED — read the soil

Look for an existing genome first: `slopvax.genome.json`, then `DESIGN.md`/`design.md`,
then tokens in code (`:root` vars, `tailwind.config.*`, theme files). If tokens exist
but no genome, **sequence** them: run `node <skill>/scripts/slopvax.mjs sequence <dir>`
which prints the colours, fonts, radii and spacing actually in use, then write them
into a genome — this is how GRAFT and TRANSPLANT avoid inventing a second design system.

Determine the **organ** (surface) and **host** (who it serves). Load
`references/organs.md` — each host profile re-weights the vitals. A backend dev reading
an API error does not need delight; they need Truth. A graphic designer browsing icons
punishes Craft errors no one else sees.

Ask the user at most ONE question, and only if its answer would change the anchor.
Never ask "what style do you like?" — style is your job.

## 3. GROW — breed the genome

Full method in `references/genome.md`. Short version:

1. **Anchor** — one physical, pre-digital source the product belongs to
   (never "a modern website", never another website or app).
2. **Tension** — a second source that *contradicts* the anchor. Anchor alone gives
   costume design (a bakery that looks like a bakery). Anchor × Tension gives identity
   (a bakery that looks like a *lab notebook* — precise about something warm).
3. **Harvest** from the pair: palette sampled from real materials, a structural device
   (ruling, perforation, folds, registration marks…), a behaviour (how it moves, clicks,
   responds), a voice (how it speaks).
4. **Traits** — six polar traits scored −2…+2 (Quiet↔Loud, Clinical↔Handmade,
   Sparse↔Dense, Still↔Kinetic, Soft↔Stark, Grave↔Playful).
   **Extremity budget:** Σ|trait| ≥ 6. A genome near zero is the mean — it *is* slop.
5. **Mark** — exactly one signature mechanic no competitor could reuse without looking
   like a copy. One. A second mark halves both.
6. **Tokens** — palette (≤ 6 hues), ≤ 2 type families + named scale ratio, a spacing
   scale with **rhythm ratio** (between-group gap ÷ within-group gap ≥ 3), one radius
   family, ≤ 2 elevations, motion durations/easings derived from the behaviour.

Write `slopvax.genome.json` (schema: `templates/slopvax.genome.json`) plus a 10-line
`GENOME.md` rationale (`templates/GENOME.md`). No genome → output is labelled **EMBRYO**
and may not be called finished.

## 4. EXPRESS — build inside the genome

Every value in code must trace to a genome token. A raw hex, font, radius or duration
that isn't in the genome is a **mutation**; the scanner reports it as drift.
Intentional mutations go in `genome.mutations[]` with a reason.

While building, obey the **organism laws** (violations are lethal, class L):

- **Law of Truth** — no invented numbers, users, logos, testimonials, uptime, ratings.
  Unknown facts become visible slots: `{{metric:monthly downloads}}`.
- **Law of Function** — every control does a real thing or is visibly disabled with a
  reason. No `href="#"`, no toast that claims a save that didn't happen.
- **Law of States** — every data view ships its empty, loading, error, partial and
  overflow states (0 items, 1 item, 10,000 items, a 60-character name).
- **Law of Reach** — keyboard reachable, visible focus, text contrast ≥ 4.5:1
  (3:1 for ≥ 24px), touch targets ≥ 44px, respects `prefers-reduced-motion`.

And the **dosage table** (pathogen classes in `references/pathogens.md`):

| Agent | Max per viewport | Notes |
|---|---|---|
| Gradient | 1 | hue span ≤ 60° unless genome says otherwise; never on text |
| Blur / glass | 1 surface | only over content that actually scrolls beneath it |
| Coloured glow | 1 | must indicate state (focus, live, selected) |
| Perpetual motion | 1 | must encode a live fact (recording, syncing, loading) |
| Decorative icon | 0 | an icon earns its place by replacing or disambiguating a word |
| Pill above headline | 0 | unless it is dated, linked news |
| Identical sibling cards | 3 | and their content must differ in shape |
| Emoji | 0 | unless genome voice trait ≥ +1 Playful and it's the brand voice |

**Replacement law:** when you remove a pathogen, the hole must be filled from the
genome, never from your memory of "what designers do instead". If the genome offers
nothing, leave whitespace and better type. Emptiness is not slop; filler is.

Copy rules: `references/copy.md` (EN + ID). Icon rules: `references/icons.md`.

## 5. SCAN — let the machine be suspicious

```bash
node <skill>/scripts/slopvax.mjs scan <paths…>              # report
node <skill>/scripts/slopvax.mjs scan src --genome slopvax.genome.json
node <skill>/scripts/slopvax.mjs scan src --json            # for tools/CI
node <skill>/scripts/slopvax.mjs scan src --gate 80         # exit 1 below 80 or on any lethal
node <skill>/scripts/slopvax.mjs sequence src               # extract the genome in use
node <skill>/scripts/slopvax.mjs init                       # scaffold genome files
```

The scanner does three kinds of work, which is why it catches more than a pattern list:

1. **Pathogen detection** — 45 automated checks for known slop signatures in HTML/CSS/JSX/TSX/Vue/Svelte
   (hue-aware gradient detection, gradient text, glass/glow counts, perpetual motion,
   dead links, fake data, invented stats, slop copy EN/ID, fake terminals, unsized and
   lazy hero media, emoji headings, eyebrow pills…).
2. **Entropy metrics** — measures *averageness* numerically: palette spread, radius
   chaos, section-rhythm uniformity, type-scale coherence. Uniform padding on every
   section scores as low entropy (dead rhythm); 14 unrelated colours score as noise.
   Life lives between those two.
3. **Genome drift** — with a genome, every colour/font/radius not in it is reported as
   an unregistered mutation.

Fix every lethal. Fix every severe unless `genome.mutations[]` holds a reason. Re-scan.

## 6. VITALS & VERDICT

The scanner scores four vitals, 0–25 each:

| Vital | Question | Fed by |
|---|---|---|
| **Truth** | Is everything shown real and working? | lethal laws, fake data, dead controls, invented stats |
| **Specificity** | Could this belong to anyone else? | pathogens with high lineage counts, slop copy, default fonts, AI iconography |
| **Craft** | Is it one coherent system? | drift, palette/radius entropy, unsized media, type scale |
| **Pulse** | Does it have rhythm and hierarchy? | rhythm uniformity, motion abuse, dosage overflow |

The scanner can't see; after it, run the four **senses** yourself and adjust Specificity
and Pulse by at most ±5 each, stating why:

- **Swap** — rename it to a competitor. Still works? → Specificity −5.
- **Squint** — blur your eyes. No single dominant element? → Pulse −5.
- **Stranger** — 5 seconds, headline + primary button only: is it clear what this is
  and what to do? No → Truth −3.
- **Thumbnail** — at 200px wide, is the mark still recognisable? No → Specificity −3.

**Verdict:** `ALIVE` ≥ 85 and no lethal · `PULSE` 70–84 · `COMA` 50–69 ·
`SLOP` < 50 or any lethal · `EMBRYO` no genome.

End every task with the report — a score is only ever quoted from a real scanner run:

```
╭─ SLOPVAX ─────────────────────────────────────────────╮
│ Mode       FORGE            Organ  landing · host layperson
│ Genome     anchor × tension = <…> × <…>
│ Mark       <the one signature mechanic>
│ Traits     Q+2 C-1 S0 K+1 St+2 G-1   Σ=7 ✔
│ Vitals     Truth 25 · Spec 21 · Craft 22 · Pulse 19
│ Score      87 / 100  → ALIVE
│ Senses     swap ✔ squint ✔ stranger ✔ thumbnail ✘ (−3, mark too thin)
│ Mutations  <id: reason> | none
│ Slots      {{metric:…}} the user must fill | none
╰─────────────────────────────────────────────────────╯
```

## 7. VACCINE — keep it alive after you leave

Add to the project:
- `slopvax.genome.json` + `GENOME.md` at the root.
- A script: `"slopvax": "node path/to/slopvax.mjs scan src --genome slopvax.genome.json --gate 80"`.
- Optional pre-commit / CI step running it. The gate fails on any lethal.

## 8. The immune system (read before you feel clever)

`references/immune.md` lists **second-order slop** — the looks that models now reach
for when told "avoid generic AI design" (cream + serif + grain, acid green on black,
brutalist mono everything, bento-but-tilted). They are judged exactly like first-order
slop: allowed only when inherited from the genome. The question is never
"is this on the banned list?" It is **"which gene did this come from?"**
