// pandul.fr : comportements de la page. Une seule boucle d'animation, qui s'arrête quand rien ne bouge.
// Le contenu reste complet et lisible sans ce script.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const wide = () => window.innerWidth >= 960;
const base = document.querySelector('script[data-base]')?.dataset.base || '/assets/';
// la version de site.js (?v=…) suit les modules chargés après coup, pour qu'un navigateur ne garde pas d'anciennes couleurs en cache
const VER = new URL(import.meta.url).search;

// Textes écrits par le script, dans la langue de la page (<html lang>) ; le reste vient de _data/i18n/.
const EN = html.lang === 'en';
const T = EN ? {
  copied: 'Address copied.', copyFail: 'Copy failed: the text is selected, copy it by hand.',
  kinds: { tutoriel: 'tutorial', article: 'article', formation: 'course', podcast: 'podcast episode', production: 'video', interview: 'interview', documentation: 'documentation', script: 'video script' },
  portrait: 'Portrait of Loïc Morel',
  count: (n, q) => (n === 1 ? '1 piece' : `${n} pieces`) + (q ? ` for "${q}"` : ''),
  q: (s) => `"${s}"`,
} : {
  copied: 'Adresse copiée.', copyFail: 'Copie impossible\u00a0: le texte est sélectionné, copiez-le à la main.',
  kinds: { tutoriel: 'tutoriel', article: 'article', formation: 'formation', podcast: 'épisode de podcast', production: 'vidéo', interview: 'interview', documentation: 'documentation', script: 'script de vidéo' },
  portrait: 'Portrait de Loïc Morel',
  count: (n, q) => (n <= 1 ? `${n}\u00a0contenu` : `${n}\u00a0contenus`) + (q ? ` pour \u00ab\u00a0${q}\u00a0\u00bb` : ''),
  q: (s) => `\u00ab\u00a0${s}\u00a0\u00bb`,
};

/* ---------- Boucle ---------- */
const frames = new Set();
let running = false, last = 0;
const scroll = { y: window.scrollY, vy: 0, lastY: window.scrollY };
function kick() {
  if (running || document.hidden) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
function frame(now) {
  // le premier « now » d'un rafraîchissement peut précéder l'instant du kick : jamais de pas négatif ;
  // sur une machine lente, l'animation saute des images au lieu de ralentir (les ressorts découpent eux-mêmes un pas long)
  const dt = Math.max(0, Math.min(0.25, (now - last) / 1000 || 0.016));
  last = now;
  if (lenis) lenis.raf(now);
  scroll.vy = scroll.vy * 0.85 + (scroll.y - scroll.lastY) * 0.15;
  scroll.lastY = scroll.y;
  let again = Math.abs(scroll.vy) > 0.05 || (lenis && lenis.isScrolling);
  // une animation en erreur ne doit pas arrêter les autres
  for (const fn of frames) { try { if (fn(dt, now)) again = true; } catch (e) { frames.delete(fn); } }
  if (again && !document.hidden) requestAnimationFrame(frame);
  else running = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

let lenis = null;
function onScroll() { scroll.y = lenis ? lenis.scroll : window.scrollY; kick(); }
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', kick, { passive: true });
// Lenis retient le défilement natif et n'avance que dans la boucle : un cran de molette la relance, même au repos
window.addEventListener('wheel', kick, { passive: true });

/* ---------- Défilement doux (ordinateur à souris seulement) ---------- */
function barHeight() { return wide() ? 64 : 56; }
function scrollToTarget(el) {
  if (!el) return;
  // un titre pas encore apparu est décalé par son animation d'entrée (translateY) : on vise sa place finale
  const ty = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform).m42 || 0;
  // une section a déjà son propre blanc en tête, plus haut que la barre : elle se cale sur le haut de l'écran, comme au doigt
  const top = el.matches('main > section') ? 0 : barHeight() + 8;
  const extra = el.id === 'contact' ? contactExtra(el) : 0;
  if (lenis) { lenis.scrollTo(el, { offset: extra - top - ty, duration: 1.2 }); kick(); }
  else if (extra) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + extra, behavior: reduce ? 'auto' : 'smooth' });
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
// Écran bas : Contact descend assez pour montrer l'adresse et le bouton qui la copie. Si le portrait posé au-dessus du titre
// devait y perdre le haut du visage, la page passe le portrait : il se montre entier ou pas du tout.
function contactExtra(el) {
  const y = (s) => $(s, el).getBoundingClientRect();
  const top = el.getBoundingClientRect().top;
  const extra = Math.max(0, y('.contact-copy').bottom - top + 24 - window.innerHeight);
  const photo = y('.contact-photo'), title = y('.contact-title');
  const cut = photo.bottom <= title.top + 1 && extra > photo.top - top;
  return cut ? Math.max(extra, photo.bottom - top + 4) : extra;
}
function initLenis() {
  if (!fine || reduce) { if (!reduce) html.style.scrollBehavior = 'smooth'; return; }
  const s = document.createElement('script');
  s.src = base + 'js/vendor/lenis.min.js';
  s.onload = () => {
    if (!window.Lenis) return;
    lenis = new window.Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', onScroll);
    kick();
  };
  document.head.appendChild(s);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const url = new URL(a.href, location.href);
  if (url.pathname !== location.pathname || !url.hash) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  jump(target);
  history.pushState(null, '', url.hash);
});
function jump(target) {
  const menu = $('#menu');
  if (menu && menu.open) menu.close('jump');
  scrollToTarget(target);
  // le focus suit le saut : sans lui, Tab repart du lien quitté et non de la section atteinte
  if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}
// « Me contacter » ouvre la messagerie. Sur un ordinateur qui n'en a pas, le clic ne donnait rien :
// la page descend en même temps jusqu'à Contact, où l'adresse se lit et se copie.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="mailto:"]');
  const contact = $('#contact');
  if (!a || !contact || contact.contains(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
  setTimeout(() => jump(contact), 60);
});

