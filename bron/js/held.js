// De opening. Eén ding om naar te kijken: het bord. Typ er een naam op en de buurt reageert.
import { $, $$, klem, naam, rustig, schoonNaam } from './kern.js';
import { zetNaam } from './passen.js';

export default async function held(el) {
  const inp = $('.opbord input', el), verf = $('.opbord .verf', el), vak = $('.opbord', el), cta = $('[data-cta]', el), streep = $('.streep', el), bord = $('.s-bord', el), g = document.createElement('canvas').getContext('2d');
  await document.fonts.load('400 40px Mansalva', 'Noor').catch(() => {});

  // de naam zo groot mogelijk op de wolk, op één of twee regels
  function pas() {
    const w = vak.clientWidth, h = vak.clientHeight, n = inp.value.trim();
    const z = zetNaam(g, n || 'x', w * 0.96, h * 0.94, h * 0.62); verf.style.fontSize = `${z.px}px`; verf.replaceChildren(...(n ? z.regels : []).map((r) => { const s = document.createElement('span'); s.textContent = r; return s; }));
    g.font = '400 100px Mansalva, "Caveat Brush", cursive'; const br = g.measureText(inp.value || inp.placeholder).width;
    const px = Math.max(17, Math.min(h * 0.62, (w * 0.9 * 100) / Math.max(br, 1))); inp.style.fontSize = `${px}px`; streep.style.left = `${Math.max(0, (w - (br * px) / 100) / 2 - 7)}px`;
  }
  function knop() { const n = naam.get(); cta.textContent = n && n.length < 13 ? `Reserveer voor ${n}` : 'Reserveer een bord'; }
  let blij = false, tb;
  function juich() {
    if (!blij) { blij = true; el.classList.add('buren'); }
    bord.classList.remove('wiebel'); void bord.offsetWidth; bord.classList.add('wiebel');
    el.classList.remove('vlieg'); void el.offsetWidth; el.classList.add('vlieg'); clearTimeout(tb); tb = setTimeout(() => el.classList.remove('vlieg'), 7000);
  }
  const klaar = () => { const n = inp.value.trim(), nieuw = n !== naam.get(); inp.value = n; if (nieuw) naam.zet(n); pas(); vak.classList.toggle('vol', !!n); vak.classList.remove('bezig'); knop(); if (n && (nieuw || !blij)) { verf.classList.remove('schilder'); void verf.offsetWidth; verf.classList.add('schilder'); juich(); } };

  inp.value = naam.get(); pas(); knop(); if (inp.value) { vak.classList.add('vol'); el.classList.add('buren'); blij = true; }
  inp.addEventListener('focus', () => { vak.classList.add('bezig'); });
  inp.addEventListener('input', () => { const s = schoonNaam(inp.value); if (s !== inp.value) inp.value = s; pas(); });
  inp.addEventListener('blur', klaar);
  $('form', el).addEventListener('submit', (e) => { e.preventDefault(); inp.blur(); });
  new ResizeObserver(pas).observe(vak);
  vak.classList.add('klaar');

  // kat geeft een kopje
  $('.s-kat', el)?.addEventListener('click', (e) => { const k = e.currentTarget; k.classList.remove('hup'); void k.offsetWidth; k.classList.add('hup'); });

  // een beetje diepte met de muis; op een telefoon staat alles gewoon stil
  if (!rustig.matches && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const l = $$('[data-diep]', el); let x = 0, dx = 0, loopt = false;
    const lus = () => { x += (dx - x) * 0.08; l.forEach((n) => { n.style.translate = `${(x * +n.dataset.diep).toFixed(2)}px 0`; }); if (Math.abs(dx - x) > 0.002) requestAnimationFrame(lus); else loopt = false; };
    el.addEventListener('pointermove', (e) => { dx = klem(e.clientX / innerWidth, 0, 1) * 2 - 1; if (!loopt) { loopt = true; requestAnimationFrame(lus); } }, { passive: true });
  }
}
