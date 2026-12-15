# SLOPVAX

**A vaccine for AI slop.** A design-genome engine that makes AI-built interfaces
immune to the generic look.

[Website](https://slopvax.nodezio.com) · [Bahasa Indonesia](README.id.md)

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

**As a Claude Code skill**: copy `skills/slopvax/` to `~/.claude/skills/slopvax/`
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
node skills/slopvax/scripts/slopvax.mjs scan examples/alive --genome skills/slopvax/templates/slopvax.genome.json   # → 100/100 ALIVE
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
site/                       slopvax.nodezio.com, built with SLOPVAX's own genome
```

## License

MIT