/* Formations, au téléphone : au clavier, la carte atteinte vient se caler au bord.
   Sans cela, l'aimantation ramène la rangée en arrière et le focus reste sur une carte à moitié sortie. */
document.addEventListener('focusin', (e) => {
  const card = e.target.closest('.courses li');
  const row = card?.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth + 1 || !e.target.matches(':focus-visible')) return;
  row.scrollTo({ left: card.offsetLeft - row.firstElementChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
});

/* ---------- Barre : se cache en descendant, prend la couleur du champ survolé, trait de la section en cours ---------- */
let barY = 0;
function initBar() {
  const bar = $('[data-bar]');
  if (!bar) return;
  barY = scroll.y;
  const heroName = $('.hero-name');
  const darkFields = $$('.clients, .works, .contact, .foot');
  const theme = $('meta[name="theme-color"]');
  const color = (n) => getComputedStyle(html).getPropertyValue(n).trim();
  let field = '';
  frames.add(() => {
    const y = scroll.y;
    if (heroName) bar.classList.toggle('is-top', heroName.getBoundingClientRect().bottom > barHeight());
    bar.classList.toggle('is-scrolled', y > 8);
    const menuOpen = $('#menu')?.open;
    const h = barHeight();
    const dark = darkFields.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 0 && r.bottom > h * 0.6; });
    bar.classList.toggle('is-dark', dark);
    // la barre du navigateur (téléphone) suit la même couleur, et celle du menu quand il est ouvert
    const now = dark || menuOpen ? '--ink' : '--paper';
    if (now !== field && theme) { field = now; theme.content = color(now); }
    if (!menuOpen) {
      if (y > 240 && y > barY + 4) bar.classList.add('is-hidden');
      else if (y < barY - 4 || y < 120) bar.classList.remove('is-hidden');
    }
    html.classList.toggle('bar-shown', !bar.classList.contains('is-hidden'));
    barY = y;
    return false;
  });
  const nav = $('.bar-nav', bar), mark = $('.bar-mark', bar);
  if (!nav || !mark) return;
  const links = new Map($$('a[data-nav]', nav).map((a) => [a.dataset.nav, a]));
  const place = (id) => {
    const a = links.get(id);
    if (!a) { mark.style.setProperty('--w', 0); return; }
    mark.style.setProperty('--x', a.offsetLeft + 'px');
    mark.style.setProperty('--w', a.offsetWidth / 100);
  };
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) place(en.target.id);
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main > section[id]').forEach((s) => io.observe(s));
}

/* ---------- Index des métiers : surligne celui qu'on lit ---------- */
function initTradesIndex() {
  const links = $$('[data-index]');
  const trades = $$('.trade[aria-labelledby]');
  if (!links.length || !trades.length) return;
  const tabs = $('.trades-tabs');
  const index = $('.trades-index');
  const list = $('.trades-list');
  let cur = '';
  // le métier lu est le dernier dont le titre a passé la ligne de lecture :
  // juste sous la barre d'onglets au doigt, au milieu de l'écran sinon (comme le panneau des métiers)
  // un onglet touché s'allume tout de suite, et le reste pendant que la page glisse jusqu'à son métier
  let lockUntil = 0;
  links.forEach((a) => a.addEventListener('click', () => {
    cur = a.dataset.index; lockUntil = performance.now() + 4000;
    links.forEach((b) => b.classList.toggle('is-current', b.dataset.index === cur));
  }));
  const update = () => {
    // au doigt, la ligne de lecture est sous les onglets, et jamais au-dessus de l'endroit où s'arrête un titre visé (scroll-margin-top)
    const stop = parseFloat(getComputedStyle(trades[0].querySelector('h3')).scrollMarginTop) || 0;
    const line = tabs && tabs.offsetParent !== null ? Math.max(tabs.getBoundingClientRect().bottom + 12, stop + 8) : window.innerHeight * 0.5;
    let id = trades[0].getAttribute('aria-labelledby');
    for (const t of trades) if (t.getBoundingClientRect().top <= line) id = t.getAttribute('aria-labelledby');
    // trait de progression le long de l'index : la part des trois métiers déjà lue
    if (index) {
      const a = trades[0].getBoundingClientRect().top, b = trades[trades.length - 1].getBoundingClientRect().bottom;
      index.style.setProperty('--tp', clamp((line - a) / Math.max(1, b - a)).toFixed(3));
    }
    // au doigt, les onglets s'effacent une fois les trois métiers lus (ils ne restent pas collés au-dessus de « Projets »)
    if (tabs && list) tabs.classList.toggle('is-past', list.getBoundingClientRect().bottom < line + 40);
    if (id === cur || performance.now() < lockUntil) return;
    cur = id;
    links.forEach((a) => a.classList.toggle('is-current', a.dataset.index === id));
  };
  let raf = 0, settle = 0;
  // le verrou de l'onglet touché tombe quand le défilement s'arrête (250 ms sans mouvement), au plus tard après 4 s
  window.addEventListener('scroll', () => { if (lockUntil) { clearTimeout(settle); settle = setTimeout(() => { lockUntil = 0; update(); }, 250); } }, { passive: true });
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* ---------- Menu téléphone ---------- */
function initMenu() {
  const menu = $('#menu');
  const open = $('[data-menu-open]');
  if (!menu || !open || typeof menu.showModal !== 'function') return;
  open.addEventListener('click', () => { menu.returnValue = ''; menu.showModal(); open.setAttribute('aria-expanded', 'true'); kick(); });
  $('[data-menu-close]', menu)?.addEventListener('click', () => menu.close());
  // fermé par un lien du menu, le focus est déjà parti vers la section visée : il ne revient pas sur le bouton
  menu.addEventListener('close', () => { open.setAttribute('aria-expanded', 'false'); if (menu.returnValue !== 'jump') open.focus(); kick(); });
  open.setAttribute('aria-expanded', 'false');
}

/* ---------- Entrées de section ---------- */
function initReveal() {
  const els = $$('[data-reveal]');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  // un store ne s'ouvre pas sur un cadre vide : il attend l'image, 2,5 s au plus
  const show = (el) => {
    const img = el.dataset.reveal === 'wipe' ? $('img', el) : null;
    const open = () => el.classList.add('is-in');
    if (!img) { open(); return; }
    img.loading = 'eager';
    Promise.race([img.decode(), new Promise((done) => setTimeout(done, 2500))]).then(open, open);
  };
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      // une rangée qui défile de côté entre d'un bloc : ses cartes hors de l'écran n'attendent pas d'y être glissées
      const row = en.target.parentElement;
      const side = row && row.scrollWidth > row.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(row).overflowX);
      for (const el of side ? $$(':scope > [data-reveal]', row) : [en.target]) { show(el); io.unobserve(el); }
    }
  }); // dès le premier pixel : un bloc déjà à l'écran ne reste pas vide en attendant la suite du défilement
  els.forEach((e) => io.observe(e));
}

