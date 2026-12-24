import fs from 'node:fs';
import C from './config.mjs';
export const euro = (n) => '€' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ','));
let z = 5; const rnd = (a, b) => { z = (z * 16807) % 2147483647; return a + (z / 2147483647) * (b - a); };
export const logoBestand = fs.readFileSync(new URL('./logo.svg', import.meta.url), 'utf8').replace(/<title[\s\S]*?<\/title>/, '').replace(/<svg [^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg"><symbol id="logo" viewBox="0 0 904 256">').replace('</svg>', '</symbol></svg>');
export const logo = (neg) => `<svg viewBox="0 0 904 256" aria-hidden="true"${neg ? ' class="neg"' : ''}><use href="/assets/logo.svg#logo"/></svg>`;

// Zaagranden: de bovenkant van een vlak, met de multiplexlaagjes erboven
export function rand(soort = 'golf') {
  const W = 1440, H = 72; const maak = (off) => {
    let d = `M0 ${H + 2}`;
    if (soort === 'gras') { z = 11; for (let x = 0; x <= W; x += 15) d += `L${x} ${(46 + rnd(-3, 3)).toFixed(1)}L${(x + 7 + rnd(-3, 3)).toFixed(1)} ${(8 + rnd(0, 20)).toFixed(1)}`; return d + `L${W} 46L${W} ${H + 2}Z`; }
    if (soort === 'wolk') { const b = [150, 190, 120, 210, 160, 180, 130, 200, 170]; let x = -20; d += `L-20 ${50 + off}`; b.forEach((w) => { d += `Q${x + w / 2} ${-16 + off} ${x + w} ${46 + off}`; x += w; }); return d + `L${W} ${H + 2}Z`; }
    if (soort === 'dak') { const h = [[0, 52], [90, 52], [150, 16], [210, 52], [300, 52], [300, 30], [330, 30], [330, 14], [372, 14], [372, 30], [402, 30], [402, 52], [560, 52], [610, 22], [700, 22], [750, 52], [900, 52], [966, 12], [1032, 52], [1180, 52], [1180, 34], [1200, 34], [1200, 18], [1250, 18], [1250, 34], [1270, 34], [1270, 52], [1350, 52], [1400, 24], [1440, 46]]; return d + h.map(([x, y]) => `L${x} ${y + off}`).join('') + `L${W} ${H + 2}Z`; }
    d += `L0 ${34 + off}`; d += `C180 ${2 + off} 330 ${64 + off} 520 ${40 + off}S860 ${6 + off} 1040 ${30 + off}S1320 ${62 + off} 1440 ${26 + off}`; return d + `L${W} ${H + 2}Z`;
  };
  if (soort === 'gras') return `<svg class="rand" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="${maak(0)}"/></svg>`;
  return `<svg class="rand" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="p1" d="${maak(-8)}"/><path class="p2" d="${maak(-5.4)}"/><path class="p3" d="${maak(-3)}"/><path class="b" d="${maak(0)}"/></svg>`;
}
export const gras = () => { z = 77; let d = 'M0 60'; for (let x = 0; x <= 1200; x += 12) d += `L${x} ${(30 + rnd(-3, 3)).toFixed(1)}L${(x + 6 + rnd(-3, 3)).toFixed(1)} ${(3 + rnd(0, 15)).toFixed(1)}`; return `<svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="${d}L1200 30L1200 60Z"/></svg>`; };
export const zaag = `<svg class="zaagje" viewBox="0 0 132 128" aria-hidden="true"><path d="M26 92h13v32l-5 4-3-6-2 4-3-6z" fill="#8c8c8c"/><path d="M8 82h112a5 5 0 0 1 5 5v5H3v-5a5 5 0 0 1 5-5z" fill="#4b4b4b"/><path d="M20 82V52q0-10 10-10h64q12 0 14 11l4 29z" fill="#C0392B"/><path d="M30 42q-4-30 28-34h28q24 2 24 26v14q0 6-7 6H92q-6 0-6-6v-9q0-9-9-9H60q-9 0-10 12z" fill="#2f2723"/><path d="M30 60h46v12H30z" fill="#fbf7f0"/><circle cx="94" cy="66" r="6" fill="#2f2723"/></svg>`;
const I = (d, x = '') => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
export const ico = {
  menu: I('<path d="M5 9q11 3 22 0M5 17q11 3 22 0M5 25q11 3 22 0"/>'), sluit: I('<path d="M7 7l18 18M25 7L7 25"/>'),
  geluid: I('<path d="M5 12v8h5l7 6V6l-7 6zM22 11q4 5 0 10M25.500 7q7 9 0 18"/>'),
  insta: I('<path d="M9 5h14q4 0 4 4v14q0 4-4 4H9q-4 0-4-4V9q0-4 4-4z"/><circle cx="16" cy="16" r="5"/><path d="M22.500 9.500v0"/>'),
};
export const lamp = (t = 'Nachtstand') => `<button class="lampknop" data-lamp data-t="${t}" type="button" aria-pressed="false"><svg class="lamp" viewBox="0 0 46 52" aria-hidden="true"><path class="gloei" d="M8 25L0 52h46L38 25z" fill="#F9B51E" opacity=".35"/><path d="M23 0v7" stroke="currentColor" stroke-width="2.5"/><path d="M15 7h16l8 18H7z" fill="#EF7D2D" stroke="#3A2A23" stroke-width="2.200" stroke-linejoin="round"/><path d="M17 25a6 6 0 0 0 12 0z" fill="#FBF7F0" stroke="#3A2A23" stroke-width="2"/><g class="koord"><path d="M34 25v13" stroke="currentColor" stroke-width="2"/><path d="M29.500 38h9L34 47z" fill="#2E8550" stroke="#3A2A23" stroke-width="1.600" stroke-linejoin="round"/></g></svg><span>${t}</span></button>`;

const NAV = [['/borden', 'Borden'], ['/zo-werkt-het', 'Zo werkt het'], ['/prijzen', 'Prijzen'], ['/samen-geven', 'Samen geven'], ['/over-ons', 'Over ons']];
const pijlen = ['wit', 'lila', 'blauw', 'groen', 'plank'];
export const pijl = (i, href, t, r) => `<a class="pijl" href="${href}" style="--r:${r}deg;--i:${i};background-image:url(/assets/beeld/pijl-${pijlen[i % 5]}.webp)">${t}</a>`;

const BALK = ['/', '/borden', '/zo-werkt-het', '/prijzen', '/over-ons', '/vragen'];
export function pagina({ pad, titel, oms, body, js = '', noindex, kop = true, bodyKlas = '', jsonld, themakleur = '#B9DEE8', preload = '' }) {
  const vol = pad === '/' ? titel : `${titel} | ${C.naam}`, url = C.url + (pad === '/' ? '/' : pad), c = C.contact;
  const cfg = { prijs: C.prijs, vrijhouden: C.vrijhouden, sb: C.supabase };
  const links = [['Borden', [['/borden', 'Alle borden'], ['/bordmaker', 'Maak je bord in 3D'], ['/prijzen', 'Prijzen'], ['/reserveren', 'Reserveren']]], ['Samen', [['/samen-geven', 'Samen geven'], ['/hint', 'Een hint geven'], ['/geboren', 'Het kindje is er'], ['/zo-werkt-het', 'Zo werkt het']]], ['Wij', [['/over-ons', 'Over Hester en Nikki'], ['/vragen', 'Vragen en contact'], ['/voorwaarden', 'Huurvoorwaarden'], ['/privacy', 'Privacy']]]];
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${vol}</title>
<meta name="description" content="${oms}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:title" content="${titel}"><meta property="og:description" content="${oms}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${C.url}/assets/beeld/deel.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="nl_NL"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${themakleur}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/letters/mansalva.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/letters/dm-sans.woff2" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="/assets/stijl.css?v=%V%">
<script>try{if(JSON.parse(localStorage.getItem('gbn-nacht')))document.documentElement.setAttribute('data-nacht','')}catch(e){}window.GBN=${JSON.stringify(cfg)}</script>
<script type="module" src="/assets/js/site.js?v=%V%"></script>${jsonld ? `\n<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body class="${bodyKlas}">
<a class="spring" href="#inhoud">Naar de inhoud</a>
${kop ? `<header class="kopbalk"><div class="in-kop">
<a class="logo" href="/" aria-label="Geboortebord Nijmegen, naar de homepage">${logo()}</a>
<nav class="nav" aria-label="Hoofdmenu">${NAV.map(([h, t]) => `<a href="${h}"${h === pad ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<div class="kopacties"><a class="knop kl" href="/reserveren">Reserveer een bord</a><button class="menuknop" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div>
</div></header>
<div class="wegwijs" id="menu" role="dialog" aria-modal="true" aria-label="Menu"><a class="logo" href="/" aria-label="Homepage">${logo()}</a><button class="menuknop sluit" type="button" style="display:grid" aria-label="Menu sluiten">${ico.sluit}</button><nav class="wegpaal" aria-label="Menu">${[...NAV, ['/vragen', 'Vragen'], ['/reserveren', 'Reserveren']].map(([h, t], i) => pijl(i, h, t, [-2, 1.5, -1, 2, -1.8, 1.2, -1.4][i])).join('')}</nav><div class="menuvoet">${lamp()}</div><div class="gras">${gras()}</div></div>` : ''}
<main id="inhoud">${body}</main>
<footer class="voet"><svg class="rand" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="${rand('gras').match(/d="([^"]+)"/)[1]}"/></svg>
<button class="gluur" type="button" aria-label="Zeg hoi tegen de giraf"><img src="/assets/beeld/giraf-rand.webp" alt="" width="760" height="934" loading="lazy"></button>
<div class="maat"><div class="kol"><div><div class="logo">${logo(true)}</div><p>Handgemaakte geboorteborden, te huur in Nijmegen en omgeving. Vier het nieuwe leven.</p>
<p style="margin-top:16px"><a class="link" href="https://www.instagram.com/${c.instagram}/" rel="noopener">@${c.instagram}</a></p>${c.email ? `<p><a class="link" href="mailto:${c.email}">${c.email}</a></p>` : ''}${c.whatsapp ? `<p><a class="link" href="https://wa.me/${c.whatsapp}">Stuur een appje</a></p>` : ''}</div>
${links.map(([t, l]) => `<div><h2>${t}</h2><ul>${l.map(([h, x]) => `<li><a href="${h}">${x}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="onderaan"><span>Geboortebord Nijmegen, van Hester en Nikki</span>${c.kvk ? `<span>KvK ${c.kvk}</span>` : ''}<a href="/voorwaarden">Huurvoorwaarden</a><a href="/privacy">Privacy</a>${lamp()}</div></div></footer>${BALK.includes(pad) ? `<div class="regelbalk"><span>Vanaf ${euro(C.prijs.afhalen)}</span><a class="knop kl" href="/reserveren">Reserveer een bord</a></div>` : ''}
${js}</body></html>`;
}

/* ---------- lijntekeningen voor het stemmen, in de stijl van hun stiftlijnen op hout ---------- */
const wolk = 'M28 176C10 170 10 146 30 142C32 126 54 120 66 130C80 118 120 118 134 130C146 120 168 126 170 142C190 146 190 170 172 176C172 198 144 206 130 194C118 208 82 208 70 194C56 206 28 198 28 176Z';
const T = (l) => `<svg viewBox="0 0 200 214" fill="none" stroke="#2b1f1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${l.map(([d, f, s]) => (d.startsWith('<') ? d : `<path ${f ? `class="f" style="--k:${f}"` : ''} ${s || ''} d="${d}"/>`)).join('')}</svg>`;
const oog = (x, y, r = 3.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#2b1f1a" stroke="none"/>`;
const lach = (x, y, w = 9) => `M${x - w} ${y}q${w} ${w * 0.95} ${w * 2} 0`;
const cir = (x, y, r, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${r * 2} 0a${r} ${ry} 0 1 0 ${-r * 2} 0Z`;
const W = [wolk, '#FBF7F0'];
export const dieren = {
  ooievaar: ['Ooievaar', T([['M84 134C80 112 90 96 92 78C94 56 124 50 130 72C134 90 122 98 124 134Z', '#FBF7F0'], ['M70 138C64 118 74 104 90 104C88 120 88 128 90 138Z', '#4a3a33'], ['M128 72L182 96L126 86Z', '#EF7D2D'], [oog(114, 72)], ['M160 88C158 100 150 104 146 116C142 134 174 138 178 118C178 106 166 100 166 90', '#EF7D2D'], W, [cir(88, 140, 10, 7), '#EF7D2D'], [cir(118, 140, 10, 7), '#EF7D2D']])],
  beer: ['Beer', T([[cir(66, 42, 15), '#A9744A'], [cir(134, 42, 15), '#A9744A'], [cir(66, 43, 7), '#E8C09A'], [cir(134, 43, 7), '#E8C09A'], ['M70 108C62 124 62 134 64 142L136 142C138 134 138 124 130 108Z', '#A9744A'], [cir(100, 74, 46, 41), '#A9744A'], [cir(100, 90, 21, 16), '#E8C09A'], [cir(100, 82, 7, 5), '#3A2A23'], [oog(80, 68)], [oog(120, 68)], [lach(100, 93, 8)], W, [cir(66, 142, 15, 12), '#A9744A'], [cir(134, 142, 15, 12), '#A9744A']])],
  leeuw: ['Leeuw', T([['M100 14C116 14 118 26 128 24C142 24 140 38 150 44C162 52 152 62 156 72C160 86 146 90 144 102C140 114 126 108 118 118C108 126 92 126 82 118C74 108 60 114 56 102C54 90 40 86 44 72C48 62 38 52 50 44C60 38 58 24 72 24C82 26 84 14 100 14Z', '#C96A24'], ['M74 112C68 126 66 134 66 142L134 142C134 134 132 126 126 112Z', '#F2B544'], [cir(70, 46, 11), '#F2B544'], [cir(130, 46, 11), '#F2B544'], [cir(100, 72, 38, 36), '#F2B544'], [cir(100, 86, 18, 13), '#FBF0D8'], ['M93 77h14l-7 7z', '#3A2A23'], [oog(84, 66)], [oog(116, 66)], [lach(100, 89, 7)], W, [cir(68, 142, 14, 11), '#F2B544'], [cir(132, 142, 14, 11), '#F2B544']])],
  olifant: ['Olifant', T([['M66 52C40 30 16 48 22 78C26 104 52 106 66 92Z', '#A9BBC6'], ['M134 52C160 30 184 48 178 78C174 104 148 106 134 92Z', '#A9BBC6'], ['M60 58C44 48 32 60 36 78C40 92 54 92 62 84Z', '#EBB3CE'], ['M140 58C156 48 168 60 164 78C160 92 146 92 138 84Z', '#EBB3CE'], ['M74 104C66 122 64 134 64 142L136 142C136 134 134 122 126 104Z', '#A9BBC6'], [cir(100, 66, 39, 40), '#A9BBC6'], ['<path stroke-width="25" d="M100 82C101 104 98 116 80 118"/>'], ['<path class="s" stroke-width="20" style="--k:#A9BBC6" d="M100 80C101 104 98 116 80 118"/>'], ['M93 94q7 3 14 0M92 104q7 3 13 1', ''], [oog(82, 62)], [oog(118, 62)], W, [cir(66, 142, 14, 11), '#A9BBC6'], [cir(134, 142, 14, 11), '#A9BBC6']])],
  vos: ['Vos', T([['M62 62L54 18L88 38Z', '#E8772E'], ['M138 62L146 18L112 38Z', '#E8772E'], ['M66 48L63 31L78 40Z', '#4a3a33'], ['M134 48L137 31L122 40Z', '#4a3a33'], ['M76 106C68 124 66 134 66 142L134 142C134 134 132 124 124 106Z', '#E8772E'], ['M100 34C132 32 150 52 148 70C142 92 116 104 100 114C84 104 58 92 52 70C50 52 68 32 100 34Z', '#E8772E'], ['M52 70C66 66 82 76 92 92L100 114C84 104 58 92 52 70Z', '#FBF7F0'], ['M148 70C134 66 118 76 108 92L100 114C116 104 142 92 148 70Z', '#FBF7F0'], ['M92 108Q100 102 108 108Q104 116 100 116Q96 116 92 108Z', '#3A2A23'], [oog(80, 68)], [oog(120, 68)], W, [cir(68, 142, 13, 11), '#4a3a33'], [cir(132, 142, 13, 11), '#4a3a33']])],
  luchtballon: ['Luchtballon', T([['M100 10C62 10 46 38 52 64C58 86 80 98 86 112L114 112C120 98 142 86 148 64C154 38 138 10 100 10Z', '#EF7D2D'], ['M100 10C80 10 74 40 78 66C82 88 90 98 92 112L108 112C110 98 118 88 122 66C126 40 120 10 100 10Z', '#F9B51E'], ['M56 76C70 66 86 82 100 74C114 66 130 82 144 76C136 92 122 98 114 112L86 112C78 98 64 92 56 76Z', '#2E8550'], ['M88 112L90 126M112 112L110 126', ''], W, ['M84 126H116L112 150H88Z', '#C9A27A'], ['M85 134H115M87 142H113', '']])],
};
export const giraflijn = '';
