// Van plank tot giraf: elke nieuwe foto wordt vrijgezaagd terwijl je scrolt, met zaagsel.
import { $, $$, klem, rustig } from './kern.js';

export default function verhaal(el) {
  const st = $$('.stapjes>li', el), fo = $$('.fotos img', el), zaag = $('.zaagje', el), cv = $('.lijst canvas', el), lijst = $('.lijst', el);
  fo.forEach((f) => { f.loading = 'eager'; });
  if (rustig.matches) { // geen beweging: de foto wisselt gewoon per stap
    zaag.remove(); cv.remove(); const wissel = () => { let n = 0; st.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.62) n = i; }); fo.forEach((f, i) => { f.style.visibility = i === n ? 'visible' : 'hidden'; f.style.clipPath = 'none'; }); };
    addEventListener('scroll', wissel, { passive: true }); wissel(); return;
  }
  const g = cv.getContext('2d'); let W, H, S, stof = [], loopt = false, vorigE = null;
  const maat = () => { const r = lijst.getBoundingClientRect(); W = lijst.clientWidth; H = lijst.clientHeight; S = Math.min(2, devicePixelRatio || 1); cv.width = (W + 120) * S; cv.height = (H + 120) * S; void r; };
  maat(); new ResizeObserver(() => { maat(); op(); }).observe(lijst);
  const golf = (y, k) => Math.sin(y * 7 + k * 2.1) * 0.035 + Math.sin(y * 17 + k) * 0.012;
  function op() {
    const m = innerHeight * (innerWidth < 900 ? 0.74 : 0.52); let act = 0;
    st.forEach((s, i) => { if (s.getBoundingClientRect().top < m) act = i; });
    st.forEach((s, i) => s.classList.toggle('aan', i === act));
    let randP = null;
    fo.forEach((f, i) => {
      if (!i) return;
      const r = st[i].getBoundingClientRect(), span = innerHeight * 0.34, p = klem((m + span * 0.55 - r.top) / span);
      if (p <= 0) { f.style.visibility = 'hidden'; return; } f.style.visibility = '';
      if (p >= 1) { f.style.clipPath = 'none'; return; }
      const x = -0.08 + p * 1.16; let c = '0 0,'; const pts = [];
      for (let k = 0; k <= 26; k++) { const y = k / 26, xx = x + golf(y, i); pts.push([xx, y]); c += `${(xx * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%,`; }
      f.style.clipPath = `polygon(${c}0 100%)`; randP = { pts, p, i };
    });
    if (randP) {
      const yy = klem(0.5 - Math.cos(randP.p * Math.PI) * 0.5), k = randP.pts[Math.round(yy * 26)], x = k[0] * W, y = yy * H;
      zaag.style.opacity = 1; zaag.style.transform = `translate(${x}px,${y}px) rotate(${Math.sin(randP.p * 60) * 1.6}deg)`;
      if (vorigE !== null && Math.abs(randP.p - vorigE) > 0.002) for (let n = 0; n < 7; n++) stof.push({ x: x + 60, y: y + 60, vx: (Math.random() - 0.2) * 4.2, vy: -Math.random() * 3.4, l: 1, s: 1.5 + Math.random() * 3.2, k: Math.random() > 0.5 ? '#ecd3ae' : '#d3ab7a' });
      vorigE = randP.p; lijn = randP.pts;
    } else { zaag.style.opacity = 0; vorigE = null; lijn = null; }
    if (!loopt) { loopt = true; requestAnimationFrame(teken); }
  }
  let lijn = null;
  function teken() {
    g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W + 120, H + 120);
    if (lijn) { const pad = () => { g.beginPath(); lijn.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](klem(x, 0, 1) * W + 60, y * H + 60)); }; g.lineJoin = 'round'; pad(); g.lineWidth = 9; g.strokeStyle = '#e6cca6'; g.stroke(); pad(); g.lineWidth = 3; g.strokeStyle = '#a97e52'; g.stroke(); }
    stof = stof.filter((s) => s.l > 0);
    stof.forEach((s) => { s.vy += 0.24; s.x += s.vx; s.y += s.vy; s.l -= 0.022; g.globalAlpha = klem(s.l * 1.4); g.fillStyle = s.k; g.fillRect(s.x, s.y, s.s, s.s * 0.7); }); g.globalAlpha = 1;
    if (stof.length) requestAnimationFrame(teken); else loopt = false;
  }
  addEventListener('scroll', op, { passive: true }); op();
}
