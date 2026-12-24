import { $, $$, C, euro } from './kern.js';
export default function kaart(el) {
  const inp = $('input', el), uit = $('.uitslag', el), bord = $('.bordje', el), plek = $$('.plek', el), W = JSON.parse(el.dataset.plekken);
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  const vind = (s) => { const n = norm(s); if (n.length < 2) return null; if (n === 'nijmegen') return W.find((w) => w.n === 'Nijmegen-Centrum'); return W.find((w) => norm(w.n) === n) || W.find((w) => norm(w.n).startsWith(n)) || W.find((w) => norm(w.n).includes(n)); };
  const p = C.prijs;
  function toon(w) {
    if (!w) return; bord.style.transform = `translate(${w.x}px,${w.y}px)`; const km = w.km > p.kmInbegrepen ? Math.ceil(w.km) : Math.round(w.km), nm = w.n === 'Nijmegen-Centrum' ? 'het centrum' : w.n;
    let k, t;
    if (w.km <= p.kmInbegrepen) { k = `Ja, we komen naar ${nm}.`; t = `Brengen, neerzetten en ophalen zit bij de prijs van ${euro(p.compleet)} in.`; }
    else if (w.km <= p.kmMax) { k = `Ja, ook naar ${nm}.`; t = `Dat is ongeveer ${km} kilometer. Dan komt er ${euro(p.verder)} bij: samen ${euro(p.compleet + p.verder)}.`; }
    else { k = `${nm} is net te ver voor ons.`; t = `Dat is ongeveer ${km} kilometer. Afhalen kan wel, voor ${euro(p.afhalen)}.`; }
    uit.innerHTML = '<p class="kop" style="font-size:clamp(1.6rem,2.4vw,2.2rem);margin-bottom:8px"></p><p></p>'; uit.children[0].textContent = k; uit.children[1].textContent = t;
  }
  inp.addEventListener('input', () => { const w = vind(inp.value); if (w) toon(w); else if (inp.value.trim().length > 3) uit.innerHTML = '<p class="kop" style="font-size:clamp(1.6rem,2.4vw,2.2rem);margin-bottom:8px">Die kennen we nog niet.</p><p>Zet je plaats in de aanvraag, dan laten we weten of het lukt.</p>'; });
  plek.forEach((g) => { const w = W.find((x) => x.n === g.dataset.plek); g.addEventListener('click', () => { inp.value = w.n === 'Nijmegen-Centrum' ? 'Nijmegen' : w.n; toon(w); }); });
}
