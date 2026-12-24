// De held: 3D-straat die met je mee scrolt. Zonder WebGL of met 'minder beweging' blijft de poster staan.
import { $, $$, klem, naam, rustig, schoonNaam, toast } from './kern.js';

export default async function held(el) {
  const canvas = $('canvas', el), poster = $('.poster', el), inp = $('input', el), form = $('form', el), scenes = $$('.scene', el), geluidK = $('[data-geluid]', el);
  let straat = null, geluid = false, ac = null, wacht;

  const T = [[-1, 0.1], [0.2, 0.42], [0.6, 0.78], [0.88, 2]];
  function toon(t) {
    scenes.forEach((s, i) => {
      const [a, b] = T[i], r = 0.05, o = klem((t - a) / r) * klem((b - t) / r);
      s.style.opacity = o; s.style.transform = `translateY(${(t < a + r ? 1 - klem((t - a) / r) : -(1 - klem((b - t) / r))) * 46}px)`;
      const uit = o < 0.02; if (s.inert !== uit) { s.inert = uit; s.style.visibility = uit ? 'hidden' : ''; }
    });
    el.classList.toggle('weg', t > 0.03);
  }
  const voortgang = () => { const r = el.getBoundingClientRect(); return klem(-r.top / Math.max(1, r.height - innerHeight)); };
  const op = () => { if (rustig.matches) return; const t = voortgang(); toon(t); straat?.scroll(t); };
  if (rustig.matches) scenes.forEach((s, i) => { if (i) s.remove(); }); else { addEventListener('scroll', op, { passive: true }); op(); }

  inp.value = naam.get();
  const toonNaam = (dir) => straat?.naam(inp.value.trim() || 'Hier komt een naam', '', dir);
  inp.addEventListener('input', () => { const s = schoonNaam(inp.value); if (s !== inp.value) inp.value = s; clearTimeout(wacht); wacht = setTimeout(() => { naam.zet(inp.value.trim()); toonNaam(); }, 420); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); clearTimeout(wacht); naam.zet(inp.value.trim()); inp.blur();
    if (!inp.value.trim()) { toast('Typ eerst een naam, of verzin er een'); inp.focus(); return; }
    toonNaam(true); if (straat) { straat.plof(); } else toast(`Welkom ${inp.value.trim()}`);
  });

  /* geluid staat standaard uit: er slaapt misschien iemand */
  const tok = (t = 0, f = 190) => { if (!geluid || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = 'triangle'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * 0.45, n + 0.09); g.gain.setValueAtTime(0.32, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.16); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + 0.2); };
  geluidK?.addEventListener('click', () => { geluid = !geluid; geluidK.setAttribute('aria-pressed', geluid); geluidK.setAttribute('aria-label', geluid ? 'Geluid uitzetten' : 'Geluid aanzetten'); if (geluid) { ac = ac || new AudioContext(); ac.resume(); tok(); } });

  if (rustig.matches) return;
  const probe = document.createElement('canvas'), gl = probe.getContext('webgl2');
  if (!gl) return; gl.getExtension('WEBGL_lose_context')?.loseContext();
  const zuinig = navigator.connection?.saveData; if (zuinig) return;
  try {
    const { maakStraat } = await import('./straat.js');
    const licht = innerWidth < 900 || (navigator.hardwareConcurrency || 8) < 6;
    straat = await maakStraat(canvas, { kwaliteit: licht ? 0.6 : 1 });
  } catch (e) { console.warn('3D niet beschikbaar', e); return; }
  straat.opKlap = () => { tok(0, 150); tok(0.14, 210); tok(0.27, 260); };
  toonNaam(true); straat.nachtstand(document.documentElement.hasAttribute('data-nacht'));
  addEventListener('gbn:nacht', (e) => straat.nachtstand(e.detail));
  straat.scroll(voortgang()); straat.S.tz = straat.S.t; straat.stap(0.016);
  canvas.classList.add('klaar'); setTimeout(() => { poster.style.visibility = 'hidden'; }, 800);
  if (voortgang() < 0.05) setTimeout(() => { straat.plof(); }, 350);
  const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? straat.start() : straat.stop())); io.observe($('.doek', el));
  document.addEventListener('visibilitychange', () => { document.hidden ? straat.stop() : el.getBoundingClientRect().bottom > 0 && straat.start(); });
  let hb = 0; new ResizeObserver(() => { const h = canvas.clientHeight; straat.maat(); if (Math.abs(h - hb) > 1) { hb = h; } op(); }).observe(canvas);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => straat.muis((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
  window.straat = straat;
}
