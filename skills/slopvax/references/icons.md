# Icons — slop in 24 pixels

Applies when drawing icons, choosing icons for a UI, or building an icon library.

## Using icons in a UI

- **Earn it:** an icon must replace or disambiguate a word. Feature lists with an icon
  per heading (ORN-12) are decoration. Remove them or make them carry information.
- **One family per product.** Mixing outline and filled, or two libraries, breaks Craft.
- **No AI sigils** (ORN-06): sparkles, magic wand, brain, robot head, lightning-bolt-for-"fast".
- Icon-only buttons need an accessible label and a tooltip.
- Size icons to the text they sit next to: icon ≈ cap-height × 1.4–1.6; stroke ≈ text stem weight.

## Drawing an icon set (craft rules)

| Property | Rule |
|---|---|
| Grid | Fixed canvas (e.g. 24) with live area (e.g. 20) and 2px padding. Declare it. |
| Keylines | Circle, square, portrait, landscape keyshapes so a circle and a square *look* equally big (circle larger in px). |
| Stroke | One stroke weight per size; scales do not just multiply — 16px set gets a heavier relative stroke. |
| Caps/joins | One cap style and one join style across the set. |
| Corners | One corner radius family (e.g. 0, 1, 2). |
| Pixel fit | Horizontal/vertical strokes centred on pixel grid at 1× (crisp at 16/24). |
| Optical centre | Triangles (play), arrows: shift toward the visual weight, not the bbox centre. |
| Metaphor | One metaphor per concept, consistent across the set (trash = bin, not sometimes X). |
| Naming | `noun-modifier-direction` (`arrow-up-right`), synonyms in tags, no `icon1`. |
| SVG hygiene | `viewBox` set, no fixed width/height in source, `currentColor`, no transforms, no hidden layers, merged paths, ≤ 2 decimals. |

## Icon slop tells

- Same 2px rounded stroke look as every popular open-source set, with no personal
  geometry → indistinguishable. Give the set a **genome trait**: a cut corner, a
  stencil bridge, a consistent 15° terminal, a notch.
- Inconsistent visual size across the set (circles look smaller than squares).
- Generated SVGs with hundreds of nodes, overlapping strokes, open paths that render
  differently in fill vs stroke.
- Metaphors that need a label anyway.

## Library product checklist

Preview sizes 16–48 · light/dark · stroke slider (if variable) · copy SVG/JSX/Vue/
Svelte/Flutter/raw path · download PNG at @1x–@4x · licence per icon · version added ·
search with synonyms and Bahasa Indonesia aliases · keyboard: `/` focus search,
arrows to move, `Enter` copy, `F` favourite · deep link per icon.
