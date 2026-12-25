#!/usr/bin/env node
// SLOPVAX scanner — pathogen detection + entropy metrics + genome drift + vitals.
// Zero dependencies. Node >= 18.
//   node slopvax.mjs scan <paths…> [--genome file] [--json] [--gate N]
//   node slopvax.mjs sequence <paths…>
//   node slopvax.mjs init
//   node slopvax.mjs templates            list the ready-made pages
//   node slopvax.mjs new <template> [dir] start from one
// Inline ignore:  <!-- slopvax-ignore ORN-01 -->  /* slopvax-ignore ORN-01 */  // slopvax-ignore ORN-01   (same line)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '1.1.0';
const EXT = new Set(['.html', '.htm', '.css', '.scss', '.sass', '.less', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.mdx']);
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.mdx']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', 'out', 'coverage', '.svelte-kit', 'vendor']);
const CLASS_PENALTY = { L: 15, S: 6, M: 2 };
const VITALS = ['Truth', 'Specificity', 'Craft', 'Pulse'];

// ───────────────────────── colour maths ─────────────────────────
const TW_HUE = { red: 0, orange: 25, amber: 38, yellow: 50, lime: 84, green: 142, emerald: 160, teal: 173, cyan: 189, sky: 199, blue: 217, indigo: 239, violet: 258, purple: 271, fuchsia: 292, pink: 330, rose: 350 };
const TW_GREYS = ['slate', 'gray', 'zinc', 'neutral', 'stone'];
const TW_COLOR_RE = new RegExp(`\\b(?:bg|text|from|via|to|border|ring|shadow|fill|stroke|outline|decoration|divide|accent|caret)-(${[...TW_GREYS, ...Object.keys(TW_HUE)].join('|')})-(\\d{2,3})\\b`, 'g');

