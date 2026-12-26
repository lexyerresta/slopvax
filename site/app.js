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
  const copyHtml = async (x) => {
    try { await navigator.clipboard.writeText(await (await fetch(file(x))).text()); say(t('html')); } catch { say(t('nohtml')); }
  };

  // ── cards ──
  let group = 'all';
  const shown = () => list.filter((x) => group === 'all' || x.group === group);
  const cards = () => {
    $('#sort').innerHTML = ['all', 'sell', 'show', 'local', 'tech'].map((g) => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${t(g)}</button>`).join('');
    $('#cards').innerHTML = shown().map((x) => `<li><button type="button" class="card" data-view="${x.id}">
      <span class="shot"><img src="shots/${x.id}.webp" width="1440" height="900" alt="" /><img src="shots/${x.id}-m.webp" width="390" height="844" loading="lazy" alt="" /></span>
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
    $('#v_open').href = $('#v_down').href = file(x); $('#v_down').download = x.id + '.html';
    $('#v_poster').src = `shots/${x.id}${phone.matches ? '-m' : ''}.webp`;
    vf.contentWindow.location.replace(new URL(file(x), location.href)); // keeps the Back button clean
  };
  const view = (x) => { document.body.style.overflow = 'hidden'; box.showModal(); size(1440); show(x); };
  const step = (n) => { const l = shown(); show(l[(l.indexOf(seen) + n + l.length) % l.length]); };
  vf.addEventListener('load', () => { if (seen && vf.contentWindow.location.pathname.includes(`/${seen.id}/`)) body.classList.add('ready'); });
  $$('[data-w]').forEach((b) => b.addEventListener('click', () => size(b.dataset.w)));
  $('#v_prev').addEventListener('click', () => step(-1));
  $('#v_next').addEventListener('click', () => step(1));
  $('#v_copy').addEventListener('click', () => copyHtml(seen));
  $('#v_close').addEventListener('click', () => box.close());
  box.addEventListener('keydown', (e) => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); step(n); } });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { vf.contentWindow.location.replace('about:blank'); document.body.style.overflow = ''; $(`[data-view=${seen.id}]`)?.focus(); });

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
