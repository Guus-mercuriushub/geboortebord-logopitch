// Een hint geven: ouders kiezen stiekem hun favoriet, vrienden krijgen een kaartje te zien.
import { $, deel, geheugen, kopieer, schoonNaam } from './kern.js';
export default function hint(el) {
  const q = new URLSearchParams(location.search), maak = $('[data-maak]', el), zie = $('[data-zie]', el), van = schoonNaam(q.get('van') || '').trim(), b = ['giraf', 'regenboog'].includes(q.get('bord')) ? q.get('bord') : 'giraf';
  if (van) {
    maak.hidden = true; zie.hidden = false; $('[data-van]', zie).textContent = van; const im = $('img', zie); im.src = `/assets/beeld/${b}-rand.webp`; im.alt = b === 'giraf' ? 'Giraf op een wolk' : 'Regenboog op een wolk'; $('[data-wat]', zie).textContent = b === 'giraf' ? 'de giraf' : 'de regenboog';
    $('[data-regel]', zie).href = `/samen-geven?voor=${encodeURIComponent(van)}&bord=${b}`; $('[data-zelf]', zie).href = `/reserveren?voor=vrienden&bord=${b}`; return;
  }
  const f = $('form', el), vb = $('[data-vb]', el), wa = $('[data-wa]', el); let link = '', t = ''; if (geheugen.lees('hintvan')) f.van.value = geheugen.lees('hintvan');
  const doe = () => { const n = schoonNaam(f.van.value).trim(); geheugen.zet('hintvan', n); link = `${location.origin}/hint?van=${encodeURIComponent(n || 'Wij')}&bord=${f.bord.value}`; t = 'Psst. Mocht je je afvragen wat we leuk zouden vinden als het kindje er is…'; vb.textContent = t; wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${t} ${link}`); $('[data-bekijk]', el).href = link; };
  f.addEventListener('input', doe); f.addEventListener('submit', (e) => e.preventDefault()); doe();
  $('[data-kopieer]', el).addEventListener('click', () => kopieer(`${t} ${link}`)); $('[data-deel]', el).addEventListener('click', async () => { if (!(await deel({ title: 'Een hint', text: t, url: link }))) kopieer(`${t} ${link}`); });
}
