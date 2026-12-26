# SLOPVAX

**Website templates that don't look like AI made them**, plus the Claude Code skill
and scanner that keep your own pages from looking that way.

[Website](https://slopvax.nodezio.com) · [Bahasa Indonesia](README.id.md)

<img src="site/shots/perigee.webp" width="49%" alt="perigee template" />
<img src="site/shots/roda.webp" width="49%" alt="roda template" />
<img src="site/shots/tinta.webp" width="49%" alt="tinta template" />
<img src="site/shots/janji.webp" width="49%" alt="janji template" />

## Templates

One HTML file each, no build step. Preview them live at [slopvax.nodezio.com](https://slopvax.nodezio.com).

| Template | For | What it does |
|---|---|---|
| [**Goraikō**](https://slopvax.nodezio.com/templates/goraiko/) | Travel guide | The sky brightens and the altitude climbs as you scroll. |
| [**Perigee**](https://slopvax.nodezio.com/templates/perigee/) | Space company | Set an orbit on a 3D globe and see when it passes over your city. |
| [**Sill**](https://slopvax.nodezio.com/templates/sill/) | Plant shop | Drag a plant around the room and see whether it would live there. |
| [**Runout**](https://slopvax.nodezio.com/templates/runout/) | Band and record | A vinyl that plays, spins backwards and scratches. |
| [**Roda**](https://slopvax.nodezio.com/templates/roda/) | Product builder | Build a bicycle: colours, bars and extras change the drawing and the price. |
| [**Selasar**](https://slopvax.nodezio.com/templates/selasar/) | Villa and homestay | Pick a room and dates, see the total, ask on WhatsApp. |
| [**Janji**](https://slopvax.nodezio.com/templates/janji/) | Wedding invitation | Batik doors open on the couple. Guest names, countdown, calendar and RSVP. In Indonesian. |
| [**Seduh**](https://slopvax.nodezio.com/templates/seduh/) | Coffee roaster | A brew timer that tells you when to pour and how much. |
| [**Tinta**](https://slopvax.nodezio.com/templates/tinta/) | Creative studio | Live ink that swirls around your pointer and changes with each project. |
| [**Lereng**](https://slopvax.nodezio.com/templates/lereng/) | Trail race | Drag the runner along the route and see when you'd arrive. |
| [**Kotak**](https://slopvax.nodezio.com/templates/kotak/) | Product page | A drum machine you can really play, with shareable beats. |
| [**Overlap**](https://slopvax.nodezio.com/templates/overlap/) | Meeting planner | Slide one hour across real time zones and copy the invite. |
| [**Cukur**](https://slopvax.nodezio.com/templates/cukur/) | Barbershop | Pick a cut, barber and time, then book by WhatsApp. In Indonesian. |
| [**Warung**](https://slopvax.nodezio.com/templates/warung/) | Food stall menu | Guests order from the table and send it on WhatsApp. |
| [**Lowlight**](https://slopvax.nodezio.com/templates/lowlight/) | Photo portfolio | One sideways strip of photographs. Scroll, drag or use the keys. |
| [**Margin**](https://slopvax.nodezio.com/templates/margin/) | CV | Highlight a skill, then print it on one clean page. |
| [**Tanah**](https://slopvax.nodezio.com/templates/tanah/) | Online shop | Filters, stock limits and a cart that's still there when you come back. |
| [**Meja**](https://slopvax.nodezio.com/templates/meja/) | Personal portfolio | A desk of prints to drag, flip and inspect with a magnifying glass. |
| [**Tailrace**](https://slopvax.nodezio.com/templates/tailrace/) | Developer tool | A live log console that filters while you type. |
| [**Nada Malam**](https://slopvax.nodezio.com/templates/nada/) | Festival | A timetable that saves your picks and warns about clashes. |
| [**Receh**](https://slopvax.nodezio.com/templates/receh/) | App landing page | The phone on the page splits a real bill, and coins pile up for each friend. |
| [**Sajen**](https://slopvax.nodezio.com/templates/sajen/) | Restaurant | Hover a dish to see the plate, then write a booking email. |
| [**Batu**](https://slopvax.nodezio.com/templates/batu/) | Architecture studio | Each house flips between photograph, plan and section. |
| [**Loka**](https://slopvax.nodezio.com/templates/loka/) | Dashboard | Orders, sales and stock for a small shop. Every control works. |

```bash
npx github:lexyerresta/slopvax templates            # list them
npx github:lexyerresta/slopvax new kotak my-site    # writes my-site/index.html
```

Before you publish: replace the copy, the photos and every `example.com` address. The scanner flags those addresses until you do.

> Slop isn't ugly. Slop is *interchangeable*.
> Swap the product name for a competitor's. If the page still makes sense, it's slop.

## Why another anti-slop thing?

Most anti-slop rules are ban lists: "no purple gradients, no glassmorphism".
Ban lists fail for a simple reason: a model designs by **regressing to the mean**.
Ban the most common choice and it regresses to the *next* most common one.
The "anti-AI look" (cream + serif + grain, acid green on black) is already a cliché.

SLOPVAX treats slop as an infection and works like an immune system:

1. **Genome.** Before building anything, grow a machine-readable `slopvax.genome.json`
   from the product's own world: a physical **anchor** × a contradicting **tension**,
   six polar traits with an *extremity budget*, one signature **mark**, and tokens
   derived from all of that.
2. **Heredity.** Every colour, font, radius and duration in the code must be
   inherited from the genome. Anything else is a *mutation*, and must be registered with a reason.
3. **Scanner.** A zero-dependency scanner runs 45 automated checks, measures
   entropy (palette noise, dead rhythm, flat type scale, radius chaos) and genome drift.
4. **Vitals.** Four scores, Truth · Specificity · Craft · Pulse, give a 0–100
   score and a verdict: `ALIVE` · `PULSE` · `COMA` · `SLOP` · `EMBRYO`.

| | Typical ban list | **SLOPVAX** |
|---|---|---|
| Theory | "don't use X" | regression to the mean → cure by **heredity** |
| Direction | ask the user | **anchor × tension** from the physical world |
| Direction format | prose | `slopvax.genome.json`, **enforced by a machine** |
| Detection | manual checklist | automated pathogens + entropy metrics + drift |
| Score | pass / fail | 4 vitals, 0–100, verdicts |
| Audiences | generic | 6 host profiles: layperson, graphic designer, UI/UX, frontend, backend, CLI |
| Workflows | one | FORGE · GRAFT · AUTOPSY · TRANSPLANT · VACCINE |
| Anti-slop clichés | not covered | **immune system** for second-order slop |
| Copy | English | English + Bahasa Indonesia |

## Install

**As a Claude Code skill**: `npx skills add lexyerresta/slopvax`, or copy `skills/slopvax/` to `~/.claude/skills/slopvax/`
(or `.claude/skills/slopvax/` inside a project). It triggers on any UI work.

**Scanner** (Node ≥ 18, no dependencies):

```bash
node skills/slopvax/scripts/slopvax.mjs init                  # scaffold genome files
node skills/slopvax/scripts/slopvax.mjs scan src              # human report
node skills/slopvax/scripts/slopvax.mjs scan src --gate 80    # CI: exit 1 below 80 or on any lethal
node skills/slopvax/scripts/slopvax.mjs scan src --json       # machine output
node skills/slopvax/scripts/slopvax.mjs sequence src          # extract the genome already in use
```

Ignore one line: `<!-- slopvax-ignore ORN-04 -->` (also `/* */` and `//`).

## Try it

```bash
node skills/slopvax/scripts/slopvax.mjs scan examples/slop      # → 16/100  SLOP
node skills/slopvax/scripts/slopvax.mjs scan examples/alive --genome examples/alive/slopvax.genome.json   # → 100/100 ALIVE
```

## Layout

```
skills/slopvax/
├─ SKILL.md                 theory, modes, SEED → GROW → EXPRESS → SCAN → VITALS
├─ references/
│  ├─ genome.md             growing a genome: anchor, tension, traits, mark, tokens
│  ├─ pathogens.md          the atlas: ID, class, vital, lineage, half-life, cure
│  ├─ organs.md             surfaces + 6 audience profiles
│  ├─ copy.md               copy without slop (EN + ID)
│  ├─ icons.md              slop in 24 pixels
│  └─ immune.md             second-order slop, exception protocol, staleness policy
├─ templates/               slopvax.genome.json, GENOME.md
└─ scripts/slopvax.mjs      the scanner
examples/                   slop vs alive fixtures
site/templates/             the twenty-four templates and index.json
site/                       slopvax.nodezio.com
```

## License

MIT