/* ---------- Boutons magnétiques ---------- */
function initMagnetic() {
  if (!fine || reduce) return;
  $$('[data-magnetic]').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.setProperty('--mx', clamp(dx * 0.22, -8, 8).toFixed(2) + 'px');
      b.style.setProperty('--my', clamp(dy * 0.3, -6, 6).toFixed(2) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
}

/* ---------- Copier l'adresse et la clé minisign ---------- */
// Copie : l'API du presse-papiers, ou l'ancienne méthode quand la page n'est pas servie en https (aperçu local).
async function copyText(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
  const ta = document.createElement('textarea'), avant = document.activeElement;
  ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  avant?.focus({ preventScroll: true }); // le champ de copie prenait le focus : il revient au bouton
  if (!ok) throw new Error('copy');
}
function initCopy() {
  const status = $('[data-copy-status]');
  $$('[data-copy]').forEach((btn) => {
    btn.hidden = false;
    btn.classList.add('can-copy');
    // le texte qui change : le libellé du bouton, ou son repère [data-copy-text] (bloc de la clé)
    const out = $('[data-copy-text]', btn) || btn;
    const label = out.textContent;
    let timer;
    btn.addEventListener('click', async () => {
      let msg;
      try { await copyText(btn.dataset.copy); msg = btn.dataset.copyLabel || T.copied; btn.classList.add('is-copied'); }
      catch (e) {
        msg = btn.dataset.copyLabel ? (EN ? 'Selected' : 'Sélectionnée') : T.copyFail;
        const target = btn.closest('.contact') ? $('.contact-mail a') : $('code', btn);
        if (target) { const r = document.createRange(); r.selectNodeContents(target); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
      }
      if (btn.dataset.copyLabel) out.textContent = msg; else if (status) status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { btn.classList.remove('is-copied'); if (btn.dataset.copyLabel) out.textContent = label; else if (status) status.textContent = ''; }, 2400);
    });
  });
}

/* ---------- Titre « Ils me font confiance » : les deux moitiés se croisent, sans jamais sortir de l'écran ---------- */
function initSlides() {
  const parts = $$('.slide');
  if (!parts.length || reduce) return;
  const title = parts[0].parentElement;
  let prev = -1;
  frames.add(() => {
    const r = title.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.bottom < -100 || r.top > vh + 100) return false;
    const p = clamp((vh * 0.98 - r.top) / (vh * 0.62));
    if (Math.abs(p - prev) < 0.001) return false;
    prev = p;
    const e = 1 - Math.pow(1 - p, 3);
    const off = (1 - e) * window.innerWidth * 0.16;
    for (const s of parts) {
      const dir = Number(s.dataset.slide);
      // la place libre du côté où la moitié s'écarte : le mot entier reste lisible
      const room = dir > 0 ? title.clientWidth - s.offsetLeft - s.offsetWidth : s.offsetLeft;
      s.style.setProperty('--sx', (dir * Math.min(off, Math.max(0, room))).toFixed(1) + 'px');
    }
    return false;
  });
}

