# Genome — how to breed a design direction

A genome is the smallest set of decisions from which every other decision can be
*derived*. If you can't derive a value from it, either the genome is incomplete
(extend it, with a reason) or the value is slop.

## 1. Anchor

One physical, pre-digital source the product genuinely belongs to.

Good anchors are **specific objects**, not moods:

| Product | Weak (mood) | Strong (object) |
|---|---|---|
| Icon library | "clean, modern" | a type foundry's specimen sheet; a drafting stencil |
| Payroll app | "trustworthy" | a carbon-copy pay slip; a bank passbook |
| Music school | "creative" | a metronome; pencilled sheet music with teacher's marks |
| Coffee roaster | "cozy" | a roast log clipboard; burlap sack stencils |
| Dev observability | "techy" | an oscilloscope; a seismograph drum |
| Kids' reading app | "fun" | a library card with due-date stamps |

Rules: must be touchable; must exist (or have existed) before screens; must not be
"a dashboard", "a terminal" (unless the product *is* one), "space", or "the future".

## 2. Tension

Pick a second source that **pulls against** the anchor on at least one trait.
The product's identity is the argument between them.

Ways to find tension:
- **Opposite temperature:** warm subject × clinical source (bakery × lab notebook).
- **Opposite scale:** tiny subject × monumental source (icons × museum wall labels).
- **Opposite era:** new tech × old craft (AI search × card catalogue drawer).
- **Opposite audience:** serious subject × children's object (tax app × sticker chart).

Write it as `ANCHOR × TENSION → what each contributes`.
Example: *Drafting stencil × Museum wall label → stencil gives the cut-out shapes and
measured grid; museum label gives the quiet, captioned, collectible presentation.*

## 3. Harvest

From the pair, harvest exactly:

| Gene | Harvest question | Example (stencil × museum) |
|---|---|---|
| **Pigment** | What colours do the real materials have? Sample them; never pick from a framework palette. | stencil-plate green `#3F6B57`, gallery wall `#EEEBE4`, label ink `#1C1B19`, registration red `#D2452B` |
| **Structure** | What physical device organises the object? | ruler ticks, cut-out windows, caption plates |
| **Behaviour** | How does the object respond to touch? | stencil *slides* and *clicks* into a slot; labels don't move |
| **Voice** | How does text on the object speak? | museum caption: name, date, medium, one dry sentence |
| **Material** | Surface quality? | matte, no gloss, no glass — so: no blur, no glow |

Every later token must point back to one of these five genes.

## 4. Traits

Six polar traits, each −2…+2. Write them as integers.

| Trait | −2 | +2 |
|---|---|---|
| `volume` | Quiet: few words, small type, whisper | Loud: huge type, big claims, poster |
| `hand` | Clinical: exact, geometric, cold | Handmade: irregular, textured, warm |
| `density` | Sparse: one idea per screen | Dense: tables, numbers, many items |
| `kinesis` | Still: motion only as feedback | Kinetic: motion is identity |
| `edge` | Soft: tonal, low contrast, round | Stark: high contrast, hard edges |
| `mood` | Grave: serious, formal | Playful: jokes, surprises |

**Extremity budget:** Σ|traits| ≥ 6. At least one trait must be ±2.
**Coherence check:** traits must be defensible from anchor × tension. "kinesis +2"
for a museum label needs the stencil's sliding behaviour to justify it.

## 5. Mark (signature mechanic)

The one thing a screenshot is remembered by. It must be a **mechanic** (something
that behaves), not a decoration. Test: describe it in one sentence without adjectives.

- Icon library: *"Every icon sits on a ruler; drag the ruler to resize all icons live."*
- Payroll: *"Paying someone tears a perforated slip off the bottom of the screen."*
- Observability: *"The error rate draws itself like a seismograph needle, live."*

Exactly one. Everything else stays quiet so the mark can be loud.

## 6. Tokens (derive, never invent)

```
palette    : ink, paper, 1–2 support, 1 accent. ≤ 6 hues. Accent ≤ 10% area.
             Contrast: ink/paper ≥ 7:1, support text ≥ 4.5:1.
type       : ≤ 2 families. Pick by voice gene, not by popularity.
             Named scale ratio (1.125, 1.2, 1.25, 1.333, 1.5, 1.618).
             Largest/smallest ≥ 4 on marketing organs, ≥ 2.5 on app organs.
space      : base unit (4 or 8). rhythm ratio = between-groups ÷ within-group ≥ 3.
             Section padding must vary with content weight — never one value for all.
radius     : one family derived from material (paper/metal = 0–4, plastic = 8–16,
             toy/soft = 20+). At most 2 values in use.
elevation  : light direction stated. ≤ 2 levels. Or none (flat material).
motion     : durations from behaviour (click = 80–120ms, slide = 200–320ms,
             settle = 400–600ms). One easing family. Reduced-motion fallback mandatory.
```

## 7. Sequencing an existing product (GRAFT / TRANSPLANT)

1. `node scripts/slopvax.mjs sequence <src>` — lists colours, fonts, radii, durations in use, by frequency.
2. Cluster near-duplicate colours (ΔE < 5 → same gene).
3. Write the most-used, coherent set into the genome. Mark the rest as **parasites**.
4. TRANSPLANT may mutate at most 3 genes. Changing everything is not a redesign;
   it's a new product wearing the old name.

## 8. Worked example — the icon site

```
anchor   : drafting stencil plate (punched shapes, measured grid, green plastic)
tension  : museum wall label (quiet, catalogued, every object has provenance)
pigment  : stencil green, gallery wall off-white, label ink, registration red (accent)
structure: 24-unit measured grid shown faintly behind every icon; caption plates
behaviour: icons "slot" into place (short overshoot, 100ms click); no floating
voice    : catalogue captions — "Arrow, north-east. 24 × 24. Stroke 1.5. Since v1.2."
traits   : volume −1, hand −2, density +1, kinesis 0, edge +2, mood 0   Σ = 6 ✔
mark     : the ruler — drag it and every icon on the page re-renders at that size,
           with the grid and stroke weight visibly recalculating.
```