function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map(c => c + c).join('');
  h = h.slice(0, 6);
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
}
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
function rgbToLab([r, g, b]) {
  const lin = c => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  [x, y, z] = [f(x), f(y), f(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const deltaE = (a, b) => { const [p, q] = [rgbToLab(a), rgbToLab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();

function parseColors(text) {
  const out = [];
  const hexRe = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
  let m;
  while ((m = hexRe.exec(text))) {
    const before = text.slice(Math.max(0, m.index - 8), m.index);
    if (/href=["']?$|to=["']?$|url\(\s*$/.test(before)) continue;
    if (/^[0-9]+$/.test(m[1]) && m[1].length === 3) continue; // "#123" issue refs
    out.push({ rgb: hexToRgb(m[1]), index: m.index, raw: m[0] });
  }
  const rgbRe = /rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/g;
  while ((m = rgbRe.exec(text))) out.push({ rgb: [+m[1], +m[2], +m[3]], index: m.index, raw: m[0] + ')' });
  const hslRe = /hsla?\(\s*(\d{1,3}(?:\.\d+)?)(?:deg)?[\s,]+(\d{1,3}(?:\.\d+)?)%[\s,]+(\d{1,3}(?:\.\d+)?)%/g;
  while ((m = hslRe.exec(text))) out.push({ rgb: hslToRgb(+m[1], +m[2], +m[3]), index: m.index, raw: m[0] + ')' });
  return out;
}
const isVioletBand = rgb => { const [h, s, l] = rgbToHsl(rgb); return s > 25 && l > 15 && l < 85 && h >= 230 && h <= 295; };
const isChromatic = rgb => { const [, s, l] = rgbToHsl(rgb); return s > 20 && l > 10 && l < 92; };

// ───────────────────────── helpers ─────────────────────────
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
function all(re, text) { const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); const res = []; let m; while ((m = r.exec(text))) { res.push(m); if (m[0] === '') r.lastIndex++; } return res; }
const snippet = (s, n = 70) => s.replace(/\s+/g, ' ').trim().slice(0, n);
function visibleText(text, ext) {
  if (!MARKUP.has(ext)) return '';
  // blank out style/script blocks but keep offsets
  return text.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, s => ' '.repeat(s.length));
}
const TW_SIZE = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128 };
const TW_RADIUS = { none: 0, sm: 2, '': 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, full: 9999 };
const DEFAULT_FACES = ['inter', 'geist', 'poppins', 'montserrat', 'space grotesk', 'roboto', 'open sans', 'system-ui', '-apple-system', 'plus jakarta sans', 'dm sans', 'manrope'];
const GENERIC_FACES = ['sans-serif', 'serif', 'monospace', 'ui-sans-serif', 'ui-monospace', 'ui-serif', 'blinkmacsystemfont', 'segoe ui', 'helvetica', 'arial', 'apple color emoji', 'segoe ui emoji', 'cursive', 'inherit', 'var'];

const HYPE_EN = ['unlock', 'unleash', 'supercharge', 'elevate', 'empower', 'revolutioni[sz]e', 'game[- ]changer', 'next[- ]level', 'cutting[- ]edge', 'state[- ]of[- ]the[- ]art', 'seamless(?:ly)?', 'effortless(?:ly)?', 'leverage', 'synergy', 'harness the power', "in today's fast[- ]paced", 'look no further', "we've got you covered", 'built for the future', 'reimagine[ds]?', 'all[- ]in[- ]one platform', 'best[- ]in[- ]class', 'world[- ]class', 'delve', 'tapestry', 'embark'];
const HYPE_ID = ['revolusioner', 'solusi terbaik', 'solusi terpercaya', 'satu platform untuk semua', 'tingkatkan produktivitas', 'di era digital', 'era modern ini', 'tanpa ribet', 'mudah dan cepat', 'cepat dan mudah', 'inovatif', 'terdepan', 'kelas dunia', 'wujudkan impian', 'ke level berikutnya', 'nikmati kemudahan', 'kami hadir untuk', 'jangan lewatkan', 'dirancang khusus untuk anda', 'maksimalkan potensi'];
const HYPE_RE = new RegExp(`\\b(?:${[...HYPE_EN, ...HYPE_ID].join('|')})\\b`, 'gi');
const ADJ = '(?:fast|simple|powerful|easy|secure|modern|beautiful|intuitive|flexible|scalable|reliable|lightweight|cepat|mudah|aman|murah|praktis|modern|lengkap|ringan|andal|fleksibel)';
const EMOJI_RE = /\p{Extended_Pictographic}/u;

// ───────────────────────── pathogen detectors ─────────────────────────
// Each: id, cls, vital, name, cure, file(ctx) → [{index, detail}]  or project(ctxs) → [{file, index, detail}]
const P = [];
const def = (id, cls, vital, name, cure, fn, scope = 'file') => P.push({ id, cls, vital, name, cure, fn, scope });

def('PIG-01', 'S', 'Specificity', 'Violet drift gradient', 'Sample the accent from the genome pigment gene; hue span ≤ 60°.', c => {
  const out = [];
  for (const m of all(/(?:linear|radial|conic)-gradient\(([^;{}]*?)\)\s*[;"'}\n]/g, c.text)) {
    const cols = parseColors(m[1]).map(x => x.rgb).filter(isChromatic);
    if (cols.length >= 2 && cols.some(isVioletBand)) out.push({ index: m.index, detail: snippet(m[0]) });
  }
  for (const m of all(/class(?:Name)?=["'{`]([^"'`]*\b(?:bg-gradient-to|bg-linear-to|bg-radial)[^"'`]*)/g, c.text)) {
    const fams = all(/\b(?:from|via|to)-([a-z]+)-\d{2,3}/g, m[1]).map(x => x[1]);
    const v = fams.filter(f => ['indigo', 'violet', 'purple', 'fuchsia'].includes(f));
    const bp = fams.includes('blue') && (fams.includes('pink') || fams.includes('purple'));
    if (v.length || bp) out.push({ index: m.index, detail: fams.join(' → ') });
  }
  return out;
});
def('PIG-03', 'S', 'Specificity', 'Gradient text', 'Use weight, size, or the accent on one word.', c =>
  all(/(?:-webkit-)?background-clip:\s*text|\bbg-clip-text\b/g, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('PIG-06', 'M', 'Craft', 'Grey soup (mixed neutral families)', 'Use one neutral ramp.', c => {
  const fams = new Set(all(TW_COLOR_RE, c.text).map(m => m[1]).filter(f => TW_GREYS.includes(f)));
  return fams.size >= 2 ? [{ index: 0, detail: [...fams].join(', ') }] : [];
});
def('FRM-02', 'M', 'Specificity', 'Triplet reflex (repeated 3-column grids)', 'Let content decide count and shape: one big + list, a table, an annotated example.', c => {
  const ms = all(/\b(?:md:|lg:|sm:)?grid-cols-3\b|repeat\(\s*3\s*,/g, c.text);
  return ms.length >= 2 ? ms.map(m => ({ index: m.index, detail: m[0] })) : [];
});
def('FRM-05', 'M', 'Specificity', 'Bento by default', 'Only use mixed tiles when items truly differ in importance.', c => {
  const ms = all(/\b(?:col-span-2|row-span-2)\b/g, c.text);
  return ms.length >= 2 && /\brow-span-2\b/.test(c.text) ? [{ index: ms[0].index, detail: `${ms.length} spanning tiles` }] : [];
});
def('ORN-01', 'S', 'Specificity', 'Glass plague', 'Solid material; blur at most 1 surface, only over scrolling content.', c => {
  const ms = all(/backdrop-filter\s*:\s*blur|\bbackdrop-blur(?:-\w+)?\b/g, c.text);
  return ms.length > 1 ? ms.slice(1).map(m => ({ index: m.index, detail: m[0] })) : [];
});
def('ORN-02', 'S', 'Specificity', 'Halo glow', 'Glow only to signal state (focus, live, selected).', c => {
  const ms = [];
  for (const m of all(/box-shadow\s*:[^;]*?(\d+)px[^;]*?(rgba?\([^)]*\)|#[0-9a-f]{3,8})/gi, c.text)) {
    const col = parseColors(m[2])[0];
    if (col && isChromatic(col.rgb) && +m[1] >= 16) ms.push({ index: m.index, detail: snippet(m[0]) });
  }
  for (const m of all(/\bshadow-(?:\w+-)?(?:indigo|violet|purple|fuchsia|pink|blue|cyan|emerald|sky)-\d{3}(?:\/\d+)?\b|\bshadow-\[0_0_\d+px/g, c.text)) ms.push({ index: m.index, detail: m[0] });
  return ms.length > 1 ? ms.slice(1) : [];
});
def('ORN-03', 'S', 'Specificity', 'Orb wallpaper (blurred colour blobs)', 'Remove; express depth with the structure gene.', c =>
  all(/\bblur-(?:2xl|3xl|\[\d{2,3}px\])\b|filter:\s*blur\(\s*(?:[4-9]\d|\d{3})px/g, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('ORN-04', 'M', 'Specificity', 'Graph-paper background', 'Only if the structure gene is a grid.', c =>
  all(/\bbg-grid[\w-]*|linear-gradient\(\s*(?:to right|90deg)[^)]*1px[^)]*\)/g, c.text).map(m => ({ index: m.index, detail: snippet(m[0]) })));
def('ORN-05', 'S', 'Specificity', 'Eyebrow pill above headline', 'Delete, or make it a dated, linked changelog line.', c => {
  const out = [];
  for (const h of all(/<h1\b/gi, c.text)) {
    const before = c.text.slice(Math.max(0, h.index - 700), h.index);
    const pill = /class(?:Name)?=["'][^"']*rounded-full[^"']*(?:px-[2-4]|text-(?:xs|sm))[^"']*["'][^>]*>([^<]{1,60})</.exec(before)
      || /class(?:Name)?=["'][^"']*(?:badge|pill|eyebrow|chip)[^"']*["'][^>]*>([^<]{1,60})</i.exec(before);
    if (pill) out.push({ index: h.index, detail: snippet(pill[1], 50) });
  }
  return out;
});
def('ORN-06', 'S', 'Specificity', 'Sparkle sigil for "AI"', 'Say in words what it does.', c =>
  all(/✨|<Sparkles\b|\bSparklesIcon\b|lucide-sparkles|\bWand2?\b|\bMagicWand\b|🪄/g, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('ORN-07', 'S', 'Specificity', 'Emoji garnish', 'Remove emoji from headings, buttons and bullets.', c => {
  if (!c.markup) return [];
  return all(/<(h[1-6]|button|li|a)\b[^>]*>([\s\S]*?)<\/\1>/gi, c.vis)
    .filter(m => EMOJI_RE.test(m[2].replace(/<[^>]+>/g, '')) && !/✨/.test(m[2]))
    .map(m => ({ index: m.index, detail: `<${m[1]}> ${snippet(m[2].replace(/<[^>]+>/g, ''), 40)}` }));
});
def('ORN-08', 'M', 'Specificity', 'Arrow tic', 'Arrows only on links that navigate somewhere.', c => {
  const ms = all(/→|&rarr;|<ArrowRight\b|ArrowRightIcon|lucide-arrow-right/g, c.text);
  return ms.length > 2 ? ms.slice(2).map(m => ({ index: m.index, detail: m[0] })) : [];
});
def('ORN-09', 'M', 'Specificity', 'Side-stripe cards', 'Separate with space, a rule, or the structure gene.', c => {
  const ms = all(/\bborder-l-[4-8]\b|border-left\s*:\s*[3-8]px\s+solid/g, c.text);
  return ms.length >= 2 ? ms.map(m => ({ index: m.index, detail: m[0] })) : [];
});
def('ORN-10', 'S', 'Truth', 'Fake terminal window', 'Real code from the real product, or nothing.', c => {
  const tl = all(/#ff5f5[67]|#febc2e|#ffbd2e|#2[78]c[89]3?[0-9a-f]?f?|#28ca42/gi, c.text);
  const tw = /bg-red-[45]00[\s\S]{0,300}bg-yellow-[45]00[\s\S]{0,300}bg-green-[45]00/.exec(c.text);
  if (tl.length >= 2) return [{ index: tl[0].index, detail: 'traffic-light dots' }];
  if (tw && /rounded-full/.test(tw[0])) return [{ index: tw.index, detail: 'traffic-light dots (tailwind)' }];
  return [];
});
def('ORN-11', 'M', 'Truth', 'Decorative status dot', 'A pulsing dot must report a live fact.', c =>
  all(/\banimate-(?:ping|pulse)\b[^"'`]*\b(?:bg-(?:green|emerald|lime)-\d{3})|bg-(?:green|emerald|lime)-\d{3}[^"'`]*\banimate-(?:ping|pulse)\b/g, c.text).map(m => ({ index: m.index, detail: snippet(m[0], 40) })));
def('KIN-01', 'S', 'Pulse', 'Perpetual motion', 'Max 1 infinite animation, and it must encode a live fact.', c => {
  const ms = all(/\banimate-(?:pulse|ping|bounce|spin)\b|animation(?:-iteration-count)?\s*:[^;]*\binfinite\b|repeat:\s*Infinity/g, c.text);
  return ms.length > 1 ? ms.slice(1).map(m => ({ index: m.index, detail: snippet(m[0], 40) })) : [];
});
def('KIN-02', 'M', 'Specificity', 'Fade-up everything', 'Motion only where the behaviour gene says something moves.', c => {
  const ms = all(/data-aos=|\bfade-?up\b|whileInView|initial=\{\{\s*opacity:\s*0,\s*y:/g, c.text);
  return ms.length >= 3 ? [{ index: ms[0].index, detail: `${ms.length} reveal animations` }] : [];
});
def('KIN-04', 'M', 'Specificity', 'Hover lift on every card', 'Hover feedback from the behaviour gene, not translate-y + shadow.', c => {
  const ms = all(/hover:-translate-y-\d|:hover\s*\{[^}]*translateY\(-/g, c.text);
  return ms.length >= 3 ? [{ index: ms[0].index, detail: `${ms.length}×` }] : [];
});
def('TRU-01', 'L', 'Truth', 'Invented metric', 'Unless the user supplied it, replace with {{metric:…}}.', c => {
  if (!c.markup) return [];
  const re = /(?<!\{\{[^}]*)(?:\b\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?\s?[kKmMbB]?\+\s*(?:users|customers|developers|teams|companies|downloads|designers|creators|businesses|members|travell?ers|clients|students|subscribers|reviews|installs|orders|projects|pengguna|pelanggan|developer|tim|perusahaan|unduhan|desainer|bisnis|wisatawan|siswa|pelajar|klien|ulasan)|\b99(?:\.9+)?\s?%\s*(?:uptime|satisfaction|kepuasan)?|\b4\.[5-9]\s?\/\s?5\b|\b\d+(?:\.\d+)?x\s+(?:faster|lebih cepat|more productive)|[+↑]\s?\d{1,3}(?:\.\d+)?\s?%)/gi;
  return all(re, c.vis).map(m => ({ index: m.index, detail: m[0].trim() }));
});
def('TRU-02', 'L', 'Truth', 'Phantom people / filler text', 'Real names with permission, or a {{testimonial}} slot.', c =>
  all(/\b(?:John|Jane)\s+(?:Doe|Smith)\b|\blorem ipsum\b|\bdolor sit amet\b|\bAcme(?:\s+(?:Inc|Corp|Co)\.?)?\b/gi, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('TRU-03', 'L', 'Truth', 'Dead control', 'Wire it to a real action or render it disabled with a reason.', c =>
  all(/href=(?:"#"|'#'|""|''|\{?["']#["']\}?)|javascript:void\(0\)|on[Cc]lick=\{\s*\(\)\s*=>\s*\{\s*\}\s*\}|onclick=""/g, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('TRU-05', 'S', 'Truth', 'Borrowed trust (verify!)', 'Only real customers, with permission — otherwise remove. Lethal if unverified.', c =>
  all(/\b(?:trusted by|used by teams at|loved by|dipercaya oleh|digunakan oleh)\b/gi, c.vis).map(m => ({ index: m.index, detail: m[0] })));
def('TRU-07', 'S', 'Truth', 'Placeholder link/content', 'Replace with the real destination or remove.', c =>
  all(/(?:href|src)=["'][^"']*(?:example\.com|your-link|placeholder\.com|via\.placeholder)[^"']*["']|>\s*TODO\b/gi, c.text).map(m => ({ index: m.index, detail: snippet(m[0], 50) })));
def('PRF-01', 'S', 'Craft', 'Lazy-loaded hero image', 'First image: loading="eager" fetchpriority="high".', c => {
  const first = /<img\b[^>]*>/i.exec(c.text);
  return first && /loading=["']lazy/.test(first[0]) ? [{ index: first.index, detail: snippet(first[0], 50) }] : [];
});
def('PRF-02', 'M', 'Craft', 'Unsized media (layout shift)', 'Add width and height (or aspect-ratio).', c =>
  all(/<(?:img|video)\b[^>]*>/gi, c.text).filter(m => !(/\bwidth=/.test(m[0]) && /\bheight=/.test(m[0])) && !/aspect-|\bfill\b/.test(m[0])).map(m => ({ index: m.index, detail: snippet(m[0], 50) })));
def('PRF-03', 'S', 'Truth', 'Image without alt', 'alt="" for decoration, real description otherwise.', c =>
  all(/<img\b(?![^>]*\balt=)[^>]*>/gi, c.text).map(m => ({ index: m.index, detail: snippet(m[0], 50) })));
def('PRF-04', 'S', 'Truth', 'Div used as button', 'Use <button> (keyboard + screen reader for free).', c =>
  all(/<(?:div|span)\b[^>]*\bon[Cc]lick=/g, c.text).map(m => ({ index: m.index, detail: snippet(m[0], 50) })));
def('VOX-01', 'S', 'Specificity', 'Hype lexicon', 'Who does what, with what result? Replace with a measured fact.', c =>
  all(HYPE_RE, c.vis).map(m => ({ index: m.index, detail: m[0] })));
def('VOX-03', 'S', 'Truth', 'Robot error message', 'What happened · why · what to do next.', c =>
  all(/something went wrong|an (?:unexpected )?error (?:has )?occurred|terjadi kesalahan|\boops!?|ups,? (?:ada|terjadi)/gi, c.text).map(m => ({ index: m.index, detail: m[0] })));
def('VOX-04', 'M', 'Specificity', 'Triple adjective', 'Replace with one measured fact.', c =>
  all(new RegExp(`\\b${ADJ},\\s+${ADJ},?\\s+(?:and|&|dan)\\s+${ADJ}\\b`, 'gi'), c.vis).map(m => ({ index: m.index, detail: m[0] })));
def('VOX-05', 'M', 'Specificity', 'Generic CTA', 'Name the outcome in the user\'s verb ("Copy SVG", "Cari ikon").', c =>
  all(/>\s*(?:get started|learn more|start now|sign up now|try it free|mulai sekarang|selengkapnya|pelajari lebih lanjut|coba sekarang|daftar sekarang)\s*(?:→|&rarr;)?\s*</gi, c.vis).map(m => ({ index: m.index, detail: snippet(m[0].replace(/[<>]/g, ''), 30) })));

// project-level pathogens
def('KIN-03', 'S', 'Truth', 'Motion without reduced-motion fallback', 'Add @media (prefers-reduced-motion: reduce) / motion-reduce: variants.', cs => {
  const anim = cs.find(c => /@keyframes|\banimate-\w|animation\s*:|transition\s*:|framer-motion|\bmotion\./.test(c.text));
  const guard = cs.some(c => /prefers-reduced-motion|motion-reduce|motion-safe|useReducedMotion/.test(c.text));
  return anim && !guard ? [{ file: anim.file, index: 0, detail: 'no prefers-reduced-motion anywhere' }] : [];
}, 'project');
def('PRF-05', 'S', 'Truth', 'Focus outline erased', 'Provide a :focus-visible style.', cs => {
  const kill = []; for (const c of cs) for (const m of all(/outline\s*:\s*(?:none|0)\b|\boutline-none\b/g, c.text)) kill.push({ file: c.file, index: m.index, detail: m[0] });
  const guard = cs.some(c => /focus-visible|focus:ring|focus:outline-\w|:focus\s*\{/.test(c.text));
  return kill.length && !guard ? kill : [];
}, 'project');

// ───────────────────────── metrics (entropy) ─────────────────────────
function metrics(ctxs) {
  const colors = [], sizes = [], radii = [], faces = new Map(), sectionPads = [], durations = [];
  // resolve CSS custom properties so tokenised values (var(--t-m)) are measured too
  const vars = {};
  for (const c of ctxs) for (const m of all(/(--[\w-]+)\s*:\s*([^;}]+)/g, c.text)) vars[m[1]] ??= m[2].trim();
  const resolve = s => s.replace(/var\((--[\w-]+)[^)]*\)/g, (_, n) => vars[n] ?? '');
  const toPx = (n, u) => (u === 'px' ? +n : +n * 16);
  for (const c of ctxs) {
    for (const col of parseColors(c.text)) colors.push({ ...col, file: c.file });
    for (const m of all(TW_COLOR_RE, c.text)) if (!TW_GREYS.includes(m[1])) colors.push({ rgb: hslToRgb(TW_HUE[m[1]], 70, 100 - (+m[2] / 10)), tw: `${m[1]}-${m[2]}`, file: c.file, index: m.index });
    for (const m of all(/font-size\s*:\s*([^;}]+)/g, c.text)) {
      const v = resolve(m[1]); const px = /clamp\([^,]+,[^,]+,\s*([\d.]+)(px|rem)/.exec(v) || /([\d.]+)(px|rem|em)\b/.exec(v);
      if (px) sizes.push(toPx(px[1], px[2]));
    }
    for (const m of all(/\bfont\s*:\s*([^;}]+)/g, c.text)) {
      const v = resolve(m[1]); const px = /([\d.]+)(px|rem)\s*(?:\/|\s)/.exec(v);
      if (px) sizes.push(toPx(px[1], px[2]));
      const fam = v.split(/[\d.]+(?:px|rem|em)?(?:\/[\d.]+\w*)?\s+/).pop(); if (fam && /[a-z]/i.test(fam)) addFaces(faces, fam, c.file);
    }
    for (const m of all(/font-family\s*:\s*(var\([^)]+\))/g, c.text)) addFaces(faces, resolve(m[1]), c.file);
    for (const m of all(/\btext-(xs|sm|base|lg|[2-9]?xl)\b/g, c.text)) sizes.push(TW_SIZE[m[1]]);
    for (const m of all(/border-radius\s*:\s*([\d.]+)(px|rem)/g, c.text)) radii.push(m[2] === 'px' ? +m[1] : +m[1] * 16);
    for (const m of all(/\brounded(?:-(none|sm|md|lg|xl|2xl|3xl|full))?(?=[\s"'`])/g, c.text)) radii.push(TW_RADIUS[m[1] ?? '']);
    for (const m of all(/font-family\s*:\s*([^;}"]+)/g, c.text)) addFaces(faces, m[1], c.file);
    for (const u of all(/fonts\.googleapis\.com\/css2?\?[^"')\s]+/g, c.text))
      for (const m of all(/family=([^&]+)/g, u[0].replace(/&amp;/g, '&'))) addFaces(faces, decodeURIComponent(m[1]).replace(/\+/g, ' ').split(':')[0].split('|')[0], c.file);
    for (const m of all(/(?:fontFamily|font-family)\s*[:=]\s*\{?\s*\w*\s*:?\s*\[\s*['"]([^'"]+)/g, c.text)) addFaces(faces, m[1], c.file);
    for (const m of all(/<section\b[^>]*class(?:Name)?=["']([^"']*)["']/gi, c.text)) { const p = /\bpy-(\d+)\b/.exec(m[1]); sectionPads.push({ v: p ? p[1] : null, file: c.file, index: m.index }); }
    for (const m of all(/(?:transition|animation)(?:-duration)?\s*:[^;]*?([\d.]+)(m?s)\b/g, c.text)) durations.push(m[2] === 's' ? +m[1] * 1000 : +m[1]);
  }
  // cluster colours by ΔE < 5
  const clusters = [];
  for (const col of colors) { const k = clusters.find(cl => deltaE(cl.rgb, col.rgb) < 5); if (k) k.n++; else clusters.push({ rgb: col.rgb, n: 1, raw: col.tw || col.raw }); }
  const hueBins = new Set(clusters.filter(c => isChromatic(c.rgb)).map(c => Math.floor(rgbToHsl(c.rgb)[0] / 30)));
  const uniqSizes = [...new Set(sizes.filter(Boolean))].sort((a, b) => a - b);
  const uniqRadii = [...new Set(radii.filter(r => r !== undefined && r < 9999))];
  const padVals = sectionPads.filter(p => p.v);
  const padMode = Object.entries(padVals.reduce((a, p) => (a[p.v] = (a[p.v] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0];
  return {
    colors, clusters, hueBins: hueBins.size, sizes: uniqSizes, sizeRatio: uniqSizes.length >= 2 ? +(uniqSizes.at(-1) / uniqSizes[0]).toFixed(2) : null,
    radii: uniqRadii, radiiAll: radii, faces, sectionPads, padMode, padUniformity: padVals.length ? +((padMode?.[1] || 0) / sectionPads.length).toFixed(2) : null,
    durations: [...new Set(durations)].sort((a, b) => a - b),
  };
}
function addFaces(map, str, file) {
  for (let f of str.split(',')) {
    f = f.trim().replace(/^['"]|['"]$/g, '').trim();
    if (!f || GENERIC_FACES.some(g => f.toLowerCase().startsWith(g))) continue;
    map.set(f, (map.get(f) || new Set()).add(file));
    break; // only the primary face is a design decision; the rest of the stack is fallback
  }
}

function metricFindings(M, ctxs, genome) {
  const F = [];
  const anyFile = ctxs.find(c => c.markup)?.file || ctxs[0]?.file;
  const push = (id, cls, vital, name, cure, detail, file = anyFile, index = 0) => F.push({ id, cls, vital, name, cure, detail, file, index });
  if (M.clusters.length > 12 || M.hueBins > 6) push('PIG-02', 'S', 'Craft', 'Chromatic noise', 'Collapse into ≤ 6 genome hues.', `${M.clusters.length} distinct colours, ${M.hueBins} hue families`);
  const faces = [...M.faces.keys()];
  if (faces.length && faces.every(f => DEFAULT_FACES.includes(f.toLowerCase())) && !genome) push('TYP-01', 'M', 'Specificity', 'Default face only', 'Pick type from the voice gene, or register the default in the genome.', faces.join(', '));
  if (faces.length > 2) push('TYP-03', 'M', 'Craft', 'Too many families', '≤ 2 families.', faces.join(', '));
  const hasH1 = ctxs.some(c => /<h1\b/i.test(c.text));
  if (hasH1 && M.sizeRatio !== null && M.sizes.length >= 3 && M.sizeRatio < 2.5) push('TYP-02', 'S', 'Pulse', 'Flat type scale', 'Named ratio; hero ≥ 2× body.', `largest/smallest = ${M.sizeRatio}`);
  if (M.sizes.length > 9) push('TYP-03', 'M', 'Craft', 'Scale chaos', 'Snap to a named scale.', `${M.sizes.length} sizes: ${M.sizes.join(', ')}`);
  if (M.sectionPads.length >= 4 && M.padUniformity >= 0.75) push('FRM-01', 'S', 'Pulse', 'Dead rhythm', 'Vary section padding by content weight (rhythm ratio ≥ 3).', `${M.padMode[1]}/${M.sectionPads.length} sections use py-${M.padMode[0]}`, M.sectionPads[0].file, M.sectionPads[0].index);
  const big = M.radiiAll.filter(r => r >= 16 && r < 9999).length;
  if (M.radii.length > 3 || big >= 6) push('FRM-06', 'M', 'Craft', 'Radius chaos / pillow UI', 'One radius family from the material gene.', `${M.radii.length} radius values; ${big} large-radius uses`);

  if (genome) {
    const pal = genome.tokens?.palette || {};
    const gCols = [pal.ink, pal.paper, ...(pal.support || []), pal.accent, ...(pal.extra || [])].filter(Boolean).map(hexToRgb);
    if (gCols.length) {
      const seen = new Set();
      for (const col of M.colors) {
        if (col.tw) continue;
        const [, s, l] = rgbToHsl(col.rgb);
        if (l > 97 || l < 3 || (s < 5 && gCols.some(g => rgbToHsl(g)[1] < 10))) continue; // pure white/black & neutrals tolerated if genome has a neutral
        if (gCols.every(g => deltaE(g, col.rgb) > 6)) { const k = toHex(col.rgb); if (!seen.has(k)) { seen.add(k); F.push({ id: 'GEN-01', cls: 'M', vital: 'Craft', name: 'Unregistered colour', cure: 'Use a genome token or register a mutation.', detail: col.raw, file: col.file, index: col.index }); } }
      }
    }
    const gFaces = (genome.tokens?.fonts || []).map(f => f.toLowerCase());
    if (gFaces.length) for (const [f, files] of M.faces) if (!gFaces.includes(f.toLowerCase())) push('GEN-02', 'S', 'Craft', 'Unregistered face', 'Use the genome fonts.', f, [...files][0]);
    const gRad = genome.tokens?.radius;
    if (Array.isArray(gRad)) for (const r of M.radii) if (!gRad.includes(r)) push('GEN-03', 'M', 'Craft', 'Unregistered radius', 'Use the genome radius family.', `${r}px`);
    const t = genome.traits || {}; const sum = Object.values(t).reduce((a, v) => a + Math.abs(+v || 0), 0);
    if (sum < 6 || !Object.values(t).some(v => Math.abs(v) === 2)) push('GEN-04', 'S', 'Specificity', 'Beige genome', 'Σ|traits| ≥ 6 with at least one ±2.', `Σ=${sum}`, 'slopvax.genome.json');
    if (!genome.mark || genome.mark.length < 12) push('GEN-05', 'S', 'Specificity', 'Missing mark', 'Define one signature mechanic.', 'genome.mark empty', 'slopvax.genome.json');
  }
  return F;
}

// ───────────────────────── runner ─────────────────────────
function collect(paths) {
  const files = [];
  const walk = p => {
    let st; try { st = fs.statSync(p); } catch { console.error(`slopvax: cannot read ${p}`); return; }
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) if (!SKIP_DIRS.has(e) && !e.startsWith('.')) walk(path.join(p, e)); }
    else if (EXT.has(path.extname(p).toLowerCase()) && !/\.min\.(js|css)$/.test(p) && st.size < 2_000_000) files.push(p);
  };
  paths.forEach(walk);
  return files;
}
function load(files) {
  return files.map(file => {
    const text = fs.readFileSync(file, 'utf8'); const ext = path.extname(file).toLowerCase();
    return { file, text, ext, markup: MARKUP.has(ext), vis: visibleText(text, ext), lines: text.split('\n') };
  });
}
function ignored(ctx, line, id) {
  const l = ctx?.lines?.[line - 1] || '';
  return new RegExp(`slopvax-ignore(?:\\s+[\\w-]+)*\\s+${id}\\b|slopvax-ignore\\s*(?:-->|\\*/|$)`).test(l);
}

function scan(paths, genome) {
  const ctxs = load(collect(paths));
  const raw = [];
  for (const p of P) {
    if (p.scope === 'project') { for (const h of p.fn(ctxs)) raw.push({ ...p, ...h }); continue; }
    for (const c of ctxs) for (const h of p.fn(c)) raw.push({ ...p, ...h, file: c.file });
  }
  const M = metrics(ctxs);
  raw.push(...metricFindings(M, ctxs, genome));
  const byFile = Object.fromEntries(ctxs.map(c => [c.file, c]));
  const muts = new Map((genome?.mutations || []).map(m => [m.id, m.reason]));
  const findings = raw.map(f => {
    const c = byFile[f.file]; const line = c ? lineOf(c.text, f.index || 0) : 1;
    return { id: f.id, class: f.cls, vital: f.vital, name: f.name, cure: f.cure, file: f.file, line, detail: f.detail, registered: muts.has(f.id) ? muts.get(f.id) : null };
  }).filter(f => !ignored(byFile[f.file], f.line, f.id));

  // score: each pathogen id counted max 3×
  const vit = Object.fromEntries(VITALS.map(v => [v, 25]));
  const counts = {};
  let lethal = 0;
  for (const f of findings) {
    if (f.registered) continue;
    counts[f.id] = (counts[f.id] || 0) + 1;
    if (f.class === 'L') lethal++;
    if (counts[f.id] <= 3) vit[f.vital] = Math.max(0, vit[f.vital] - CLASS_PENALTY[f.class]);
  }
  const score = VITALS.reduce((a, v) => a + vit[v], 0);
  let verdict = lethal ? 'SLOP' : score >= 85 ? 'ALIVE' : score >= 70 ? 'PULSE' : score >= 50 ? 'COMA' : 'SLOP';
  return { version: VERSION, files: ctxs.length, genome: !!genome, score, verdict, embryo: !genome, lethal, vitals: vit, findings, metrics: { colours: M.clusters.length, hueFamilies: M.hueBins, fontSizes: M.sizes, typeRatio: M.sizeRatio, radii: M.radii, faces: [...M.faces.keys()], sections: M.sectionPads.length, sectionUniformity: M.padUniformity, durations: M.durations } };
}

// ───────────────────────── output ─────────────────────────
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const C = (code, s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const clsTag = { L: C('41;97', ' LETHAL '), S: C('43;30', ' SEVERE '), M: C('100;97', ' MILD   ') };
const bar = (v, max = 25) => C(v >= 21 ? 32 : v >= 15 ? 33 : 31, '█'.repeat(Math.round(v / max * 20)).padEnd(20, '·'));

function printReport(r, root) {
  const rel = f => path.relative(root, f) || f;
  console.log(`\n${C('1', 'SLOPVAX')} ${C(2, 'v' + VERSION)} · ${r.files} files · genome: ${r.genome ? 'loaded' : C(33, 'none (EMBRYO)')}\n`);
  const groups = {};
  for (const f of r.findings) (groups[f.id] ||= []).push(f);
  const order = Object.values(groups).sort((a, b) => 'LSM'.indexOf(a[0].class) - 'LSM'.indexOf(b[0].class) || a[0].id.localeCompare(b[0].id));
  for (const g of order) {
    const f0 = g[0];
    const reg = f0.registered ? C(36, `  [registered mutation: ${f0.registered}]`) : '';
    console.log(`${clsTag[f0.class]} ${C(1, f0.id)} ${f0.name} ${C(2, `· ${f0.vital} · ${g.length}×`)}${reg}`);
    for (const f of g.slice(0, 5)) console.log(`   ${C(2, rel(f.file) + ':' + f.line)}  ${f.detail ?? ''}`);
    if (g.length > 5) console.log(C(2, `   … ${g.length - 5} more`));
    console.log(`   ${C(32, '↳ ' + f0.cure)}`);
  }
  if (!r.findings.length) console.log(C(32, '  No pathogens detected.'));
  const m = r.metrics;
  console.log(`\n${C(1, 'ENTROPY')}  colours ${m.colours} (${m.hueFamilies} hue families) · type ratio ${m.typeRatio ?? '–'} over ${m.fontSizes.length} sizes · radii [${m.radii.join(', ')}] · faces [${m.faces.join(', ') || '–'}] · section uniformity ${m.sectionUniformity ?? '–'}`);
  console.log(`\n${C(1, 'VITALS')}`);
  for (const v of VITALS) console.log(`  ${v.padEnd(12)} ${bar(r.vitals[v])} ${String(r.vitals[v]).padStart(2)}/25`);
  const vc = { ALIVE: 32, PULSE: 36, COMA: 33, SLOP: 31 }[r.verdict];
  console.log(`\n  ${C(1, 'SCORE')} ${C('1;' + vc, r.score + '/100')}  →  ${C('1;' + vc, r.verdict)}${r.lethal ? C(31, `  (${r.lethal} lethal)`) : ''}${r.embryo && r.verdict !== 'SLOP' ? C(33, '  · no genome → EMBRYO until one is written') : ''}`);
  console.log(C(2, '  Machine score only. Run the four senses (swap, squint, stranger, thumbnail) before reporting.\n'));
}

// ───────────────────────── sequence & init ─────────────────────────
function sequence(paths) {
  const ctxs = load(collect(paths)); const M = metrics(ctxs);
  const top = M.clusters.filter(c => !c.raw?.includes('-')).sort((a, b) => b.n - a.n).slice(0, 12);
  console.log(`\n${C(1, 'SEQUENCE')} · ${ctxs.length} files\n`);
  console.log('Colours (clustered ΔE<5, by frequency):'); for (const c of top) console.log(`  ${toHex(c.rgb)}  ×${c.n}  h${Math.round(rgbToHsl(c.rgb)[0])}`);
  console.log(`Faces:      ${[...M.faces.keys()].join(', ') || '–'}`);
  console.log(`Font sizes: ${M.sizes.join(', ') || '–'}  (ratio ${M.sizeRatio ?? '–'})`);
  console.log(`Radii:      ${M.radii.join(', ') || '–'}`);
  console.log(`Durations:  ${M.durations.join('ms, ') || '–'}${M.durations.length ? 'ms' : ''}`);
  const hexes = top.map(c => toHex(c.rgb));
  const draft = { $schema_version: 1, product: '', anchor: '', tension: '', thesis: '', genes: {}, traits: { volume: 0, hand: 0, density: 0, kinesis: 0, edge: 0, mood: 0 }, mark: '',
    tokens: { palette: { ink: hexes[0] || '', paper: hexes[1] || '', support: hexes.slice(2, 4), accent: hexes[4] || '' }, fonts: [...M.faces.keys()].slice(0, 2), radius: M.radii.slice(0, 2) }, mutations: [] };
  console.log(`\nDraft genome (sequenced — still needs anchor, tension, traits, mark):\n${JSON.stringify(draft, null, 2)}\n`);
}
function init() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const f of ['slopvax.genome.json', 'GENOME.md']) {
    const dest = path.resolve(f);
    if (fs.existsSync(dest)) { console.log(`skip  ${f} (exists)`); continue; }
    fs.copyFileSync(path.join(here, '..', 'templates', f), dest); console.log(`wrote ${f}`);
  }
}

// ───────────────────────── templates ─────────────────────────
// Read from the repo when it is there, from the website when only the skill folder is installed.
async function templateFile(rel) {
  const local = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'site', 'templates', rel);
  if (fs.existsSync(local)) return fs.readFileSync(local, 'utf8');
  const res = await fetch('https://slopvax.nodezio.com/templates/' + rel);
  if (!res.ok) throw new Error(`could not fetch ${rel} (${res.status})`);
  return res.text();
}
async function startFrom(name, dir) {
  const list = JSON.parse(await templateFile('index.json'));
  const show = () => { for (const x of list) console.log(`  ${x.id.padEnd(10)} ${x.kind.en.padEnd(20)} ${x.does.en}`); };
  if (!name) { console.log('\nTemplates:\n'); show(); console.log('\nStart one:  slopvax new <template> [dir]\n'); return 0; }
  if (!list.some(x => x.id === name)) { console.error(`slopvax: no template called "${name}". Pick one of these:\n`); show(); return 1; }
  const dest = path.resolve(dir || name, 'index.html');
  if (fs.existsSync(dest)) { console.error(`slopvax: ${dest} already exists. Choose another folder.`); return 1; }
  const html = await templateFile(`${name}/index.html`);
  fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, html);
  console.log(`wrote ${dest}\nOpen it in a browser, then replace the copy, photos and example.com addresses.`); return 0;
}

// ───────────────────────── cli ─────────────────────────
const argv = process.argv.slice(2);
const cmd = ['scan', 'sequence', 'init', 'new', 'templates', 'help'].includes(argv[0]) ? argv.shift() : 'scan';
const flag = n => { const i = argv.indexOf(n); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
if (cmd === 'help' || argv.includes('--help')) {
  console.log('slopvax scan <paths…> [--genome slopvax.genome.json] [--json] [--gate N]\nslopvax sequence <paths…>\nslopvax init\nslopvax templates\nslopvax new <template> [dir]'); process.exit(0);
}
if (cmd === 'init') { init(); process.exit(0); }
if (cmd === 'new' || cmd === 'templates') {
  try { process.exit(await startFrom(cmd === 'new' ? argv[0] : undefined, argv[1])); } catch (e) { console.error(`slopvax: ${e.message}`); process.exit(1); }
}
const json = flag('--json'); const gate = flag('--gate'); let gPath = flag('--genome');
const paths = argv.length ? argv : ['.'];
if (cmd === 'sequence') { sequence(paths); process.exit(0); }
if (!gPath && fs.existsSync('slopvax.genome.json')) gPath = 'slopvax.genome.json';
let genome = null;
if (gPath) { try { genome = JSON.parse(fs.readFileSync(gPath, 'utf8')); } catch (e) { console.error(`slopvax: bad genome ${gPath}: ${e.message}`); process.exit(2); } }
const result = scan(paths, genome);
if (json) console.log(JSON.stringify(result, null, 2)); else printReport(result, process.cwd());
if (gate !== undefined) process.exit(result.lethal || result.score < Number(gate === true ? 80 : gate) ? 1 : 0);