/* ---------- Index des contenus publiés ---------- */
// La liste entière est écrite dans la page ; le script ajoute la recherche, les filtres et la pagination.
const KINDS = T.kinds;
let works = null;
// la recherche ignore accents, ligatures, casse et forme de l'apostrophe : « nœud » trouve « noeud »,
// l'apostrophe courbe d'un téléphone trouve la droite, « plan b » trouve « Plan ₿ »
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/₿/g, 'b').replace(/[\u2018\u2019]/g, "'").replace(/[\u00a0\u202f]/g, ' ');
// un titre et ses mots trouvés, chacun dans un <mark> ; les positions se lisent dans le texte replié puis reviennent au titre
function markWords(el, title, words) {
  let f = '';
  const at = [];
  for (let i = 0; i < title.length; i++) for (const ch of fold(title[i])) { f += ch; at.push(i); }
  const on = new Array(title.length).fill(false);
  for (const w of words) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + 1)) for (let k = at[i]; k <= at[i + w.length - 1]; k++) on[k] = true;
  const out = [];
  for (let i = 0; i < title.length;) {
    let j = i;
    while (j < title.length && on[j] === on[i]) j++;
    const part = title.slice(i, j);
    if (on[i]) { const m = document.createElement('mark'); m.textContent = part; out.push(m); } else out.push(part);
    i = j;
  }
  el.replaceChildren(...out);
}
function initWorks() {
  const root = $('[data-works]');
  if (!root) return;
  const sel = $('[data-works-src]', root);
  const groups = sel ? $$('option', sel).slice(1).map((o) => o.textContent.replace(/\s*\(\d+\)\s*$/, '').trim()) : [];
  const items = $$('.wi', root).map((li) => {
    const a = li.firstElementChild;
    const el = $('.wi-title', a);
    const t = el.textContent.trim();
    const g = Number(li.dataset.g);
    return { t, u: a.href, k: li.dataset.k, g, f: fold(t + ' ' + (groups[g] || '')), li, el, other: el.lang !== '', marked: false };
  });
  // le portrait en lignes lit les titres ici
  works = { items, groups };
  const tools = $('[data-works-tools]', root);
  if (!items.length || !tools) return;
  const q = $('[data-works-q]', root), status = $('[data-works-status]', root);
  const empty = $('[data-works-empty]', root), more = $('[data-works-more]', root), reset = $('[data-works-reset]', root);
  const toggles = $$('.toggle', tools);
  tools.hidden = false;
  root.classList.add('is-live');

  const PAGE = wide() ? 12 : 8;
  let shown = PAGE, type = '', src = '', query = '', matches = items;
  const apply = (animate) => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const types = type ? type.split(' ') : null;
    matches = items.filter((it) => (!types || types.includes(it.k)) && (src === '' || it.g === Number(src)) && words.every((w) => it.f.includes(w)));
    const visible = new Set(matches.slice(0, shown));
    let i = 0;
    for (const it of items) {
      const on = visible.has(it);
      it.li.hidden = !on;
      if (on && words.length) { markWords(it.el, it.t, words); it.marked = true; }
      else if (it.marked) { it.el.textContent = it.t; it.marked = false; }
      if (on && animate && !reduce) {
        // chaque ligne entre l'une après l'autre, les douze premières seulement
        it.li.style.setProperty('--i', String(Math.min(i++, 12)));
        it.li.classList.toggle('is-enter', false);
        void it.li.offsetWidth;
        it.li.classList.toggle('is-enter', true);
      }
    }
    const n = matches.length;
    empty.hidden = n > 0;
    const rest = n - shown;
    more.hidden = rest <= 0;
    if (rest > 0) more.textContent = more.dataset.label.replace('%n', String(Math.min(rest, PAGE * 2)));
    status.textContent = T.count(n, query.trim());
  };
  const restart = () => { shown = PAGE; apply(true); };

  let timer = 0;
  // le bouton « Effacer » n'apparaît que champ rempli, à la place de la touche « / »
  const clear = $('[data-works-clear]', root), field = q.closest('.field');
  const filled = () => { const on = q.value !== ''; if (clear) clear.hidden = !on; field?.classList.toggle('is-filled', on); };
  const wipe = () => { q.value = ''; query = ''; filled(); restart(); };
  q.addEventListener('input', () => { filled(); clearTimeout(timer); timer = setTimeout(() => { query = q.value; restart(); }, 120); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && q.value) { e.preventDefault(); wipe(); }
  });
  clear?.addEventListener('click', () => { wipe(); q.focus(); });
  // « / » place le curseur dans la recherche quand l'index est à l'écran
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = document.activeElement;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    const r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    e.preventDefault();
    q.focus();
  });
  sel.addEventListener('change', () => { src = sel.value; restart(); });
  toggles.forEach((b) => b.addEventListener('click', () => {
    toggles.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    type = b.dataset.type;
    restart();
  }));
  more.addEventListener('click', () => {
    const from = shown;
    shown += PAGE * 2;
    apply(false);
    // le focus passe au premier contenu ajouté : le clavier reprend là où la liste s'est allongée
    const next = matches[from];
    if (next) next.li.firstElementChild.focus({ preventScroll: true });
  });
  reset.addEventListener('click', () => {
    q.value = ''; query = ''; src = ''; sel.value = ''; type = '';
    filled();
    toggles.forEach((o, i) => o.setAttribute('aria-pressed', String(i === 0)));
    restart();
    q.focus();
  });
  // retour arrière : le navigateur peut rendre le mot tapé, la liste le suit
  query = q.value;
  filled();
  apply(false);
}

