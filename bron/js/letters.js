// Slinger met letters: een touw dat echt hangt en meebeweegt met je muis of vinger.
import { $, klem, naam, rustig } from './kern.js';
export default async function letters(el) {
  const cv = $('canvas', el), g = cv.getContext('2d'); let W, H, S, rijen = [], muis = { x: -999, y: -999, vx: 0, vy: 0 }, loopt = false, zicht = false, stil = 0;
  await document.fonts.load('40px Mansalva', 'WELKOM').catch(() => {});
  function maak() {
    W = el.clientWidth; H = el.clientHeight; S = Math.min(2, devicePixelRatio || 1); cv.width = W * S; cv.height = H * S;
    const vlak = (getComputedStyle(el.closest('.blok') || el).backgroundColor.match(/[\d.]+/g) || []).map(Number), licht = vlak.length > 2 && vlak[2] > 215 && vlak[0] > 235, KL = ['#EF7D2D', licht ? '#BFDCC4' : '#FBF7F0', '#F9B51E', '#EBB3CE'];
    const n = (naam.get() || el.dataset.leeg || 'kleintje').toUpperCase(), wd = [...'WELKOM'], nm = [...n]; rijen = [wd, nm].map((l, r) => {
      const maat = Math.min(H * 0.235, (W * 0.94) / (l.length + 1.2)), seg = Math.max(18, l.length * 3), br = Math.min(W * 0.98, maat * (l.length + 1.6)), x0 = (W - br) / 2, y0 = r ? H * 0.49 : H * 0.03, L = (br * 1.03) / seg, p = [];
      for (let i = 0; i <= seg; i++) { const t = i / seg; p.push({ x: x0 + br * t, y: y0 + Math.sin(t * Math.PI) * br * 0.12, px: x0 + br * t, py: y0 + Math.sin(t * Math.PI) * br * 0.12, vast: i === 0 || i === seg }); }
      const vl = l.map((c, i) => ({ c, t: (i + 0.8) / (l.length + 0.6), a: 0, va: 0, k: KL[(i + r) % 4] })); return { p, L, vl, maat, x0, br, y0 };
    });
  }
  const wind = () => Math.sin(performance.now() * 0.0011) * 0.02;
  function stap() {
    let e = 0;
    rijen.forEach((r) => {
      r.p.forEach((q) => { if (q.vast) return; const vx = (q.x - q.px) * 0.985, vy = (q.y - q.py) * 0.985; q.px = q.x; q.py = q.y; q.x += vx + wind(); q.y += vy + 0.32; const dx = q.x - muis.x, dy = q.y - muis.y, d = Math.hypot(dx, dy); if (d < 90) { const f = (1 - d / 90); q.x += klem(muis.vx, -14, 14) * f * 0.35; q.y += klem(muis.vy, -14, 14) * f * 0.35; } e += Math.abs(vx) + Math.abs(vy); });
      for (let k = 0; k < 9; k++) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - r.L) / d / 2; if (!a.vast) { a.x += dx * f * (b.vast ? 2 : 1); a.y += dy * f * (b.vast ? 2 : 1); } if (!b.vast) { b.x -= dx * f * (a.vast ? 2 : 1); b.y -= dy * f * (a.vast ? 2 : 1); } }
      r.vl.forEach((v) => { const i = v.t * (r.p.length - 1), k = Math.floor(i), q = r.p[k]; const ax = q.x - q.px; v.va += -v.a * 0.045 - ax * 0.012 + wind() * 0.05; v.va *= 0.94; v.a = klem(v.a + v.va, -0.9, 0.9); });
    }); muis.vx *= 0.8; muis.vy *= 0.8; return e;
  }
  function teken() {
    g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H);
    const nacht = document.documentElement.hasAttribute('data-nacht');
    rijen.forEach((r) => {
      g.beginPath(); r.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, q.y)); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = nacht ? '#cbb8a4' : '#3A2A23'; g.stroke();
      r.vl.forEach((v) => {
        const i = v.t * (r.p.length - 1), k = Math.min(r.p.length - 2, Math.floor(i)), f = i - k, a = r.p[k], b = r.p[k + 1], x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, m = r.maat;
        g.save(); g.translate(x, y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x) * 0.85 + v.a);
        const pad = (o) => { g.beginPath(); g.moveTo(-m * 0.45 + o, o); g.lineTo(m * 0.45 + o, o * 1.4); g.lineTo(o, m * 1.02 + o); g.closePath(); };
        g.lineJoin = 'round'; pad(m * 0.045); g.fillStyle = g.strokeStyle = '#a97e52'; g.lineWidth = m * 0.05; g.fill(); g.stroke(); pad(m * 0.022); g.fillStyle = g.strokeStyle = '#e6cca6'; g.fill(); g.stroke(); pad(0); g.fillStyle = g.strokeStyle = nacht ? { '#EF7D2D': '#d9813f', '#FBF7F0': '#cbb8a4', '#BFDCC4': '#8fb09a', '#F9B51E': '#c98f2c', '#EBB3CE': '#b98aa2' }[v.k] : v.k; g.fill(); g.stroke();
        g.fillStyle = '#3A2A23'; g.font = `${m * 0.52}px Mansalva`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v.c, 0, m * 0.31); g.restore();
      });
    });
  }
  function lus() { if (!zicht) { loopt = false; return; } const e = stap(); teken(); stil = e < 0.4 ? stil + 1 : 0; requestAnimationFrame(lus); }
  const start = () => { if (!loopt && zicht && !rustig.matches) { loopt = true; requestAnimationFrame(lus); } };
  maak(); for (let i = 0; i < 160; i++) stap(); teken();
  new ResizeObserver(() => { if (el.clientWidth !== W || el.clientHeight !== H) { maak(); for (let i = 0; i < 120; i++) stap(); teken(); } }).observe(el);
  let eerst = true; naam.bij(() => { if (eerst) { eerst = false; return; } maak(); for (let i = 0; i < 60; i++) stap(); teken(); });
  new IntersectionObserver(([e]) => { zicht = e.isIntersecting; start(); }).observe(el);
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (muis.x > -900) { muis.vx = x - muis.x; muis.vy = y - muis.y; } muis.x = x; muis.y = y; }, { passive: true });
  el.addEventListener('pointerleave', () => { muis.x = -999; });
}
