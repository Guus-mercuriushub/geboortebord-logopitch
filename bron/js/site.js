// Start op elke pagina: kopbalk, nachtstand, slinger bovenaan, en laadt onderdelen pas als ze in beeld komen.
import { $, $$, C, geheugen, klem, naam, rustig, toast } from './kern.js';

const html = document.documentElement;
if (rustig.matches) html.classList.add('stilstand');

/* nachtvoeding-stand */
const nachtKnoppen = $$('[data-lamp]');
export function nacht(aan, bewaar = true) {
  html.toggleAttribute('data-nacht', aan);
  nachtKnoppen.forEach((k) => { k.setAttribute('aria-pressed', aan); $('span', k).textContent = aan ? 'Zet de nachtstand uit' : k.dataset.t; });
  $('meta[name=theme-color]')?.setAttribute('content', aan ? '#33241f' : '#B9DEE8');
  if (bewaar) geheugen.zet('nacht', aan);
  dispatchEvent(new CustomEvent('gbn:nacht', { detail: aan }));
}
nacht(html.hasAttribute('data-nacht'), false);
nachtKnoppen.forEach((k) => k.addEventListener('click', () => {
  const aan = !html.hasAttribute('data-nacht'); nacht(aan);
  toast(aan ? 'Nachtstand aan: zacht licht, geen fel wit' : 'Goedemorgen');
}));
const uur = new Date().getHours();
if ((uur >= 23 || uur < 6) && geheugen.lees('nacht') === null && !sessionStorageKan('nachttip')) setTimeout(() => toast('Nachtvoeding? In het menu vind je de nachtstand'), 2600);
function sessionStorageKan(k) { try { const h = sessionStorage.getItem(k); sessionStorage.setItem(k, 1); return h; } catch { return true; } }

/* kopbalk schuift weg als je leest en komt terug als je omhoog gaat; op de telefoon komt onderaan de reserveerknop */
const kop = $('.kopbalk'), balk = $('.regelbalk'); let vorig = scrollY, slotZicht = false, typt = false;
function scroll() {
  const y = Math.max(0, scrollY);
  if (kop) { kop.classList.toggle('vast', y > 30); if (Math.abs(y - vorig) > 8) { kop.classList.toggle('weg', y > vorig && y > 260 && !kop.contains(document.activeElement)); vorig = y; } }
  balk?.classList.toggle('zie', y > innerHeight * 0.75 && !slotZicht && !typt);
}
if (balk) {
  const o = new IntersectionObserver((es) => { es.forEach((e) => { e.target.zichtbaar = e.isIntersecting; }); slotZicht = $$('.slot,.voet').some((e) => e.zichtbaar); scroll(); }); $$('.slot,.voet').forEach((e) => o.observe(e));
  addEventListener('focusin', (e) => { typt = e.target.matches('input,textarea,select'); scroll(); }); addEventListener('focusout', () => { typt = false; });
}
addEventListener('scroll', scroll, { passive: true }); scroll();

/* menu als wegwijzer */
const menu = $('.wegwijs'), mk = $('.menuknop');
if (menu && mk) {
  const zet = (open) => { menu.classList.toggle('open', open); mk.setAttribute('aria-expanded', open); html.classList.toggle('opslot', open); menu.inert = !open; (open ? $('.sluit', menu) : mk).focus(); };
  menu.inert = true; mk.addEventListener('click', () => zet(true)); $('.sluit', menu).addEventListener('click', () => zet(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) zet(false); });
}

/* naam overal invullen */
naam.bij((n) => $$('[data-naam]').forEach((el) => { el.textContent = n || el.dataset.naam; }));

/* giraf gluurt boven het gras */
const gl = $('.gluur');
if (gl) { const img = $('img', gl); if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { const r = gl.getBoundingClientRect(); if (r.top > innerHeight) return; img.style.rotate = klem((e.clientX - r.left - r.width / 2) / innerWidth, -1, 1) * 14 + 'deg'; }, { passive: true }); gl.addEventListener('click', () => { gl.classList.toggle('hoi'); toast('Hoi!'); }); }

/* onderdelen laden als ze (bijna) in beeld zijn */
const ONDERDELEN = {
  held: () => import('./held.js'), verhaal: () => import('./verhaal.js'), verfspel: () => import('./verfspel.js'), planner: () => import('./planner.js'),
  rekenen: () => import('./rekenen.js'), chat: () => import('./chat.js'), kaart: () => import('./kaart.js'), stemmen: () => import('./stemmen.js'),
  letters: () => import('./letters.js'), samen: () => import('./samen.js'), hint: () => import('./hint.js'), bordmaker: () => import('./bordmaker.js'),
  reserveren: () => import('./reserveren.js'), geboren: () => import('./geboren.js'), contact: () => import('./contact.js'), zoeken: () => import('./zoeken.js'), plank: () => import('./plank.js'), beheer: () => import('./beheer.js'),
};
const kijk = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { kijk.unobserve(e.target); start(e.target); } }), { rootMargin: '500px 0px' });
function start(el) { ONDERDELEN[el.dataset.deel]?.().then((m) => m.default(el)).catch((e) => console.error(el.dataset.deel, e)); }
$$('[data-deel]').forEach((el) => (el.dataset.direct !== undefined ? start(el) : kijk.observe(el)));
if (C.sb) window.gbn = { naam };