/* ---------- Dictionnaire : une autre définition ---------- */
let letterStage = null;
let letterFigure = null;
// déplace la page sans que la barre le prenne pour un geste du visiteur
function shift(dy) {
  if (!dy) return;
  window.scrollBy({ top: dy, behavior: 'instant' });
  scroll.y = scroll.lastY = barY = window.scrollY;
}
function initDict() {
  const box = $('[data-dict]');
  if (!box) return;
  const btn = $('[data-dict-next]', box);
  const term = $('[data-dict-term]', box), text = $('[data-dict-text]', box), link = $('[data-dict-link]', box);
  const letterEl = $('[data-dict-letter]');
  let defs = null, current = term.textContent.trim();
  const load = async () => {
    if (defs) return defs;
    const res = await fetch(box.dataset.src, { credentials: 'same-origin' });
    defs = await res.json();
    return defs;
  };
  // la dernière définition vue, d'une visite à l'autre, pour ne pas la reprendre
  const KEY = 'pandul-dict-vue';
  let seen = null;
  try { seen = localStorage.getItem(KEY); } catch (e) { /* stockage refusé : tirage sans mémoire */ }
  // une définition au hasard : jamais celle déjà affichée ni la dernière vue, d'une autre lettre si possible
  // filet : une formule perdue à l'extraction laisse une espace avant le point ou la virgule (« l'ensemble des tels que . ») ;
  // _scripts/definitions-extraits.py réécrit désormais les formules, ce filtre ne devrait plus rien écarter
  // les titres du dictionnaire sont en capitales : « OP_RETURN - 0X6A », « DB.LOG » y perdent leur notation exacte
  const sound = (d) => !/\s[.,](\s|$)/.test(d.d) && !/\b0X\d|\w\.[A-Z]{2,}/.test(d.t);
  const drawn = new Set([current]);
  const pick = (all) => {
    // aucune définition ne revient avant que toutes soient passées
    let list = all.filter((d) => sound(d) && !drawn.has(d.t));
    // celles qui tiennent entières passent avant celles que l'extrait coupe en pleine phrase
    const whole = list.filter((d) => !d.d.endsWith('…'));
    if (whole.length) list = whole;
    if (!list.length) { drawn.clear(); list = all.filter(sound); }
    const curLetter = current.charAt(0);
    let d = null;
    for (let tries = 0; tries < 16; tries++) {
      d = list[Math.floor(Math.random() * list.length)];
      if (d.t === current || d.s === seen) continue;
      if (d.t.charAt(0) !== curLetter || tries > 10) break;
    }
    return d;
  };
  // pose la définition ; « animate » : fondu du texte et lettre qui se redessine
  const show = (d, animate) => {
    current = d.t; seen = d.s; drawn.add(d.t);
    try { localStorage.setItem(KEY, d.s); } catch (e) { /* idem */ }
    const apply = () => {
      const h0 = box.offsetHeight, b0 = btn.getBoundingClientRect().top;
      const url = `${box.dataset.base}/${d.s}/`;
      // espaces insécables à l'intérieur des guillemets : « et » ne restent jamais seuls en bout de ligne
      const nbsp = (s) => s.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/\.\.\.$/, '…');
      term.textContent = nbsp(d.t); term.href = url; link.href = url;
      // les variables d'une formule arrivent en <i>…</i> : posées en nœuds, jamais en innerHTML
      text.replaceChildren(...nbsp(d.d).split(/<i>(.*?)<\/i>/).map((part, k) => {
        if (k % 2 === 0) return document.createTextNode(part);
        const i = document.createElement('i');
        i.textContent = part;
        return i;
      }));
      // la légende et la lettre changent avec le texte, pas avant lui
      if (letterEl) letterEl.textContent = letter;
      if (capL) capL.textContent = letter;
      if (capT) capT.textContent = d.t;
      box.classList.remove('is-changing');
      const h1 = box.offsetHeight;
      // au téléphone le cadre épouse la définition : la page rattrape ce que la légende et la définition ont gagné,
      // et « Une autre définition » ne bouge pas d'un appui à l'autre
      if (animate && !wide()) { shift(btn.getBoundingClientRect().top - b0); return; }
      if (animate && !reduce && Math.abs(h1 - h0) > 1) {
        box.style.overflow = 'hidden';
        box.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
          .finished.finally(() => { box.style.overflow = ''; });
      }
    };
    const letter = d.t.charAt(0);
    const capL = $('[data-dict-caption-letter]'), capT = $('[data-dict-caption-term]');
    if (animate && !reduce) { box.classList.add('is-changing'); setTimeout(apply, 220); } else apply();
    if (letterStage && letterFigure) { letterStage.morphTo(letterFigure(letter), false, animate && !reduce ? 1100 : 200); kick(); }
  };
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    if (btn.getAttribute('aria-disabled') === 'true') return;
    btn.setAttribute('aria-disabled', 'true');
    let list;
    try { list = await load(); } catch (e) { btn.removeAttribute('aria-disabled'); return; }
    show(pick(list), true);
    setTimeout(() => btn.removeAttribute('aria-disabled'), reduce ? 0 : 420);
  });
  // À chaque visite, une définition tirée au hasard dès le démarrage du script : la liste (10 ko) arrive
  // en général avant que le panneau de la lettre ne se dessine, qui part alors de la bonne lettre.
  // D'ici là, le terme, le texte et la légende restent masqués (CSS : html.js .defn:not(.is-drawn)), puis apparaissent
  // en fondu ; sans JavaScript, ou si la liste ne vient pas, la définition écrite dans la page reste.
  const veil = [box, $('.dict-caption')].filter(Boolean);
  const reveal = () => veil.forEach((el) => el.classList.add('is-drawn'));
  const safety = setTimeout(reveal, 2500);
  load().then((list) => show(pick(list), false)).catch(() => {}).finally(() => { clearTimeout(safety); requestAnimationFrame(reveal); });
}

/* ---------- Ce que je fais : une page de lignes par métier (chargée à l'approche) ---------- */
function initTradeStages() {
  const sec = $('#activites');
  if (!sec || !sec.querySelector('canvas[data-trade-canvas]')) return;
  new IntersectionObserver((en, io) => {
    if (!en[0].isIntersecting) return;
    io.disconnect();
    import('./trades.js' + VER).then((m) => m.initTrades({ frames, kick, reduce })).catch(() => {});
  }, { rootMargin: '900px 0px' }).observe(sec); // la section suit les clients : plus tôt, son script partirait avec le premier écran
}

/* ---------- Chiffres qui se comptent au défilement ---------- */
function initCount() {
  const box = $('[data-count]');
  if (!box || reduce) return;
  const nums = $$('dt', box).map((dt) => ({ dt, n: parseInt(dt.textContent, 10) || 0 }));
  // le lecteur d'écran lit le chiffre final, jamais un chiffre en cours de comptage
  nums.forEach((x) => { x.dt.setAttribute('aria-label', String(x.n)); x.dt.textContent = '0'; });
  // le comptage part quand les chiffres arrivent dans l'écran et finit toujours sur la vraie valeur
  new IntersectionObserver((en, io) => {
    if (!en[0].isIntersecting) return;
    io.disconnect();
    const t0 = performance.now();
    const tick = (t) => {
      const k = clamp((t - t0) / 900);
      const e = 1 - Math.pow(1 - k, 3);
      nums.forEach((x) => { x.dt.textContent = String(Math.round(x.n * e)); });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.6 }).observe(box);
}

/* ---------- Titres en lignes : lisibles dès le bas de l'écran, leurs lignes se ferment au défilement ---------- */
function initLineReveal() {
  const els = $$('.line-reveal');
  if (!els.length || reduce) return;
  html.classList.add('lines-on');
  const last = new Map();
  frames.add(() => {
    const vh = window.innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      // le mot se lit dès qu'il entre dans l'écran : les lignes sont déjà pleines aux trois quarts, puis se ferment
      // (l'adresse ferme la page et ne monte jamais au milieu de l'écran : elle finit dès le bas)
      const p = clamp((vh * 0.96 - r.top) / (vh * (el.matches('.contact-mail a') ? 0.14 : 0.3)));
      const f = 0.74 + 0.26 * p;
      if (Math.abs((last.get(el) ?? -1) - f) < 0.002) continue;
      last.set(el, f);
      el.style.setProperty('--fill', f.toFixed(3));
      // titre fini : plus de masque, donc plus de filet de raccord entre deux bandes
      el.classList.toggle('is-full', f > 0.995);
    }
    return false;
  });
}

