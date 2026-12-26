// SLOPVAX editor: finds the words and photos you can see in a template, then
// writes your versions back into its one HTML file. Nothing leaves the browser.
window.SlopEdit = (() => {
  const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const uniq = (a) => [...new Set(a)];
  const hits = (src, re) => [...src.matchAll(re)];

  // Where a visible string lives in the source: as page text, or as one quoted string in the script.
  const find = (src, scripts, text) => {
    const inJs = (i) => scripts.some(([a, b]) => i > a && i < b), spots = [];
    for (const v of uniq([text, html(text)])) for (const m of hits(src, new RegExp(`(>\\s*)${rx(v)}(?=\\s*<)`, 'g'))) {
      const at = m.index + m[1].length; spots.push({ at, len: v.length, how: inJs(at) ? 'jshtml' : 'html' });
    }
    const quoted = [];
    for (const q of ["'", '"', '`']) {
      const v = text.replaceAll('\\', '\\\\').replaceAll(q, '\\' + q);
      for (const m of hits(src, new RegExp(q + rx(v) + q, 'g'))) if (inJs(m.index)) quoted.push({ at: m.index + 1, len: v.length, how: q });
    }
    if (quoted.length === 1) spots.push(quoted[0]);
    return spots;
  };

  const put = (how, v) => {
    if (how === 'raw') return v;
    if (how === 'attr') return html(v).replaceAll('"', '&quot;');
    if (how === 'html') return html(v);
    if (how === 'jshtml') return html(v).replaceAll("'", '&#39;').replaceAll('"', '&quot;').replace(/[\\`]/g, '\\$&').replaceAll('${', '\\${');
    return v.replace(/[<>]/g, '').replaceAll('"', '\u201d').replaceAll('\\', '\\\\').replaceAll(how, '\\' + how).replaceAll('${', '$ {');
  };

  // Dates, prices and hours that a template works out for itself. Each rule: pattern with one (group), label, field type.
  const num = 'number', days = [['Sunday', 'Minggu'], ['Monday', 'Senin'], ['Tuesday', 'Selasa'], ['Wednesday', 'Rabu'], ['Thursday', 'Kamis'], ['Friday', 'Jumat'], ['Saturday', 'Sabtu']];
  const before = (src, i, re) => hits(src.slice(0, i), re).at(-1)?.[1] ?? '';
  const facts = {
    janji: [
      [/(\d{4}-\d\d-\d\d)T\d\d:/g, () => ['Date', 'Tanggal'], 'date', 'one'],
      [/mulai:'[\d-]+T(\d\d:\d\d)/g, (s, i) => ((n) => [n + ' starts', n + ' mulai'])(before(s, i, /\{n:'([^']+)'/g)), 'time'],
      [/selesai:'[\d-]+T(\d\d:\d\d)/g, (s, i) => ((n) => [n + ' ends', n + ' selesai'])(before(s, i, /\{n:'([^']+)'/g)), 'time'],
      [/di:'([^']+)'/g, (s, i) => ((n) => [n + ' venue', 'Tempat ' + n])(before(s, i, /\{n:'([^']+)'/g)), 'text'],
      [/alamat:'([^']+)'/g, (s, i) => ((n) => [n + ' address', 'Alamat ' + n])(before(s, i, /\{n:'([^']+)'/g)), 'text']],
    cukur: [
      [/\['[^']+','[^']+',(\d+),\d+\]/g, (s, i) => ((n) => [n + ', price in thousands', n + ', harga (ribu)'])(before(s, i, /\['([^']+)','[^']+',/g)), num],
      [/\['[^']+','[^']+',\d+,(\d+)\]/g, (s, i) => ((n) => [n + ', minutes', n + ', menit'])(before(s, i, /\['([^']+)','[^']+',/g)), num],
      [/(?<=buka:\[(?:(?:null|\[\d+,\d+\]),)*)(null|\[\d+,\d+\])/g, (s, i, n) => ((d) => ['Open on ' + d[0], 'Buka hari ' + d[1]])(days[n]), 'hours']],
    tanah: [
      [/\['\w+','[^']+','\w+',(\d+),\d+/g, (s, i) => ((n) => [n + ', price', n + ', harga'])(before(s, i, /\['\w+','([^']+)','\w+',/g)), num],
      [/\['\w+','[^']+','\w+',\d+,(\d+)/g, (s, i) => ((n) => [n + ', in stock', n + ', stok'])(before(s, i, /\['\w+','([^']+)','\w+',/g)), num]],
    roda: [
      [/BASE=(\d+)/g, () => ['Starting price', 'Harga dasar'], num],
      [/\['[A-Z]\w+','[^']+',(?:'[^']+',)?(\d+)\]/g, (s, i) => ((n) => [n + ', extra price', n + ', tambahan harga'])(before(s, i, /\['([A-Z]\w+)','/g)), num]],
    warung: [
      [/\['[^']+','[^']+',(\d+),'/g, (s, i) => ((n) => [n + ', price in thousands', n + ', harga (ribu)'])(before(s, i, /\['([^']+)','[^']+',/g)), num]],
    selasar: [
      [/\['[^']+','[^']+',(\d+),\d+,'/g, (s, i) => ((n) => [n + ', weeknight in thousands', n + ', malam biasa (ribu)'])(before(s, i, /\['([^']+)','[^']+',/g)), num],
      [/\['[^']+','[^']+',\d+,(\d+),'/g, (s, i) => ((n) => [n + ', weekend in thousands', n + ', akhir pekan (ribu)'])(before(s, i, /\['([^']+)','[^']+',/g)), num]],
    lereng: [
      [/mulai='(\d{4}-\d\d-\d\d)T/g, () => ['Race date', 'Tanggal lomba'], 'date', 'one'],
      [/mulai='[\d-]+T(\d\d:\d\d)/g, () => ['Start time', 'Jam mulai'], 'time', 'one'],
      [/biaya:(\d+)/g, (s, i) => ((n) => [n + ', price in thousands', n + ', biaya (ribu)'])(before(s, i, /\{n:'([^']+)'/g)), num]],
    seduh: [
      [/\['[^']+','[^']+',(\d+),'/g, (s, i) => ((n) => [n + ', price', n + ', harga'])(before(s, i, /\['([^']+)','[^']+',/g)), num]],
    sill: [
      [/\['[^']+','\w+',\d+,\d+,'[^']+',(\d+)\]/g, (s, i) => ((n) => [n + ', price', n + ', harga'])(before(s, i, /\['([^']+)','\w+',\d+/g)), num]],
    overlap: [
      [/work=(\[\d+,\d+\])/g, () => ['Working hours', 'Jam kerja'], 'hours', 'one'],
      [/awake=(\[\d+,\d+\])/g, () => ['Waking hours', 'Jam bangun'], 'hours', 'one']],
    margin: [
      [/from:\[(\d{4}),/g, (s, i, n) => [`Job ${n + 1}, first year`, `Pekerjaan ${n + 1}, tahun masuk`], num],
      [/from:\[\d{4},(\d+)/g, (s, i, n) => [`Job ${n + 1}, first month`, `Pekerjaan ${n + 1}, bulan masuk`], num],
      [/to:\[(\d{4}),/g, (s, i, n) => [`Job ${n + 2}, last year`, `Pekerjaan ${n + 2}, tahun keluar`], num],
      [/to:\[\d{4},(\d+)/g, (s, i, n) => [`Job ${n + 2}, last month`, `Pekerjaan ${n + 2}, bulan keluar`], num]],
  };
  const show = { hours: (v) => (v === 'null' ? '' : v.replace(/[[\]]/g, '').replace(',', '-')) };
  const read = {
    number: (v) => (/^\d+$/.test(v) ? String(+v) : null), date: (v) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : null), time: (v) => (/^\d\d:\d\d$/.test(v) ? v : null),
    hours: (v) => { if (!v.trim()) return 'null'; const m = v.match(/^\s*(\d{1,2})(?:[.:]00)?\s*\D+\s*(\d{1,2})(?:[.:]00)?\s*$/); return m && +m[1] < +m[2] && +m[2] <= 24 ? `[${+m[1]},${+m[2]}]` : null; },
  };

  // Everything editable, in the order it appears on the page.
  const scan = (src, doc, id) => {
    const scripts = hits(src, /<script\b[^>]*>[\s\S]*?<\/script>/g).map((m) => [m.index, m.index + m[0].length]);
    const slots = new Map();
    const all = (key, kind, needle) => { const s = hits(src, new RegExp(rx(needle), 'g')).map((m) => ({ at: m.index, len: needle.length, how: 'raw' })); if (s.length) slots.set(key, { key, kind, was: needle, spots: s, nodes: [] }); };
    for (const [re, label, type, one] of facts[id] || []) hits(src, new RegExp(re.source, 'gd')).forEach((m, n) => {
      const [at, end] = m.indices[1], l = label(src, at, n), key = 'fact:' + l[0] + (one ? '' : ':' + n), spot = { at, len: end - at, how: type === 'text' ? "'" : 'raw' };
      if (slots.has(key)) slots.get(key).spots.push(spot); else slots.set(key, { key, kind: 'fact', type, label: { en: l[0], id: l[1] }, was: m[1], spots: [spot], nodes: [] });
    });
    for (const m of hits(src, /<meta name="description" content="([^"]*)"/gd)) slots.set('desc', { key: 'desc', kind: 'fact', type: 'text', label: { en: 'Summary shown when the link is shared', id: 'Ringkasan saat link dibagikan' }, was: m[1], spots: [{ at: m.indices[1][0], len: m[1].length, how: 'attr' }], nodes: [] });
    if (src.includes('620000000000')) all('tel', 'tel', '620000000000');
    for (const m of uniq(hits(src, /[\w.]+@example\.com/g).map((x) => x[0]))) all(m, 'mail', m);
    for (const img of doc.images) {
      const raw = img.getAttribute('src') || '', id = raw.match(/photo-([\w-]+)/)?.[1]; if (!id) continue;
      const whole = src.includes(`"${raw}"`), key = 'img:' + (whole ? raw : id);
      if (!slots.has(key)) {
        const spots = whole ? hits(src, new RegExp(rx(raw), 'g')).map((m) => ({ at: m.index, len: raw.length, how: 'raw' }))
          : hits(src, new RegExp(`(['"\`])${rx(id)}\\1`, 'g')).map((m) => ({ at: m.index + 1, len: id.length, how: 'raw' }));
        if (!spots.length) continue;
        slots.set(key, { key, kind: 'img', was: raw, alt: img.alt, spots, nodes: [] });
      }
      slots.get(key).nodes.push(img);
    }
    const name = doc.title.trim(), walk = doc.createTreeWalker(doc.body, 4);
    const text = (v, node) => {
      if (slots.has(v)) { if (node) slots.get(v).nodes.push(node); return; }
      if (v.length < 2 || !/\p{L}{2}/u.test(v)) return;
      const spots = find(src, scripts, v).filter((p) => !(slots.size && [...slots.values()].some((s) => s.kind === 'fact' && s.spots.some((q) => q.at === p.at)))); if (spots.length) slots.set(v, { key: v, kind: 'text', was: v, spots, nodes: node ? [node] : [] });
    };
    if (name) text(name);
    while (walk.nextNode()) { const n = walk.currentNode; if (!n.parentElement.closest('script,style,noscript,template')) text(n.data.trim(), n); }
    return [...slots.values()];
  };

  // After a reload, match the words and photos on screen to their fields again.
  const bind = (slots, edits, doc) => {
    const val = (s) => edits[s.key] ?? s.was, by = new Map(); slots.forEach((s) => { s.nodes = []; if (s.kind !== 'img' && s.kind !== 'fact') by.set(val(s), s); });
    const walk = doc.createTreeWalker(doc.body, 4); while (walk.nextNode()) by.get(walk.currentNode.data.trim())?.nodes.push(walk.currentNode);
    for (const img of doc.images) { const raw = img.getAttribute('src') || ''; slots.find((s) => s.kind === 'img' && (raw === val(s) || raw.startsWith(val(s) + '#') || (s.key.length < 60 && raw.includes('photo-' + s.key.slice(4)))))?.nodes.push(img); }
  };

  const build = (src, slots, edits) => {
    const cuts = slots.flatMap((s) => (edits[s.key] === undefined ? [] : s.spots.map((p) => ({ ...p, v: put(p.how, edits[s.key]) })))).sort((a, b) => a.at - b.at);
    let out = '', i = 0;
    for (const c of cuts) { if (c.at < i) continue; out += src.slice(i, c.at) + c.v; i = c.at + c.len; }
    return out + src.slice(i);
  };

  // Photos are shrunk and stored inside the file, so there is still only one file to upload.
  const photo = async (f) => {
    const b = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
    return c.toDataURL('image/webp', .82);
  };
  return { scan, bind, build, photo, show, read };
})();
