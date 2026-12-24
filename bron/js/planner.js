// Van uitgerekende datum naar een tijdlijn, plus een agendabestand.
import { $, $$, C, dagen, datum, geheugen, iso, vanIso } from './kern.js';

export default function planner(el) {
  const inp = $('input[type=date]', el), li = $$('.touw li', el), ics = $('[data-ics]', el), res = $('[data-reserveer]', el), uitleg = $('[data-uitleg]', el);
  const nu = new Date(); nu.setHours(0, 0, 0, 0);
  inp.min = iso(dagen(nu, -30)); inp.max = iso(dagen(nu, 300));
  const zet = () => {
    const d = vanIso(inp.value); if (!d) return; geheugen.zet('uitgerekend', inp.value);
    const v = dagen(d, -C.vrijhouden.voor), n = dagen(d, C.vrijhouden.na), klein = { day: 'numeric', month: 'short' }, dg = Math.round((d - nu) / 864e5);
    $('b', li[0]).textContent = 'Nu'; $('span', li[0]).textContent = dg > 14 ? `Nog ${dg} dagen. Reserveren kost niets.` : 'Het kan elk moment. Reserveer vandaag nog.';
    $('b', li[1]).textContent = datum(v < nu ? nu : v); $('span', li[1]).textContent = `Vanaf nu houden we het bord voor jullie vrij, tot en met ${datum(n, klein)}.`;
    $('b', li[2]).textContent = 'Het kindje is er'; $('span', li[2]).textContent = `Rond ${datum(d)}. Stuur de naam, dan gaan wij schilderen.`;
    $('b', li[3]).textContent = 'Twee weken feest'; $('span', li[3]).textContent = `Daarna halen we het bord op. Rond ${datum(dagen(d, C.prijs.weken * 7 + 2), klein)} dus.`;
    ics.hidden = false; res.href = `/reserveren?uitgerekend=${inp.value}`; uitleg.hidden = true;
  };
  inp.addEventListener('input', zet);
  const eerder = geheugen.lees('uitgerekend'); if (eerder && vanIso(eerder) >= dagen(nu, -30)) { inp.value = eerder; zet(); }
  ics.addEventListener('click', () => {
    const d = vanIso(inp.value), f = (x) => iso(x).replaceAll('-', ''), st = f(new Date()) + 'T090000Z';
    const ev = (a, b, t, o) => ['BEGIN:VEVENT', `UID:${f(a)}-${t.length}@geboortebordnijmegen`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${f(a)}`, `DTEND;VALUE=DATE:${f(b)}`, `SUMMARY:${t}`, `DESCRIPTION:${o}`, 'END:VEVENT'].join('\r\n');
    const url = location.origin + '/geboren';
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Geboortebord Nijmegen//NL', ev(d, dagen(d, 1), 'Uitgerekend', `Is het kindje er? Geef de naam door op ${url}`), ev(dagen(d, -C.vrijhouden.voor), dagen(d, -C.vrijhouden.voor + 1), 'Nog twee weken. Is het geboortebord geregeld?', `Reserveren kan op ${location.origin}/reserveren. Al geregeld? Dan geef je straks alleen de naam door.`), 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'geboortebord.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
}