/* ---------- Panneaux de lignes ---------- */
// Sans WebGL : le portrait redevient la photo (bichromie encre), la lettre et le nom restent en texte plein.
function staticStage(el) {
  el.classList.add('is-static');
  if (el.dataset.stage === 'portrait' && !el.querySelector('img.stage-fallback')) {
    const img = new Image();
    img.className = 'stage-fallback';
    img.alt = T.portrait;
    img.width = 800; img.height = 1000;
    img.src = base + 'img/lignes/portrait-encre.webp';
    el.querySelector('.stage-box').prepend(img);
  }
}

async function initStages() {
  const els = $$('.stage[data-stage]');
  if (!els.length) return;
  const mod = await import('./lines.js' + VER);
  if (!mod.webglAvailable()) { els.forEach(staticStage); return; }
  const { LineStage, portraitCanvas, textCanvas, spring } = mod;
  try {
    await Promise.all([document.fonts.load('860 100px "Mona Sans"'), document.fonts.load('500 16px Literata')]);
  } catch (e) { /* les polices de repli suffisent */ }

  const stages = [];
  for (const el of els) {
    const kind = el.dataset.stage;
    let st = null;
    if (kind === 'portrait') {
      const img = new Image();
      img.src = base + 'img/lignes/portrait-figure.webp';
      try { await img.decode(); } catch (e) { staticStage(el); continue; }
      // chaque mot garde l'indice de son titre, pour retrouver le titre sous le curseur
      const items = works ? works.items : [{ t: 'Bitcoin', u: '#', g: 0, k: '' }];
      const words = items.flatMap((it, ti) => it.t.split(/[ \t\n]+/).filter(Boolean).map((w) => ({ w, ti })));
      st = new LineStage(el, {
        figure: (w, h) => ({ canvas: portraitCanvas(img, w, h, { bg: '#9e9e9e', crop: w < 600 ? [0.17, -0.015, 0.63, 0.805] : [0.146, -0.024, 0.68, 0.832] }), invert: true }),
        words, pitch: [5.5, 4.6], thick: [0.06, 0.86], lensR: [44, 34], lensShape: [3.4, 1], mag: 2.6, vignette: 1, drawn: reduce, drawK: 7, drawC: 5.3,
      });
      st.items = items;
      st.kind = 'portrait';
    } else if (kind === 'letter') {
      const getLetter = () => ($('[data-dict-letter]')?.textContent || 'B').trim().charAt(0);
      letterFigure = (letter) => textCanvas([letter], st.w, st.h, { fill: 0.82, heightFill: 0.84 }).canvas;
      st = new LineStage(el, {
        figure: (w, h) => ({ canvas: textCanvas([getLetter()], w, h, { fill: 0.82, heightFill: 0.84 }).canvas }),
        pitch: [7, 5], thick: [0.1, 0.82], lensR: [140, 96], mag: 1.9, drawn: reduce, drawK: 10, drawC: 6.3,
      });
      st.kind = 'letter';
      letterStage = st;
    } else if (kind === 'code') {
      // page introuvable : « 404 » en lignes, chaque chiffre réagit seul au curseur ou au doigt
      const txt = $('[data-stage-text]', el).textContent.trim();
      st = new LineStage(el, {
        figure: (w, h, s) => {
          const r = textCanvas([txt], w, h, { fill: 0.8, heightFill: 0.72 });
          s.letters = r.letters;
          return { canvas: r.canvas };
        },
        letters: true, pitch: [7, 5], thick: [0.1, 0.82], lensR: [0, 0], mag: 1, drawn: reduce, drawK: 10, drawC: 6.3,
      });
      st.kind = 'code';
    }
    if (st) { st.near = false; stages.push(st); bindStage(st, spring); }
  }

  // Un contexte WebGL par panneau (trois au plus), créé à l'approche de l'écran ;
  // hors écran, le panneau garde sa dernière image et ne dessine plus.
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const st = stages.find((s) => s.el === en.target);
      if (!st) continue;
      st.near = en.isIntersecting;
      if (st.near && !st.gl && !st.failed) {
        if (!st.init()) { st.failed = true; staticStage(st.el); continue; }
        st.drawTarget = 1;
        kick();
      }
    }
  }, { rootMargin: '90% 0px 90% 0px' });
  stages.forEach((s) => io.observe(s.el));

  const ro = new ResizeObserver(() => { stages.forEach((s) => s.gl && s.resize()); kick(); });
  stages.forEach((s) => ro.observe(s.box));

  frames.add((dt, now) => {
    let any = false;
    for (const st of stages) {
      if (!st.gl || !st.near) continue;
      const r = st.box.getBoundingClientRect();
      const vh = window.innerHeight;
      const visible = r.bottom > 0 && r.top < vh;
      if (st.kind === 'portrait') {
        // le portrait se défait seulement quand il sort par le haut de l'écran
        const f = reduce ? 0 : Math.pow(clamp((barHeight() - r.top) / (r.height * 0.85 + 1)), 1.2);
        if (Math.abs(f - st.flat) > 0.001) { st.flat = f; st.dirty = true; }
        const wv = reduce ? 0 : clamp(Math.abs(scroll.vy) * 0.03, 0, 1);
        st.wave += (wv - st.wave) * 0.12;
        // le portrait tracé, la loupe passe d'elle-même sur deux titres, une seule fois et seulement en haut de page
        if (st.tour && st.draw.v > 0.94 && visible) { const go = st.tour; st.tour = null; if (f < 0.05) go(); }
      } else if (st.letters) {
        // une fois tracés, une vague passe sur les caractères, un par un
        if (!st.swept && !reduce && st.draw.v > 0.97 && visible) {
          st.swept = true;
          st.letters.forEach((L, i) => {
            setTimeout(() => { L.target = 1; kick(); }, 120 + i * 140);
            setTimeout(() => { if (!L.hover) { L.target = 0; kick(); } }, 120 + i * 140 + 320);
          });
        }
        let mv = false;
        for (const L of st.letters) mv = spring(L.s, L.target, dt, 210, 11) || mv;
        if (mv || st.ampMoving) st.writeAmp(st.letters);
        st.ampMoving = mv;
        if (mv) any = true;
      }
      const moving = st.step(dt, now);
      if (visible && (moving || st.dirty)) st.render(now);
      if (moving) any = true;
    }
    return any;
  });
  kick();
}

