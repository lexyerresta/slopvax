// SLOPVAX site: pick a template and the page wears it. No dependencies.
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
  const cards = () => {
    $('#sort').innerHTML = ['all', 'sell', 'show', 'local', 'tech'].map((g) => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${t(g)}</button>`).join('');
    $('#cards').innerHTML = list.filter((x) => group === 'all' || x.group === group).map((x) => `<li>
      <button type="button" class="shot" data-view="${x.id}" aria-label="${t('preview')} ${x.name}"><img src="shots/${x.id}.webp" width="1440" height="900" loading="lazy" alt="" /><img src="shots/${x.id}-m.webp" width="390" height="844" loading="lazy" alt="" /></button>
      <div class="meta"><h3>${x.name}</h3><span>${x.kind[lang]}</span><p>${x.does[lang]}</p>
      <div class="do"><button type="button" data-view="${x.id}">${t('preview')}</button><button type="button" data-html="${x.id}">${t('copyhtml')}</button><a href="${file(x)}" download="${x.id}.html">${t('download')}</a></div></div></li>`).join('');
  };
  $('#sort').addEventListener('click', (e) => { const g = e.target.dataset.g; if (g) { group = g; cards(); $(`[data-g=${g}]`).focus({ preventScroll: true }); } });
  $('#cards').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view],[data-html]'); if (!b) return;
    const x = list.find((i) => i.id === (b.dataset.view || b.dataset.html));
    if (b.dataset.view) view(x); else copyHtml(x);
  });

  // ── wearing a template ──
  const vars = ['--bg', '--panel', '--ink', '--quiet', '--rule', '--accent', '--on'];
  const skin = () => {
    worn[theme].forEach((c, i) => root.style.setProperty(vars[i], c));
    $('meta[name="theme-color"]').content = worn[theme][0];
  };
  $('#tabs').innerHTML = list.map((x) => `<button type="button" data-id="${x.id}"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path fill="${x.dark[1]}" d="M0 0h30v30H0z"/><path fill="${x.dark[2]}" d="M0 0h15v15H0z"/><path fill="${x.dark[5]}" d="M15 15h15v15H15z"/></svg>${x.name}</button>`).join('');
  const live = $('#live'), frame = $('#frame'), poster = $('#poster'), phone = matchMedia('(max-width: 760px)');
  const fit = () => live.style.setProperty('--fit', live.clientWidth / (phone.matches ? 390 : 1440));
  new ResizeObserver(fit).observe(live); fit();
  const play = (on) => { live.classList.toggle('on', on); $('#done').hidden = !on; frame.tabIndex = on ? 0 : -1; if (on) frame.focus(); };
  const wear = (x, focus) => {
    worn = x; play(false); skin();
    live.classList.remove('ready');
    poster.src = `shots/${x.id}${phone.matches ? '-m' : ''}.webp`;
    frame.src = file(x);
    $('#cmd1').textContent = `npx github:lexyerresta/slopvax new ${x.id} my-site`;
    $$('#tabs button').forEach((b) => { const me = b.dataset.id === x.id; b.setAttribute('aria-pressed', me); if (me && focus) $('#tabs').scrollTo({ left: b.offsetLeft - $('#tabs').offsetLeft - 40 }); });
  };
  frame.addEventListener('load', () => { if (frame.getAttribute('src')) live.classList.add('ready'); });
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) wear(list.find((x) => x.id === b.dataset.id), true); });
  $('#touch').addEventListener('click', () => play(true));
  $('#done').addEventListener('click', () => { play(false); $('#touch').focus(); });

  // ── viewer ──
  const box = $('#viewer'), vf = $('#v_frame');
  const size = (w) => { box.style.setProperty('--w', w ? w + 'px' : '100%'); $$('[data-w]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.w === w)); };
  function view(x) { seen = x; $('#v_name').textContent = x.name; $('#v_open').href = file(x); vf.src = file(x); size(''); box.showModal(); document.body.style.overflow = 'hidden'; }
  $$('[data-w]').forEach((b) => b.addEventListener('click', () => size(b.dataset.w)));
  $('#v_copy').addEventListener('click', () => copyHtml(seen));
  $('#v_close').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { vf.src = 'about:blank'; document.body.style.overflow = ''; });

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
