// Reserveren in vier korte stappen. Alles wordt tussendoor bewaard op je eigen toestel.
import { $, $$, C, datum, euro, geheugen, iso, dagen, kopieer, naam, prijs, rpc, schoonNaam, vanIso } from './kern.js';
export default function reserveren(el) {
  const f = $('form', el), st = $$('.stap', f), sl = $$('.stappenslinger li', el), ov = $('.overzicht', el), klaar = $('[data-klaar]', el), q = new URLSearchParams(location.search), melding = $('[data-melding]', f);
  let nu = 0; const nd = new Date();
  f.uitgerekend.min = iso(dagen(nd, -45)); f.uitgerekend.max = iso(dagen(nd, 300)); f.geboortedatum.max = iso(nd); f.geboortedatum.min = iso(dagen(nd, -200));
  const bew = geheugen.lees('aanvraag', {}); Object.entries(bew).forEach(([k, v]) => { const x = f.elements[k]; if (!x || k === 'website') return; if (x.type === 'checkbox') x.checked = v; else x.value = v; });
  if (!f.naam_kind.value) f.naam_kind.value = naam.get(); if (!f.uitgerekend.value) f.uitgerekend.value = geheugen.lees('uitgerekend', '') || ''; if (!bew.bord && geheugen.lees('bord')) f.bord.value = geheugen.lees('bord');
  ['voor', 'bord', 'levering', 'weken', 'uitgerekend'].forEach((k) => { if (q.get(k)) try { f.elements[k].value = q.get(k); } catch { /* onbekend */ } });
  const lees = () => { const o = Object.fromEntries(new FormData(f)); $$('input[type=checkbox]', f).forEach((c) => { o[c.name] = c.checked; }); return o; };
  const BN = { giraf: 'Giraf', regenboog: 'Regenboog', 'op-maat': 'Samen iets bedenken', 'weet-nog-niet': 'Kiezen we later' };
  function bij() {
    const o = lees(), er = o.er === 'ja', compleet = o.levering === 'compleet', maat = o.bord === 'op-maat', p = prijs({ levering: o.levering, weken: +o.weken, verder: compleet && o.verder }); geheugen.zet('aanvraag', o); if (o.naam_kind && schoonNaam(o.naam_kind).trim() !== naam.get()) naam.zet(schoonNaam(o.naam_kind).trim());
    $$('[data-als]', f).forEach((x) => { const [k, v] = x.dataset.als.split('='); x.hidden = !v.split('|').includes(String(o[k])); });
    $('[data-weken]', f).textContent = `${o.weken} weken`;
    const mini = $('.mini', ov); mini.className = `mini ${o.bord === 'regenboog' ? 'regenboog' : 'giraf'}`; $('img', mini).src = `/assets/beeld/${o.bord === 'regenboog' ? 'regenboog' : 'giraf'}-rand.webp`; const nm = schoonNaam(o.naam_kind).trim(); $('.op', mini).textContent = nm || '?'; $('.op', mini).style.fontSize = nm.length > 14 ? '1.05rem' : nm.length > 9 ? '1.25rem' : '';
    const d = vanIso(er ? o.geboortedatum : o.uitgerekend);
    $('[data-regels]', ov).innerHTML = [['Bord', BN[o.bord]], [er ? 'Geboren' : 'Uitgerekend', d ? datum(d) : 'nog kiezen'], ['Hoelang', `${o.weken} weken`], [compleet ? 'Compleet verzorgd' : 'Zelf afhalen', maat ? 'vanaf ' + euro(p.basis) : euro(p.basis)], p.extra && ['Extra weken', euro(p.extra)], p.km && ['10 tot 20 km', euro(p.km)], p.borg && ['Borg, krijg je terug', euro(p.borg)]].filter(Boolean).map(([a, b]) => `<div class="regel"><span>${a}</span><b>${b}</b></div>`).join('');
    $('[data-totaal]', ov).textContent = maat ? 'in overleg' : euro(p.totaal); return { o, p };
  }
  const mis = (n, t) => { const v = f.elements[n]?.closest ? f.elements[n].closest('.veld') : null; if (v) { v.classList.add('mis'); $('.fout', v).textContent = t; f.elements[n].setAttribute('aria-invalid', true); return f.elements[n]; } };
  const heel = () => $$('.mis', f).forEach((v) => { v.classList.remove('mis'); $('[aria-invalid]', v)?.removeAttribute('aria-invalid'); });
  function keur(i) {
    heel(); const o = lees(); let e = null; const m = (n, t) => { e = e || mis(n, t); if (e !== f.elements[n]) mis(n, t); };
    if (i === 1) { if (o.er === 'ja') { if (!o.geboortedatum) m('geboortedatum', 'Op welke dag is het kindje geboren?'); if (!o.naam_kind.trim()) m('naam_kind', 'Welke naam mogen we schilderen?'); } else if (!o.uitgerekend) m('uitgerekend', 'Wanneer zijn jullie ongeveer uitgerekend?'); }
    if (i === 2 && o.levering === 'compleet') { if (!o.plaats.trim()) m('plaats', 'In welke plaats of wijk komt het bord?'); }
    if (i === 3) { if (!o.contact_naam.trim()) m('contact_naam', 'Hoe heet je?'); if (!/^\S+@\S+\.\S{2,}$/.test(o.email.trim())) m('email', 'Vul een geldig e-mailadres in, dan kunnen we antwoorden.'); if (!o.akkoord) { const v = f.akkoord.closest('.veld'); v.classList.add('mis'); $('.fout', v).textContent = 'Zet hier nog even een vinkje.'; e = e || f.akkoord; } }
    if (e) e.focus(); return !e;
  }
  function ga(i, focus = true) { nu = i; st.forEach((s, k) => s.classList.toggle('aan', k === i)); sl.forEach((s, k) => { s.classList.toggle('gehad', k < i); s.classList.toggle('nu', k === i); k === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'); }); melding.hidden = true; if (focus) { const h = $('h2', st[i]); h.tabIndex = -1; h.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start' }); } }
  $$('[data-verder]', f).forEach((b) => b.addEventListener('click', () => { if (keur(nu)) ga(nu + 1); })); $$('[data-terug]', f).forEach((b) => b.addEventListener('click', () => ga(nu - 1)));
  f.addEventListener('input', (e) => { const v = e.target.closest('.mis'); if (v) { v.classList.remove('mis'); e.target.removeAttribute('aria-invalid'); } bij(); });
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && nu < 3) { e.preventDefault(); if (keur(nu)) ga(nu + 1); } });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!keur(3)) return; const { o, p } = bij(), k = $('[type=submit]', f), t0 = k.textContent; k.disabled = true; k.textContent = 'Even versturen…'; melding.hidden = true;
    const er = o.er === 'ja', pl = { ...o, uitgerekend: er ? '' : o.uitgerekend, geboortedatum: er ? o.geboortedatum : '', prijs: o.bord === 'op-maat' ? '' : String(Math.round(p.totaal)), opmerking: [o.opmerking, o.verder && o.levering === 'compleet' ? '(10 tot 20 km)' : ''].filter(Boolean).join(' ') }; ['akkoord', 'er', 'verder'].forEach((x) => delete pl[x]);
    try {
      const r = await rpc('reserveer', { p: pl }); geheugen.zet('laatste', { nummer: r.nummer, email: o.email.trim() }); geheugen.zet('aanvraag', null);
      f.hidden = true; ov.hidden = true; $('.stappenslinger', el).hidden = true; el.classList.remove('reserveer'); klaar.hidden = false; $('[data-nr]', klaar).textContent = r.nummer; $('[data-wie]', klaar).textContent = o.contact_naam.trim().split(' ')[0]; $('[data-mail]', klaar).textContent = o.email.trim(); $$('[data-nog-niet]', klaar).forEach((x) => { x.hidden = er; }); $('[data-kopieer]', klaar).onclick = () => kopieer(r.nummer); const h = $('h2', klaar); h.tabIndex = -1; h.focus({ preventScroll: true }); klaar.scrollIntoView({ block: 'center' });
    } catch (x) {
      k.disabled = false; k.textContent = t0; melding.hidden = false; const tekst = `Hoi Hester en Nikki! Wij willen graag een bord reserveren.\nBord: ${BN[o.bord]}\n${er ? 'Geboren' : 'Uitgerekend'}: ${er ? o.geboortedatum : o.uitgerekend}\nNaam op het bord: ${o.naam_kind || 'volgt nog'}\n${o.levering === 'compleet' ? `Compleet verzorgd in ${o.plaats}` : 'Zelf afhalen'}, ${o.weken} weken\nMijn naam: ${o.contact_naam} (${o.email})`;
      melding.innerHTML = '<p></p>'; melding.firstChild.textContent = x.bekend ? x.message : 'Je aanvraag kwam niet aan. Alles wat je invulde staat er nog. Probeer het zo opnieuw, of kopieer je aanvraag en stuur hem ons via Instagram.'; if (!x.bekend) { const kn = document.createElement('button'); kn.type = 'button'; kn.className = 'knop kl licht'; kn.style.marginTop = '14px'; kn.textContent = 'Kopieer mijn aanvraag'; kn.onclick = () => kopieer(tekst); melding.append(kn); } melding.scrollIntoView({ block: 'center' });
    }
  });
  bij(); ga(q.get('bord') && !q.get('voor') ? 0 : 0, false); void C;
}
