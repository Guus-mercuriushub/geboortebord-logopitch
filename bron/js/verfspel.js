// Verf de giraf zelf: de foto van het gegronde bord ligt boven, met de kwast haal je de geverfde foto tevoorschijn.
import { $, klem, naam, rustig } from './kern.js';

const laad = (src) => new Promise((ok, mis) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mis; i.src = src; });
export default async function verfspel(el) {
  const ez = $('.ezel', el), cv = $('canvas', el), kw = $('.kwast', el), meter = $('.verfmeter', el), begin = $('[data-begin]', el), klaarK = $('[data-klaar]', el), tekst = $('[data-status]', el);
  const [grond, verf] = await Promise.all([laad('/assets/beeld/giraf-grond.webp'), laad('/assets/beeld/giraf-rand.webp')]);
  const W = 760, H = 934; cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), mask = document.createElement('canvas'), tmp = document.createElement('canvas'); mask.width = tmp.width = W; mask.height = tmp.height = H;
  const m = mask.getContext('2d', { willReadFrequently: true }), t = tmp.getContext('2d');
  let af = false, bezig = false, laatst = null, teller = 0; const raak = matchMedia('(pointer: coarse)').matches;

  function teken() { g.clearRect(0, 0, W, H); g.drawImage(grond, 0, 0, W, H); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(mask, 0, 0); t.globalCompositeOperation = 'source-in'; t.drawImage(verf, 0, 0, W, H); g.drawImage(tmp, 0, 0); }
  function haal(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), hoek = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; m.strokeStyle = '#000'; m.lineCap = 'round';
    for (let i = -7; i <= 7; i++) { const o = i * 5.4, r = Math.sin(i * 12.9 + a.x * 0.02) * 3; m.lineWidth = 5 + (Math.abs(i) < 6 ? 4 : 0) + Math.random() * 2; m.beginPath(); m.moveTo(a.x + Math.cos(hoek) * o + r, a.y + Math.sin(hoek) * o); m.lineTo(b.x + Math.cos(hoek) * o + r, b.y + Math.sin(hoek) * o); m.stroke(); }
    return d;
  }
  const PT = []; for (let y = 40; y < 500; y += 22) for (let x = 190; x < 560; x += 22) PT.push([x, y]);
  // alleen punten tellen die echt op de giraf liggen
  const proef = document.createElement('canvas'); proef.width = W; proef.height = H; const pg = proef.getContext('2d', { willReadFrequently: true }); pg.drawImage(verf, 0, 0, W, H);
  const data = pg.getImageData(0, 0, W, H).data, echt = PT.filter(([x, y]) => { const i = (y * W + x) * 4; return data[i + 3] > 200 && !(data[i] > 215 && data[i + 1] > 210 && data[i + 2] > 190); });
  function meet() { const d = m.getImageData(0, 0, W, 520).data; const n = echt.filter(([x, y]) => d[(y * W + x) * 4 + 3] > 60).length / echt.length; meter.style.setProperty('--p', klem(n / 0.86)); if (n > 0.86 && !af) maakAf(); return n; }
  function maakAf() {
    if (af) return; af = true; ez.classList.remove('bezig'); let k = 0; const van = { x: 120, y: 20 };
    const stap = () => { k++; for (let i = 0; i < 3; i++) { const y = van.y + (k * 3 + i) * 15; haal({ x: 150, y }, { x: 610, y: y + 8 }); } teken(); if (k < 13 && !rustig.matches) requestAnimationFrame(stap); else { m.fillRect(0, 0, W, H); teken(); klaar(); } }; stap();
  }
  function klaar() { ez.classList.add('af'); meter.style.setProperty('--p', 1); meter.setAttribute('aria-valuenow', 100); tekst.textContent = naam.get() ? `Klaar! ${naam.get()} staat er al op.` : 'Klaar! Nu alleen nog een naam.'; begin.hidden = true; klaarK.textContent = 'Nog een keer verven'; kw.style.opacity = 0; }
  function opnieuw() { af = false; m.clearRect(0, 0, W, H); teken(); ez.classList.remove('af'); meter.style.setProperty('--p', 0); tekst.textContent = 'De giraf is gegrond. Pak de kwast maar.'; begin.hidden = !raak; klaarK.textContent = 'Maken jullie het maar af'; rust(); }
  const punt = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, px: e.clientX - r.left, py: e.clientY - r.top }; };
  const zetK = (p, druk) => { kw.style.opacity = 1; kw.style.transform = `translate(${p.px}px,${p.py - kw.clientHeight / 2}px) rotate(${druk ? 38 : 32}deg)`; };
  const rust = () => { const r = ez.clientWidth; kw.style.opacity = 1; kw.style.transition = 'transform .5s cubic-bezier(.23,1,.32,1)'; kw.style.transform = `translate(${r * 0.7}px,${r * 0.2}px) rotate(28deg)`; };
  teken(); rust(); begin.hidden = !raak; if (!raak) ez.classList.add('bezig');
  begin.addEventListener('click', () => { ez.classList.toggle('bezig'); const b = ez.classList.contains('bezig'); begin.textContent = b ? 'Klaar met verven, verder lezen' : 'Pak de kwast'; tekst.textContent = b ? 'Veeg met je vinger over de giraf.' : 'De giraf is gegrond. Pak de kwast maar.'; if (b) ez.scrollIntoView({ block: 'center' }); });
  klaarK.addEventListener('click', () => (af ? opnieuw() : maakAf()));
  cv.addEventListener('pointerdown', (e) => { if (af || !ez.classList.contains('bezig')) return; bezig = true; cv.setPointerCapture(e.pointerId); laatst = punt(e); haal(laatst, { x: laatst.x + 1, y: laatst.y + 1 }); teken(); });
  cv.addEventListener('pointermove', (e) => { if (af || !ez.classList.contains('bezig')) return; kw.style.transition = ''; const p = punt(e); const druk = bezig || (!raak && e.pointerType === 'mouse'); zetK(p, druk); if (druk) { if (laatst) { haal(laatst, p); teken(); if (++teller % 9 === 0) meet(); } laatst = p; } }, { passive: true });
  const los = () => { bezig = false; if (raak) laatst = null; meet(); }; cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('pointerleave', () => { laatst = null; if (!af) { meet(); rust(); } });
}
