// SLOPVAX site: open a template and the page wears its colours. No dependencies.
(async () => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement, dict = window.SLOPVAX_I18N;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const params = new URLSearchParams(location.search);
  const list = await (await fetch('templates/index.json')).json();
  let lang = 'en', theme = root.dataset.theme === 'light' ? 'light' : 'dark', worn = list[0], seen = null;
  const t = (k) => dict[lang][k] ?? dict.en[k] ?? k;
  const file = (x) => `templates/${x.id}/index.html`;

  // toast lives in the top layer so it also shows over the viewer
  const toast = $('#toast'); let timer;
  const say = (m) => { toast.hidePopover?.(); toast.textContent = m; toast.showPopover?.(); clearTimeout(timer); timer = setTimeout(() => toast.hidePopover?.(), 2200); };

  // ── cards ──
  let group = 'all';
  const shown = () => list.filter((x) => group === 'all' || x.group === group);
  const cards = () => {
    $('#sort').innerHTML = ['all', 'sell', 'show', 'local', 'tech'].map((g) => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${t(g)}</button>`).join('');
    $('#cards').innerHTML = shown().map((x) => `<li><button type="button" class="card" data-view="${x.id}">
      <span class="shot"><img src="shots/${x.id}.webp" width="1440" height="900" alt="" /><img src="shots/${x.id}-m.webp" width="390" height="844" loading="lazy" alt="" /><b>${t('use')}</b></span>
      <strong>${x.name}</strong><span class="kind">${x.kind[lang]}</span></button></li>`).join('');
  };
  $('#sort').addEventListener('click', (e) => { const g = e.target.dataset.g; if (g) { group = g; cards(); $(`[data-g=${g}]`).focus({ preventScroll: true }); } });
  $('#cards').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) view(list.find((x) => x.id === b.dataset.view)); });

  // ── wearing a template ──
  const vars = ['--bg', '--panel', '--ink', '--quiet', '--rule', '--accent', '--on'];
  const skin = () => {
    worn[theme].forEach((c, i) => root.style.setProperty(vars[i], c));
    $('meta[name="theme-color"]').content = worn[theme][0];
  };
  const wear = (x) => { worn = x; skin(); $('#cmd1').textContent = `npx github:lexyerresta/slopvax new ${x.id} my-site`; };

  // ── viewer: the page is laid out at a real screen width, then scaled to fit the window ──
  const box = $('#viewer'), body = $('#v_body'), vf = $('#v_frame'), phone = matchMedia('(max-width: 760px)');
  let width = 1440;
  const fit = () => {
    const w = phone.matches ? body.clientWidth : width, k = Math.min(1, body.clientWidth / w);
    vf.style.width = (k < 1 ? w : Math.min(w, body.clientWidth)) + 'px'; vf.style.height = body.clientHeight / k + 'px';
    vf.style.transform = `translateX(-50%) scale(${k})`;
  };
  new ResizeObserver(fit).observe(body);
  const size = (w) => { width = +w; body.classList.toggle('wide', width === 1440); $$('[data-w]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.w === width)); fit(); };
  const show = (x) => {
    seen = x; wear(x); body.classList.remove('ready');
    $('#v_name').textContent = x.name; $('#v_does').textContent = x.does[lang];
    $('#v_down').download = x.id + '.html'; editing(false);
    $('#v_poster').src = `shots/${x.id}${phone.matches ? '-m' : ''}.webp`;
    links(); preview();
  };
  const view = (x) => { document.body.style.overflow = 'hidden'; box.showModal(); size(1440); show(x); };
  const step = (n) => { const l = shown(); show(l[(l.indexOf(seen) + n + l.length) % l.length]); };
  vf.addEventListener('load', () => { if (goal && vf.contentWindow.location.href.startsWith(goal)) { body.classList.add('ready'); arrived?.(); arrived = null; } });

  // ── your words and photos ──
  const work = {}, panel = $('#panel'), fields = $('#fields'); // per template: source, slots, edits
  let goal = '', arrived = null, blob = '', open = false;
  const go = (url) => new Promise((ok) => { goal = new URL(url, location.href).href; arrived = ok; vf.contentWindow.location.replace(goal); }); // replace keeps the Back button clean
  const mine = (x = seen) => (work[x.id] ??= { src: '', slots: null, edits: JSON.parse(store.get('slopvax-edit-' + x.id) || '{}') });
  const dirty = () => Object.keys(mine().edits).length > 0;
  const source = async (x) => { const m = mine(x); return (m.src ||= await (await fetch(file(x))).text()); };
  const result = () => { const m = mine(); return m.slots && dirty() ? SlopEdit.build(m.src, m.slots, m.edits) : m.src; };
  const links = () => {
    if (blob) { const old = blob; setTimeout(() => URL.revokeObjectURL(old), 60000); blob = ''; }
    if (dirty() && mine().slots) blob = URL.createObjectURL(new Blob([result()], { type: 'text/html;charset=utf-8' }));
    $('#v_open').href = $('#v_down').href = blob || file(seen);
  };
  // Slots are read from the untouched page, so load that first; then show the edited one.
  const learn = async () => {
    const x = seen; await Promise.all([source(x), go(file(x))]); if (seen !== x) return false;
    await vf.contentDocument.fonts?.ready; if (seen !== x) return false;
    mine().slots = SlopEdit.scan(mine().src, vf.contentDocument, x.id); return true;
  };
  const preview = async () => {
    source(seen);
    if (!dirty()) return go(file(seen));
    if (!mine().slots && !(await learn())) return;
    links(); body.classList.remove('ready'); return go(blob);
  };
  const live = (s) => { const v = mine().edits[s.key] ?? s.was; for (const n of s.nodes) if (s.kind === 'img') n.src = v; else n.data = n.data.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, a, b) => a + v + b); };
  let later;
  const change = (s, v) => {
    const m = mine(); if (v === undefined || v === s.was || !v.trim()) delete m.edits[s.key]; else m.edits[s.key] = v;
    live(s); clearTimeout(later); later = setTimeout(links, 250); $('#v_reset').hidden = !dirty();
    const words = Object.fromEntries(Object.entries(m.edits).filter(([k]) => !k.startsWith('img:'))); // photos are too big to remember
    store.set('slopvax-edit-' + seen.id, JSON.stringify(words));
  };
  // Prices, dates and hours are worked out by the page itself, so it has to run again.
  const rerun = async () => {
    const x = seen, y = vf.contentWindow.scrollY; clearTimeout(later); links(); await go(blob || file(x)); if (!open || seen !== x) return;
    SlopEdit.bind(mine().slots, mine().edits, vf.contentDocument); ready(); vf.contentWindow.scrollTo({ top: y, behavior: 'instant' });
  };
  const ready = () => { const d = vf.contentDocument; d.addEventListener('click', pick, true); if (seen.id === 'janji') { d.querySelector('#open')?.click(); d.querySelector('#cover').hidden = true; d.querySelector('#music[aria-pressed="true"]')?.click(); } };
  const reveal = (s) => {
    const n = s.nodes.find((i) => i.isConnected), el = n?.nodeType === 3 ? n.parentElement : n; if (!el) return;
    const r = el.getBoundingClientRect(), w = vf.contentWindow; if (r.top < 0 || r.bottom > w.innerHeight) w.scrollTo({ top: w.scrollY + r.top - w.innerHeight / 3, behavior: 'instant' });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ outline: '3px solid ' + worn[theme][5], outlineOffset: '4px' }, { outline: '3px solid transparent', outlineOffset: '4px' }], 1100);
  };
  const draw = () => {
    const m = mine(), head = (k) => { const h = document.createElement('h3'); h.textContent = t(k); return h; }; fields.textContent = '';
    for (const [k, kinds] of [['facts', ['fact', 'mail', 'tel']], ['photos', ['img']], ['words', ['text']]]) {
      const some = m.slots.filter((s) => kinds.includes(s.kind)); if (k === 'facts') some.sort((a, b) => a.spots[0].at - b.spots[0].at); if (some.length) fields.append(head(k));
      for (const s of some) {
        const label = document.createElement('label'), i = document.createElement(s.kind === 'text' ? 'textarea' : 'input'); s.field = i;
        if (s.kind === 'img') {
          const pic = new Image(); pic.alt = ''; pic.src = m.edits[s.key] || s.was; label.className = 'pic'; i.type = 'file'; i.accept = 'image/*';
          const go = document.createElement('span'); go.textContent = t('swap'); label.append(pic, go);
          i.addEventListener('change', async () => { if (!i.files[0]) return; try { const d = await SlopEdit.photo(i.files[0]); pic.src = d; change(s, d); } catch { say(t('badphoto')); } });
        } else {
          if (s.kind === 'text') { i.rows = Math.min(5, Math.ceil(s.was.length / 34)); i.setAttribute('aria-label', s.was); } else { i.type = ['date', 'time', 'number'].includes(s.type) ? s.type : 'text'; if (s.type === 'number') i.min = 0; if (s.type === 'hours') i.placeholder = t('shut'); label.append(s.label?.[lang] ?? t(s.kind)); }
          const shape = SlopEdit.show[s.type] || String; i.value = shape(m.edits[s.key] ?? s.was);
          if (s.kind === 'fact') {
            i.addEventListener('change', () => { const v = (SlopEdit.read[s.type] || ((x) => x.trim() || null))(i.value); if (v === null) { i.value = shape(m.edits[s.key] ?? s.was); return; } change(s, v); i.value = shape(v); rerun(); });
          } else i.addEventListener('input', () => change(s, s.kind === 'tel' ? i.value.replace(/\D/g, '').replace(/^0/, '62') : i.value.replace(s.was.includes('\n') ? /[ \t]+/g : /\s+/g, ' ').trim()));
          i.addEventListener('blur', () => { if (s.type !== 'hours' && !i.value.trim()) i.value = s.was; });
        }
        i.addEventListener('focus', () => reveal(s)); label.append(i); fields.append(label);
      }
    }
    $('#v_reset').hidden = !dirty();
  };
  const pick = (e) => {
    const d = vf.contentDocument, p = d.caretPositionFromPoint?.(e.clientX, e.clientY), n = p ? p.offsetNode : d.caretRangeFromPoint?.(e.clientX, e.clientY)?.startContainer;
    if (e.target.closest?.('a')) e.preventDefault();
    const under = d.elementsFromPoint(e.clientX, e.clientY), s = (n && e.target.contains(n) && mine().slots.find((i) => i.nodes.includes(n))) || mine().slots.find((i) => i.kind === 'img' && i.nodes.some((k) => under.includes(k)));
    if (s) { s.field.scrollIntoView({ block: 'center' }); s.field.focus({ preventScroll: true }); }
  };
  function editing(on) { open = on; panel.hidden = !on; box.classList.toggle('editing', on); $('#v_edit').textContent = t(on ? 'finish' : 'edit'); }
  $('#v_edit').addEventListener('click', async () => {
    if (open) { editing(false); if (dirty()) preview(); return; }
    editing(true); fields.textContent = ''; body.classList.remove('ready');
    if (!(await learn()) || !open) return;
    draw(); mine().slots.forEach((s) => { if (mine().edits[s.key] !== undefined) live(s); });
    if (Object.keys(mine().edits).some((k) => k.startsWith('fact:'))) rerun(); else ready();
  });
  $('#v_reset').addEventListener('click', () => { mine().slots.forEach((s) => change(s)); draw(); rerun(); say(t('undone')); });
  panel.addEventListener('submit', (e) => e.preventDefault());
  $('#v_down').addEventListener('click', () => { clearTimeout(later); links(); say(t('saved')); });
  $$('[data-w]').forEach((b) => b.addEventListener('click', () => size(b.dataset.w)));
  $('#v_prev').addEventListener('click', () => step(-1));
  $('#v_next').addEventListener('click', () => step(1));
  $('#v_copy').addEventListener('click', async () => { try { await source(seen); await navigator.clipboard.writeText(result()); say(t('html')); } catch { say(t('nohtml')); } });
  $('#v_close').addEventListener('click', () => box.close());
  box.addEventListener('keydown', (e) => { if (e.target.closest('.panel')) return; const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); step(n); } });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { goal = ''; editing(false); vf.contentWindow.location.replace('about:blank'); document.body.style.overflow = ''; $(`[data-view=${seen.id}]`)?.focus(); });

  // ── language ──
  const nodes = $$('[data-i18n]'), aria = $$('[data-i18n-aria]'), title = document.title;
  nodes.forEach((n) => { n.dataset.en = n.textContent; }); aria.forEach((n) => { n.dataset.en = n.getAttribute('aria-label'); });
  const setLang = (l) => {
    lang = l === 'id' ? 'id' : 'en'; const d = lang === 'id' ? dict.id : {};
    nodes.forEach((n) => { n.textContent = d[n.dataset.i18n] ?? n.dataset.en; });
    aria.forEach((n) => n.setAttribute('aria-label', d[n.dataset.i18nAria] ?? n.dataset.en));
    root.lang = lang; document.title = d._title || title;
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang)); cards();
  };
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); store.set('slopvax-lang', lang); }));
  setLang(params.get('lang') || store.get('slopvax-lang') || (navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en'));

  $('#mode').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; if (theme === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme; store.set('slopvax-theme', theme); skin(); });
  wear(list.find((x) => x.id === params.get('wear')) || list[0]);

  // ── before and after ──
  const stage = $('#stage'), range = $('#range');
  const scale = () => stage.style.setProperty('--scale', stage.clientWidth / 1280);
  new ResizeObserver(scale).observe(stage); scale();
  const set = (v) => { v = Math.max(0, Math.min(100, v)); stage.style.setProperty('--pos', v + '%'); range.value = v; };
  range.addEventListener('input', () => set(+range.value));
  const move = (e) => { const r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); move(e); range.focus({ preventScroll: true }); });
  stage.addEventListener('pointermove', (e) => { if (stage.hasPointerCapture(e.pointerId)) move(e); });
  set(50);

  // ── commands ──
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const el = $('#' + b.dataset.copy);
    try { await navigator.clipboard.writeText(el.textContent); say(t('copied')); } catch { getSelection().selectAllChildren(el); say(t('selected')); }
  }));
})();