// Où poser la loupe toute seule : près de chaque repère, un titre entier sur sa ligne, qui tient dans la loupe,
// dans la langue de la page si possible, et jamais deux fois le même client. Un article ou une formation passe devant
// un tutoriel, souvent titré du seul nom d'un logiciel.
const TOUR_KIND = { article: 0, formation: 0, documentation: 40, tutoriel: 90 };
function tourStops(st) {
  const room = (st.small ? st.o.lensR[1] : st.o.lensR[0]) * st.o.lensShape[0] * 2 / st.o.mag - 8;
  const used = new Set(), stops = [];
  // les cheveux, puis la barbe : la loupe ne cache pas le regard
  for (const [fx, fy] of [[0.5, 0.2], [0.5, 0.78]]) {
    const x = st.w * fx, row = Math.round((st.h * fy) / st.pitch);
    let best = null;
    for (let r = row - 9; r <= row + 9; r++) {
      for (const g of st.rowSegs[r] || []) {
        const it = st.items[g.ti], len = g.x1 - g.x0, mid = (g.x0 + g.x1) / 2;
        if (!it || used.has(it.g) || len > room || len < room * 0.4) continue;
        const cut = [...(st.rowSegs[r - 1] || []), ...(st.rowSegs[r + 1] || [])].some((o) => o.ti === g.ti);
        const cost = Math.abs(mid - x) + Math.abs(r - row) * 5 + (cut ? 400 : 0) + (it.other ? 200 : 0) + (TOUR_KIND[it.k] ?? 120);
        if (!best || cost < best.cost) best = { cost, g: it.g, x: mid, y: (r + 0.5) * st.pitch };
      }
    }
    if (best) { used.add(best.g); stops.push(best); }
  }
  return stops;
}

