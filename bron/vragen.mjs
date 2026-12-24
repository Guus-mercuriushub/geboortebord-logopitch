import C from './config.mjs'; import { euro } from './delen.mjs';
const p = C.prijs;
export const vragen = [
  ['Regelen', [
    ['zelf-regelen', 'Hoor je een geboortebord zelf te regelen?', ['Dat mag, maar het hoeft niet. In de ene straat doen de ouders het zelf, in de andere regelen vrienden, familie of buren het. Juist daardoor weet niemand het zeker.', 'Hoop je stiekem op een bord? <a class="link" href="/hint">Geef een hint</a>. Dan hoef je er niet om te vragen.']],
    ['reserveren', 'Kan ik reserveren als de baby er nog niet is?', [`Ja, graag zelfs. Je geeft de uitgerekende datum door en wij houden het bord vrij: van twee weken ervoor tot twee weken erna. De naam mag geheim blijven tot het kindje er is.`]],
    ['later-geboren', 'En als de baby veel eerder of later komt?', ['Stuur ons een berichtje. We passen de planning aan zolang het bord vrij is, en anders zoeken we samen een oplossing.']],
    ['naam-doorgeven', 'Hoe geef ik de naam door?', ['Je krijgt bij je reservering een nummer. Daarmee geef je op <a class="link" href="/geboren">deze pagina</a> de naam en de geboortedatum door. Dat kan ook midden in de nacht. Wij schilderen de naam met de hand op het bord.']],
    ['verrassing', 'Kan het bord een verrassing zijn?', ['Zeker. Zet bij je reservering een vinkje bij “Het is een verrassing”. Dan nemen we alleen contact op met jou.']],
  ]],
  ['In de tuin', [
    ['hoe-lang', 'Hoe lang laat je een geboortebord in de tuin staan?', [`Daar is geen regel voor. Veel mensen laten het staan zolang er kraambezoek komt, en dat is vaak vier tot acht weken. Bij ons huur je het bord voor ${p.weken} weken. Langer kan voor ${euro(p.extraWeek)} per week, als het bord vrij is.`]],
    ['neerzetten', 'Wie zet het bord neer?', [`Bij “compleet verzorgd” doen wij alles: brengen, neerzetten en weer ophalen. Haal je het zelf op, dan krijg je de paal en een grondboor mee. Met de grondboor maak je een gat, daar zet je de paal in.`]],
    ['geen-voortuin', 'We hebben geen voortuin. Kan het dan ook?', ['Onze borden staan op een paal in de grond, dus een stukje gras of aarde is het makkelijkst. Heb je alleen tegels, een balkon of een bovenwoning? Zet het bij je aanvraag, dan kijken we samen wat er kan.']],
    ['storm', 'Wat doe ik als het gaat stormen?', ['Haal het bord bij storm even uit de grond en leg het plat neer, met de verf naar boven. Lukt dat niet in de kraamweek? Vraag een buur, of stuur ons een berichtje.']],
    ['schade', 'Er is iets kapot. Wat nu?', ['Een krasje of een beetje modder is geen probleem, daar is het een buitenbord voor. Is er meer aan de hand, laat het ons dan meteen weten. In de <a class="link" href="/voorwaarden">huurvoorwaarden</a> lees je hoe we daarmee omgaan.']],
  ]],
  ['Betalen', [
    ['kosten', 'Wat kost het?', [`Compleet verzorgd kost ${euro(p.compleet)} voor ${p.weken} weken, zonder borg. Zelf afhalen kost ${euro(p.afhalen)}, met ${euro(p.borg)} borg die je terugkrijgt. De naam en de datum zitten er altijd bij in. <a class="link" href="/prijzen">Reken het hier precies uit</a>.`]],
    ['wanneer-betalen', 'Wanneer betaal ik?', ['Reserveren kost niets. Je krijgt van ons een betaalverzoek zodra we het bord voor jullie hebben bevestigd.']],
    ['samen-betalen', 'Kunnen we het met een groep betalen?', ['Ja. Eén iemand regelt het met ons en deelt het betaalverzoek in de groep. Op <a class="link" href="/samen-geven">Samen geven</a> zie je meteen wat het per persoon is.']],
    ['annuleren', 'Kan ik annuleren?', ['Ja, dat kan kosteloos zolang het bord nog niet is neergezet of opgehaald. Eén berichtje is genoeg.']],
  ]],
  ['Naam en privacy', [
    ['wat-erop', 'Wat zetten jullie op het bord?', ['De voornaam, en als je wilt de geboortedatum. We raden af om een achternaam of ander persoonlijk nieuws op het bord te zetten, want iedereen in de straat leest mee.']],
    ['foto-delen', 'Zetten jullie foto’s online?', ['Alleen als de ouders dat goedvinden, zonder huisnummer of straatnaam, en pas als het bord weer weg is.']],
    ['eigen-ontwerp', 'Kunnen jullie ook iets anders maken?', ['Vast wel. Kies bij het reserveren voor “Samen iets bedenken” en vertel wat je in je hoofd hebt. Je krijgt eerst een schets en een prijs. Bekende tekenfiguren maken we niet na, want die zijn van iemand anders.']],
  ]],
];
export const lijst = (ids) => vragen.flatMap((g) => g[1]).filter((v) => !ids || ids.includes(v[0]));
export const htmlVraag = ([id, v, a]) => `<details id="${id}"><summary>${v}</summary><div class="a">${a.map((x) => `<p>${x}</p>`).join('')}</div></details>`;
