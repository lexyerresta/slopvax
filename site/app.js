// SLOPVAX site: the inoculation stage, copy buttons, EN/ID. No dependencies.
(() => {
  // ── language ─────────────────────────
  const dict = window.SLOPVAX_I18N || { id: {}, en: {} };
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const ariaNodes = [...document.querySelectorAll('[data-i18n-aria]')];
  nodes.forEach((n) => { n.dataset.en = n.innerHTML; });
  ariaNodes.forEach((n) => { n.dataset.enAria = n.getAttribute('aria-label'); });
  const enTitle = document.title;
  let lang = 'en';
  const t = (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;

  const setLang = (l) => {
    lang = l === 'id' ? 'id' : 'en';
    const d = dict[lang] || {};
    nodes.forEach((n) => { n.innerHTML = lang === 'en' ? n.dataset.en : d[n.dataset.i18n] ?? n.dataset.en; });
    ariaNodes.forEach((n) => n.setAttribute('aria-label', lang === 'en' ? n.dataset.enAria : d[n.dataset.i18nAria] ?? n.dataset.enAria));
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? enTitle : d._title || enTitle;
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    try { localStorage.setItem('slopvax-lang', lang); } catch {}
  };
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let saved = null;
  try { saved = localStorage.getItem('slopvax-lang'); } catch {}
  const fromUrl = new URLSearchParams(location.search).get('lang');
  setLang(fromUrl || saved || ((navigator.language || '').toLowerCase().startsWith('id') ? 'id' : 'en'));

  // ── theme: dark by default (amber glass keeps light out), light on request ──
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const setTheme = (th) => {
    th = th === 'light' ? 'light' : 'dark';
    if (th === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
    meta.setAttribute('content', th === 'light' ? '#F6F4EF' : '#0F1012');
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === th)));
    try { localStorage.setItem('slopvax-theme', th); } catch {}
  };
  document.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.themeSet)));
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

  // ── inoculation stage ─────────────────────────
  const stage = document.getElementById('stage');
  const range = document.getElementById('range');
  const seal = document.getElementById("seal");

  // scale the 1280px-wide specimens to the stage width
  const fit = () => stage.style.setProperty('--scale', String(stage.clientWidth / 1280));
  new ResizeObserver(fit).observe(stage);
  fit();

  // the stamp lands only when the whole specimen is treated
  const set = (v) => {
    v = Math.max(0, Math.min(100, v));
    stage.style.setProperty('--pos', v + '%');
    range.value = String(v);
    seal.classList.toggle('is-on', v >= 98);
  };
  range.addEventListener('input', () => set(+range.value));

  // direct manipulation: the stage follows the pointer 1:1
  const fromPointer = (e) => {
    const r = stage.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  stage.addEventListener('pointerdown', (e) => {
    stage.setPointerCapture(e.pointerId);
    fromPointer(e);
    range.focus({ preventScroll: true });
  });
  stage.addEventListener('pointermove', (e) => { if (stage.hasPointerCapture(e.pointerId)) fromPointer(e); });
  set(+range.value);

  // ── copy buttons copy the real command and say so ─────────────────────────
  const toast = document.getElementById('toast');
  let timer;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  };
  document.querySelectorAll('.copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copy);
      try {
        await navigator.clipboard.writeText(el.textContent);
        say(t('toast_ok'));
      } catch {
        const sel = window.getSelection();
        const r = document.createRange();
        r.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(r);
        say(t('toast_sel'));
      }
    });
  });
})();
