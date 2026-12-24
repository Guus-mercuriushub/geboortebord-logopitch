// Start op elke pagina: kopbalk, nachtstand, slinger bovenaan, en laadt onderdelen pas als ze in beeld komen.
import { $, $$, C, geheugen, klem, naam, rustig, toast } from './kern.js';

const html = document.documentElement;
if (rustig.matches) html.classList.add('stilstand');

/* nachtvoeding-stand */
const nachtKnoppen = $$('[data-lamp]');
export function nacht(aan, bewaar = true) {
  html.toggleAttribute('data-nacht', aan);
  nachtKnoppen.forEach((k) => { k.setAttribute('aria-pressed', aan); });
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
if ((uur >= 23 || uur < 6) && geheugen.lees('nacht') === null && !sessionStorageKan('nachttip')) setTimeout(() => toast('Nachtvoeding? Trek aan het lampje voor zacht licht'), 2600);
function sessionStorageKan(k) { try { const h = sessionStorage.getItem(k); sessionStorage.setItem(k, 1); return h; } catch { return true; } }

/* slinger die zich ophangt terwijl je leest */
const vg = $('.voortgang'), kop = $('.kopbalk');
let vlaggen = [];
function slinger() {
  if (!vg) return;
  const W = innerWidth, n = Math.max(8, Math.round(W / 92)), hang = 9; let p = '', d = 'M0 3';
  for (let i = 0; i < n; i++) { const x0 = (i / n) * W, x1 = ((i + 1) / n) * W; d += `Q${(x0 + x1) / 2} ${3 + hang} ${x1} 3`;
    [0.28, 0.72].forEach((t, k) => { const x = x0 + (x1 - x0) * t, y = 3 + 2 * t * (1 - t) * hang, s = W < 700 ? 6 : 7.5; p += `<path d="M${x - s} ${y}h${s * 2}l${-s} ${s * 2.3}z" fill="${(i * 2 + k) % 2 ? '#2E8550' : '#EF7D2D'}" style="transform-origin:${x}px ${y}px;transform:scaleY(0);transition:transform .5s cubic-bezier(.34,1.56,.64,1)"/>`; }); }
  vg.innerHTML = `<svg viewBox="0 0 ${W} 34" preserveAspectRatio="none" aria-hidden="true">${p}<path d="${d}" fill="none" stroke="#a97e52" stroke-width="2" class="t"/></svg>`;
  vlaggen = $$('path[fill]', vg).filter((x) => x.getAttribute('fill') !== 'none'); hangt = -1; scroll();
}
let hangt = -1, vorig = scrollY;
function scroll() {
  const y = scrollY, h = html.scrollHeight - innerHeight, n = Math.max(1, Math.round(klem(h > 0 ? y / h : 1) * vlaggen.length));
  if (n !== hangt) { vlaggen.forEach((v, i) => { v.style.transform = i < n ? 'none' : 'scaleY(0)'; }); hangt = n; }
  if (kop) { kop.classList.toggle('vast', y > 40); if (Math.abs(y - vorig) > 6) { kop.classList.toggle('weg', y > vorig && y > 340 && !kop.contains(document.activeElement)); vorig = y; } }
}
addEventListener('scroll', scroll, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(slinger, 150); });
slinger();

/* menu als wegwijzer */
const menu = $('.wegwijs'), mk = $('.menuknop');
if (menu && mk) {
  const zet = (open) => { menu.classList.toggle('open', open); mk.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; menu.inert = !open; (open ? $('.sluit', menu) : mk).focus(); };
  menu.inert = true; mk.addEventListener('click', () => zet(true)); $('.sluit', menu).addEventListener('click', () => zet(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) zet(false); });
}

/* naam overal invullen */
naam.bij((n) => $$('[data-naam]').forEach((el) => { el.textContent = n || el.dataset.naam; }));

/* giraf gluurt boven het gras */
const gl = $('.gluur');
if (gl) { const img = $('img', gl); addEventListener('pointermove', (e) => { const r = gl.getBoundingClientRect(); if (r.top > innerHeight) return; img.style.rotate = klem((e.clientX - r.left - r.width / 2) / innerWidth, -1, 1) * 14 + 'deg'; }, { passive: true }); gl.addEventListener('click', () => { gl.classList.toggle('hoi'); toast('Hoi!'); }); }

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
