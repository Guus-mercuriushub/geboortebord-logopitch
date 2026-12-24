import { $, $$, euro, geheugen, prijs } from './kern.js';
export default function rekenen(el) {
  const f = $('form', el), uit = $('[data-totaal]', el), pp = $('[data-pp]', el), regels = $('[data-regels]', el), wk = $('[data-weken]', el), mn = $('[data-mensen]', el), res = $('[data-reserveer]', el);
  const doe = () => {
    const d = new FormData(f), lev = d.get('levering'), weken = +d.get('weken'), n = +d.get('mensen'), verder = d.get('afstand') === 'verder', p = prijs({ levering: lev, weken, verder });
    $$('[data-alleen-compleet]', el).forEach((x) => { x.hidden = lev !== 'compleet'; });
    wk.textContent = `${weken} weken`; mn.textContent = n === 1 ? 'alleen' : `met z’n ${n}en`.replace('2en', 'tweeën').replace('3en', 'drieën').replace('4en', 'vieren').replace('5en', 'vijven').replace('6en', 'zessen').replace('7en', 'zevenen').replace('8en', 'achten').replace('9en', 'negenen').replace('10en', 'tienen').replace('11en', 'elven').replace('12en', 'twaalven');
    uit.textContent = euro(p.totaal); pp.textContent = n > 1 ? `Dat is ${euro(Math.ceil((p.totaal / n) * 100) / 100)} per persoon.` : 'Samen geven kan ook: schuif met het aantal mensen.';
    regels.innerHTML = [[lev === 'compleet' ? 'Compleet verzorgd, 2 weken' : 'Afhalen, 2 weken', euro(p.basis)], p.extra && [`${weken - 2} extra ${weken - 2 === 1 ? 'week' : 'weken'}`, euro(p.extra)], p.km && ['Bezorgen op 10 tot 20 km', euro(p.km)], p.borg && ['Borg, krijg je terug', euro(p.borg)]].filter(Boolean).map(([a, b]) => `<div class="regel"><span>${a}</span><b>${b}</b></div>`).join('');
    res.href = `/reserveren?levering=${lev}&weken=${weken}`; geheugen.zet('mensen', n);
  };
  f.addEventListener('input', doe); f.addEventListener('submit', (e) => e.preventDefault()); doe();
}
