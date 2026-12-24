// Samen geven: stel het cadeau samen en stuur de groepsapp één link.
import { $, C, deel, euro, geheugen, klem, kopieer, prijs, schoonNaam } from './kern.js';
export default function samen(el) {
  const q = new URLSearchParams(location.search), f = $('form', el), uit = { bedrag: $('[data-bedrag]', el), totaal: $('[data-tot]', el), app: $('[data-app]', el), beeld: $('[data-beeld]', el), voor: $('[data-voornaam]', el), n: $('[data-n]', el) }, wa = $('[data-wa]', el), res = $('[data-reserveer]', el);
  if (q.get('voor')) f.voor.value = schoonNaam(q.get('voor')); if (['giraf', 'regenboog'].includes(q.get('bord'))) f.bord.value = q.get('bord'); f.mensen.value = klem(+q.get('met') || geheugen.lees('mensen', 6) || 6, 2, 20); if (['compleet', 'afhalen'].includes(q.get('hoe'))) f.levering.value = q.get('hoe');
  if (q.get('voor')) { const w = $('[data-welkom]', el.parentElement) || $('[data-welkom]'); if (w) { w.hidden = false; $('b', w).textContent = `Een geboortebord voor ${f.voor.value}.`; } }
  let tekst = '', link = '';
  const doe = () => {
    const voor = schoonNaam(f.voor.value).trim(), n = +f.mensen.value, b = f.bord.value, p = prijs({ levering: f.levering.value }), pp = Math.ceil((p.totaal / n) * 100) / 100;
    uit.n.textContent = `${n} mensen`; uit.bedrag.textContent = euro(pp); uit.totaal.textContent = `${euro(p.totaal)} samen, ${f.levering.value === 'compleet' ? 'alles geregeld' : 'zelf ophalen en plaatsen'}`;
    uit.beeld.src = `/assets/beeld/${b}-rand.webp`; uit.beeld.alt = b === 'giraf' ? 'Bord met een giraf op een wolk' : 'Bord met een regenboog op een wolk'; uit.voor.textContent = voor || 'de ouders';
    link = `${location.origin}/samen-geven?voor=${encodeURIComponent(voor)}&bord=${b}&met=${n}${f.levering.value === 'compleet' ? '' : '&hoe=' + f.levering.value}`;
    tekst = `Zullen we ${voor || 'de nieuwe ouders'} samen een geboortebord geven? Zo'n groot houten bord in de voortuin, met de hand gemaakt in Nijmegen. ${f.levering.value === 'compleet' ? 'Zij zetten het neer en halen het weer op.' : 'We halen het zelf op.'} Met z'n allen is het ${euro(pp)} per persoon. Wie doet er mee?`;
    uit.app.textContent = tekst; wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${tekst} ${link}`); res.href = `/reserveren?voor=vrienden&bord=${b}&levering=${f.levering.value}`; geheugen.zet('mensen', n);
  };
  f.addEventListener('input', doe); f.addEventListener('submit', (e) => e.preventDefault()); doe();
  $('[data-kopieer]', el).addEventListener('click', () => kopieer(`${tekst} ${link}`));
  $('[data-deel]', el).addEventListener('click', async () => { if (!(await deel({ title: 'Samen een geboortebord geven', text: tekst, url: link }))) kopieer(`${tekst} ${link}`); }); void C;
}
