# Organs & hosts

**Organ** = the kind of surface. **Host** = who it serves. Together they decide which
vitals matter most. The scanner scores vitals equally (25 each); the host profile
tells you how to *read* the result and which failures to fix first.

## Host profiles

Weights show priority (×). A vital at ×2 is fixed first and a failure there sinks the verdict one level.

| Host | Truth | Specificity | Craft | Pulse | What slop looks like to them |
|---|---|---|---|---|---|
| **Layperson** | ×2 | ×1 | ×1 | ×2 | jargon, unclear what it is, five CTAs, fear of clicking |
| **Graphic designer** | ×1 | ×2 | ×2 | ×1 | misaligned optics, sloppy kerning, generic look, unlicensed assets |
| **UI/UX designer** | ×2 | ×1 | ×2 | ×1 | missing states, fake flows, no hierarchy, broken focus order |
| **Frontend dev** | ×1 | ×1 | ×2 | ×1 | non-copyable code, wrong framework snippets, bloated bundle, layout shift |
| **Backend dev** | ×2 | ×1 | ×1 | ×0.5 | vague errors, inconsistent JSON, undocumented status codes, marketing in docs |
| **Programmer (general/CLI)** | ×2 | ×1 | ×2 | ×0.5 | spinners hiding real progress, emoji in logs, no exit codes, colour-only meaning |

## Organ playbooks

### Landing / marketing
- Headline must contain a noun the reader already knows ("icon library", "payroll").
- The first viewport answers: what is it, for whom, what do I do next. One primary CTA.
- Proof is real or absent. A real screenshot of the product beats any illustration.
- Section order follows the reader's questions: *What? → Does it fit me? → Show me →
  What does it cost? → How do I start?*

### App / dashboard
- Start from the most frequent task, not from a "Dashboard" overview with 4 stat cards.
- Every number has a unit, a period and a comparison basis — or it's decoration.
- Every chart answers a written question; put the question as its title.
- Tables: right-align numbers, tabular figures, sticky header, real column names.
- Ship all states (Law of States). Design the 0-item screen first.

### Devtool / docs / API reference
- Code first: the copyable snippet within the first scroll; correct language tag;
  copy button that actually copies and confirms.
- Real, runnable examples with real endpoints/package names. Never `foo/bar` in a hero.
- Versioned: say which version the doc applies to.
- Search must find exact identifiers (case-sensitive option, kebab/camel aware).

### Asset library (icons, illustrations, fonts)
- The asset is the hero; the chrome disappears. UI accents must never compete with assets.
- Preview at real sizes (16/20/24/32/48), on light and dark, at the stroke it ships with.
- Each asset: name, aliases/tags, licence, version added, sizes, formats, copy as
  SVG / JSX / Vue / Svelte / Flutter / Figma — one click, with confirmation.
- Search tolerates synonyms and other languages ("hapus" → trash, "rumah" → home).
- See `icons.md` for the assets themselves.

### CLI / logs / API output
- Every error = what happened + why + what to do next + (if relevant) a doc link.
- Machine output (`--json`) stable and documented; human output readable without colour.
- Exit codes meaningful. Progress shows real units (files, bytes), not just a spinner.
- No emoji in logs unless `--fun` was asked for.

JSON error shape (adapt names to the codebase, keep the shape stable):
```json
{ "error": { "code": "ICON_NOT_FOUND", "message": "No icon named 'arow-left'.",
  "hint": "Did you mean 'arrow-left'?", "docs": "https://…/errors#ICON_NOT_FOUND" } }
```

### Content / editorial
- Measure 60–75 characters per line. Real typographic hierarchy, no card grid of posts
  with identical stock thumbnails.