// Souris et doigt sur un panneau.
function bindStage(st, spring) {
  const box = st.box;
  const pos = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let release;
  const lensOn = (p) => { st.mouse.x = p.x; st.mouse.y = p.y; st.lensTarget = 1; clearTimeout(release); kick(); };

  // Portrait : la ligne sous le curseur est surlignée, son titre s'affiche sous le panneau.
  let reader = null;
  if (st.kind === 'portrait') {
    const cap = st.el.querySelector('.stage-caption');
    const def = cap && cap.querySelector('.stage-default'), cur = cap && cap.querySelector('.stage-current');
    const tEl = cap && cap.querySelector('[data-stage-title]'), mEl = cap && cap.querySelector('[data-stage-meta]');
    let shown = -1;
    reader = {
      at(p) {
        const hit = st.titleAt(p.x, p.y);
        const ti = hit ? hit.ti : -1;
        if (ti === shown) return;
        shown = ti;
        st.highlight(hit ? hit.ti : null, hit ? hit.row : 0);
        if (!cap) return;
        if (ti < 0) { cur.hidden = true; def.hidden = false; box.style.cursor = ''; return; }
        const it = st.items[ti];
        tEl.textContent = it.t; tEl.href = it.u;
        mEl.textContent = `${works.groups[it.g]}, ${KINDS[it.k] || it.k}`;
        def.hidden = true; cur.hidden = false;
        box.style.cursor = 'pointer';
        kick();
      },
      clear() { if (shown !== -1) { shown = -1; st.highlight(null); if (cur) { cur.hidden = true; def.hidden = false; } box.style.cursor = ''; kick(); } },
      url() { return shown >= 0 ? st.items[shown].u : null; },
    };
  }

  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lensOn(pos(e)); });
  const pickLetter = (p) => {
    if (!st.letters) return;
    const rows = st.ampRows || 1;
    const row = Math.min(rows - 1, Math.floor((p.y / st.h) * rows));
    const L = st.letters.find((l) => l.row === row && p.x >= l.x0 && p.x <= l.x1) || null;
    st.letters.forEach((l) => { l.hover = l === L; l.target = l === L ? 1 : 0; });
  };
  const show = (p) => { lensOn(p); if (reader) reader.at(p); pickLetter(p); };
  // au doigt : rien pendant qu'on fait défiler la page ; la loupe vient sur un toucher bref ou un glissé horizontal
  let touch = null;
  box.addEventListener('pointermove', (e) => {
    const p = pos(e);
    if (e.pointerType === 'mouse') { show(p); return; }
    if (!touch) return;
    if (!touch.scrub) {
      const dx = Math.abs(p.x - touch.x), dy = Math.abs(p.y - touch.y);
      if (dx > 10 && dx > dy * 1.4) { touch.scrub = true; st.mx.v = p.x; st.my.v = p.y; }
      else return;
    }
    show(p);
  });
  const leave = () => {
    st.lensTarget = 0;
    if (st.letters) st.letters.forEach((l) => { l.target = 0; });
    kick();
  };
  box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { leave(); if (reader) reader.clear(); } });
  box.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (e.pointerType === 'mouse') { show(p); if (!reduce && !st.letters) st.tap(p.x, p.y); return; }
    touch = { x: p.x, y: p.y, t: performance.now(), scrub: false };
  });
  // au clic de souris, on ouvre le titre surligné
  box.addEventListener('click', (e) => {
    if (!reader || e.pointerType === 'touch') return;
    const u = reader.url();
    if (u && matchMedia('(hover: hover)').matches) location.href = u;
  });
  const up = (e) => {
    if (e.pointerType === 'mouse') return;
    const p = pos(e);
    if (touch && !touch.scrub && performance.now() - touch.t < 600 && Math.hypot(p.x - touch.x, p.y - touch.y) < 12) {
      st.mx.v = p.x; st.my.v = p.y;
      show(p);
      if (!reduce && !st.letters) st.tap(p.x, p.y);
    }
    touch = null;
    clearTimeout(release);
    release = setTimeout(leave, 2200);
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', () => { touch = null; leave(); });

  // Le portrait montre lui-même qu'il se lit : la loupe s'arrête sur deux titres (moins de 4 s en tout), puis s'efface.
  // Tout geste sur le portrait, un défilement ou une touche l'interrompt ; rien sous « mouvement réduit »,
  // ni au doigt ou sur un petit panneau : la loupe y couvrirait le visage dès l'arrivée.
  if (!reader || reduce || !fine || !wide()) return;
  const cap = st.el.querySelector('.stage-caption');
  const timers = [];
  let state = 'wait'; // wait, on, done
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stop = (e) => {
    if (state === 'done' || (e && e.type === 'scroll' && window.scrollY < 60)) return;
    const was = state;
    state = 'done'; st.tour = null;
    timers.forEach(clearTimeout);
    ['pointerenter', 'pointerdown'].forEach((t) => box.removeEventListener(t, stop, true));
    ['scroll', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
    // la souris qui arrive garde la loupe ; sinon elle se referme
    if (was === 'on' && !(e && e.type.startsWith('pointer'))) { leave(); reader.clear(); }
    setTimeout(() => cap?.setAttribute('aria-live', 'polite'), 300);
  };
  ['pointerenter', 'pointerdown'].forEach((t) => box.addEventListener(t, stop, true));
  ['scroll', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }));
  st.tour = () => {
    const stops = state === 'wait' ? tourStops(st) : [];
    if (!stops.length) { stop(); return; }
    state = 'on';
    // un lecteur d'écran n'annonce pas ces deux titres : personne ne les a demandés
    cap?.setAttribute('aria-live', 'off');
    stops.forEach((s, i) => {
      later(() => lensOn(s), i * 1750);
      later(() => reader.at(s), i * 1750 + (i ? 320 : 120));
    });
    later(() => stop(), stops.length * 1750);
  };
}

/* ---------- Sélecteur de langue : le curseur glisse, puis la page change de langue au même endroit ---------- */
function initLang() {
  $$('[data-lang]').forEach((sw) => {
    $$('.lang-opt', sw).forEach((a) => a.addEventListener('click', (e) => {
      if (a.hasAttribute('aria-current') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      // la section lue suit dans l'autre langue (les deux pages ont les mêmes ancres)
      let sec = null;
      $$('main > section[id]').forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) sec = s; });
      const url = new URL(a.href, location.href);
      if (sec && sec.id !== 'accueil') {
        url.hash = sec.id;
        // et l'endroit lu dans la section : la part déjà défilée, reprise à l'arrivée
        const r = sec.getBoundingClientRect();
        try { sessionStorage.setItem('pandul-lang', JSON.stringify({ id: sec.id, p: clamp(-r.top / Math.max(1, r.height)) })); } catch (err) { /* stockage refusé : la section suffit */ }
      }
      $$('[data-lang]').forEach((o) => { o.dataset.lang = a.hreflang; });
      setTimeout(() => { location.href = url.href; }, reduce ? 0 : 420);
    }));
  });
}

// À l'arrivée dans l'autre langue : reprendre l'endroit lu dans la section.
function restoreLangSpot() {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem('pandul-lang') || 'null'); sessionStorage.removeItem('pandul-lang'); } catch (err) { return; }
  const sec = s && location.hash === '#' + s.id ? document.getElementById(s.id) : null;
  if (!sec || !(s.p > 0)) return;
  const top = sec.getBoundingClientRect().top + window.scrollY + s.p * sec.offsetHeight;
  if (lenis) lenis.scrollTo(top, { immediate: true }); else window.scrollTo(0, top);
}
// Retour arrière depuis l'autre langue (page restaurée telle quelle) : le curseur revient sur la langue de la page.
window.addEventListener('pageshow', (e) => { if (e.persisted) $$('[data-lang]').forEach((o) => { o.dataset.lang = html.lang; }); });

/* ---------- Démarrage ---------- */
initLang();
initBar();
initMenu();
initTradesIndex();
initReveal();
initMagnetic();
initCopy();
initSlides();
initWorks();
initDict();
initCount();
initTradeStages();
initLineReveal();
initLenis();
kick();
// les panneaux partent dès la première image affichée, sans attendre la fin du chargement
requestAnimationFrame(() => setTimeout(() => initStages().catch(() => $$('.stage[data-stage]').forEach(staticStage)), 0));
const onLoaded = () => requestAnimationFrame(restoreLangSpot);
if (document.readyState === 'complete') onLoaded();
else window.addEventListener('load', onLoaded, { once: true });
