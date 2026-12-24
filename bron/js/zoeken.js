import { $, $$ } from './kern.js';
export default function zoeken(el) {
  const i = $('input', el), d = $$('details', el), g = $$('[data-groep]', el), leeg = $('[data-leeg]', el); const n = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  i.addEventListener('input', () => { const w = n(i.value).split(/\s+/).filter((x) => x.length > 1); let t = 0; d.forEach((x) => { const h = n(x.textContent), ok = w.every((k) => h.includes(k)); x.hidden = !ok; if (ok) t++; }); g.forEach((x) => { x.hidden = !$$('details', x).some((y) => !y.hidden); }); leeg.hidden = t > 0; });
  if (location.hash) { const x = document.getElementById(location.hash.slice(1)); if (x?.tagName === 'DETAILS') { x.open = true; x.scrollIntoView({ block: 'center' }); } }
}
