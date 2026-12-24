// De kijkdoos: een Nijmeegse straat van geverfd hout, met het echte bord in de voortuin.
import {
  AmbientLight, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight,
  Scene, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { KLEUR as K, bak, gat, groep, lat, paal, rnd, rond, verf, vierkant, vorm, wiebel, zaag, zetZaad } from '../js/hout.js';
import { maakBord } from '../js/bord.js';

const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const glad = (x) => { x = klem(x); return x * x * (3 - 2 * x); };
const veer = (t) => 1 - Math.exp(-6 * t) * Math.cos(11 * t);

const NACHT = { lucht: new Color('#33241f'), grond: new Color('#1d5133') };
const DAG = { lucht: new Color(K.lucht) };

/* ---------- Huizen ---------- */
const raamMat = [], glasDag = new Color('#5d7f86'), glasNacht = new Color('#ffcf70');

function raam(x, y, w, h, bogen) {
  const p = bogen
    ? [[x, y], [x + w, y], [x + w, y + h - w / 2], ...rond(x + w / 2, y + h - w / 2, w / 2, w / 2, 16).slice(1, 8), [x, y + h - w / 2]]
    : vierkant(x, y, w, h);
  return p;
}

export function huis({ omtrek, kleur, ramen, deur, dak, lijst = K.kalk, accent }) {
  const g = new Group(), d = 0.12;
  const s = vorm(wiebel(omtrek, 0.014, 0.5));
  ramen.forEach((r) => s.holes.push(gat(raam(r[0], r[1], r[2], r[3], r[4]).reverse())));
  const muur = zaag(s, kleur, d);
  g.add(muur);
  const b = { bewoners: [] };
  ramen.forEach((r) => {
    const [x, y, w, h] = r;
    const m = new MeshLambertMaterial({ color: glasDag.clone(), emissive: new Color('#000') });
    raamMat.push(m);
    const glas = new Mesh(new PlaneGeometry(w * 1.1, h * 1.1), m);
    glas.position.set(x + w / 2, y + h / 2, -0.2);
    g.add(glas);
    // kozijn: roede en vensterbank
    const kz = zaag(vorm(vierkant(x - 0.05, y - 0.07, w + 0.1, 0.07)), lijst, 0.07); kz.position.z = d; g.add(kz);
    if (!r[5]) {
      const v = lat(0.028, h, 0.03, verf(lijst)); v.position.set(x + w / 2, y + h / 2, 0.02); g.add(v);
      const hh = lat(w, 0.028, 0.03, verf(lijst)); hh.position.set(x + w / 2, y + h * 0.62, 0.02); g.add(hh);
    }
    b.bewoners.push({ x: x + w / 2, y, w, h, vrij: !!r[5] });
  });
  if (deur) {
    const [x, w, h, k] = deur;
    const kz = zaag(vorm(vierkant(x - 0.06, 0, w + 0.12, h + 0.07)), lijst, 0.03); kz.position.z = d; g.add(kz);
    const dr = zaag(vorm(wiebel(vierkant(x, 0, w, h), 0.006)), k, 0.04); dr.position.z = d + 0.03; g.add(dr);
    const rt = zaag(vorm(vierkant(x + w * 0.22, h * 0.6, w * 0.56, h * 0.26)), '#5d7f86', 0.012); rt.position.z = d + 0.07; g.add(rt);
    const kn = zaag(vorm(rond(x + w * 0.84, h * 0.46, 0.028, 0.028, 10)), K.oker, 0.03); kn.position.z = d + 0.07; g.add(kn);
  }
  if (dak) { const dk = zaag(vorm(wiebel(dak.p, 0.012, 0.5)), dak.kleur, 0.09); dk.position.z = d; g.add(dk); }
  (accent || []).forEach((a) => { const m = zaag(vorm(a.p), a.kleur, 0.03); m.position.z = d; g.add(m); });
  g.userData = b;
  return g;
}

export const trap = (w, h, top, n) => { // trapgevel
  const p = [[0, 0], [w, 0], [w, h]]; const sx = (w / 2 - 0.22) / n, sy = (top - h) / n;
  for (let i = 0; i < n; i++) { p.push([w - sx * i - sx, h + sy * i], [w - sx * i - sx, h + sy * (i + 1)]); }
  for (let i = n - 1; i >= 0; i--) { p.push([sx * (i + 1), h + sy * (i + 1)], [sx * (i + 1), h + sy * i]); }
  p.push([0, h]); return p;
};
export const klok = (w, h, top) => {
  const p = [[0, 0], [w, 0], [w, h]];
  const pts = [[0.98, 0], [0.86, 0.18], [0.74, 0.3], [0.7, 0.55], [0.66, 0.78], [0.58, 0.95], [0.5, 1]];
  pts.forEach(([a, b]) => p.push([w * a, h + (top - h) * b]));
  pts.slice(0, -1).reverse().forEach(([a, b]) => p.push([w * (1 - a), h + (top - h) * b]));
  p.push([0, h]); return p;
};

/* ---------- Buren en bezoek ---------- */
function gezicht(huid, wang = '#e9927c') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = huid; g.fillRect(0, 0, 128, 128);
  g.fillStyle = wang; g.globalAlpha = 0.45;
  [[34, 78], [94, 78]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); });
  g.globalAlpha = 1; g.fillStyle = '#2b1d17';
  [[45, 60], [83, 60]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 5, 7, 0, 0, 7); g.fill(); });
  g.strokeStyle = '#2b1d17'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.arc(64, 72, 17, 0.35, Math.PI - 0.35); g.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  return new MeshLambertMaterial({ map: t });
}
const hoofdjes = {};
function hoofd(huid) {
  hoofdjes[huid] = hoofdjes[huid] || gezicht(huid);
  const m = zaag(vorm(rond(0, 0, 0.5, 0.52, 26)), huid, 0.08, { materiaal: hoofdjes[huid] });
  const uv = m.geometry.attributes.uv, p = m.geometry.attributes.position, n = m.geometry.groups[0].count;
  for (let i = 0; i < n; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) / 1.04 + 0.5);
  return m;
}
const HAAR = {
  kort: () => [[-0.54, 0.02], [-0.56, 0.3], [-0.36, 0.6], [0, 0.68], [0.36, 0.6], [0.56, 0.3], [0.54, 0.02], [0.42, 0.26], [0.1, 0.36], [-0.2, 0.28], [-0.42, 0.22]],
  lang: () => [[-0.6, -0.62], [-0.64, 0.2], [-0.42, 0.62], [0, 0.72], [0.42, 0.62], [0.64, 0.2], [0.6, -0.62], [0.42, -0.5], [0.44, 0.1], [0.2, 0.34], [-0.1, 0.3], [-0.44, 0.1], [-0.42, -0.5]],
  knot: () => [[-0.54, 0], [-0.54, 0.34], [-0.3, 0.6], [-0.2, 0.66], [-0.26, 0.86], [0, 1.02], [0.26, 0.86], [0.2, 0.66], [0.3, 0.6], [0.54, 0.34], [0.54, 0], [0.4, 0.28], [0, 0.4], [-0.4, 0.28]],
  krul: () => { const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.12 - (1.24 * i) / 14), r = i % 2 ? 0.74 : 0.62; p.push([Math.cos(a) * r, Math.sin(a) * r + 0.02]); } return [...p.reverse().reverse(), [0.42, 0.16], [0, 0.34], [-0.42, 0.16]]; },
};
export function buur({ huid, haar, kapsel, trui }) {
  const g = new Group();
  const lijf = zaag(vorm([[-0.62, -1.5], [0.62, -1.5], [0.62, -0.78], [0.42, -0.54], [0.16, -0.46], [-0.16, -0.46], [-0.42, -0.54], [-0.62, -0.78]]), trui, 0.08);
  const h = hoofd(huid); h.position.z = 0.05;
  const hr = zaag(vorm(HAAR[kapsel]()), haar, 0.08); hr.position.z = kapsel === 'lang' ? 0.075 : 0.09;
  g.add(lijf, h, hr);
  return g;
}
export function mens({ huid, haar, kapsel, trui, broek, L = 1.5, arm = 0, muts }) {
  const g = new Group(), s = L / 5.2;
  const benen = zaag(vorm([[-0.5, 0], [-0.08, 0], [-0.03, 1.5], [0.03, 1.5], [0.08, 0], [0.5, 0], [0.52, 1.9], [-0.52, 1.9]]), broek, 0.2);
  const lijf = zaag(vorm([[-0.62, 1.75], [0.62, 1.75], [0.72, 3.1], [0.4, 3.55], [-0.4, 3.55], [-0.72, 3.1]]), trui, 0.22); lijf.position.z = 0.04;
  const h = hoofd(huid); h.scale.set(1.35, 1.35, 1.6); h.position.set(0, 4.1, 0.1);
  const hr = zaag(vorm(HAAR[kapsel]()), haar, 0.16); hr.scale.set(1.35, 1.35, 1); hr.position.set(0, 4.1, 0.19);
  const armv = [[-0.13, 0.1], [0.13, 0.1], [0.17, -1.4], [0, -1.55], [-0.17, -1.4]];
  const al = zaag(vorm(armv), trui, 0.18); al.position.set(-0.68, 3.25, 0.12); al.rotation.z = -0.22;
  const ar = zaag(vorm(armv), trui, 0.18); ar.position.set(0.68, 3.25, 0.12); ar.rotation.z = 0.22 + arm;
  g.add(benen, lijf, h, hr, al, ar);
  if (muts) { const m = zaag(vorm([[-0.74, 4.35], [0.74, 4.35], [0.6, 4.75], [0, 5.02], [-0.6, 4.75]]), muts, 0.16); m.position.z = 0.24; g.add(m); }
  g.scale.setScalar(s);
  g.userData.arm = ar; g.userData.arm0 = 0.22 + arm;
  const schar = groep(g);
  return schar;
}

/* ---------- Slinger ---------- */
export function slinger(a, b, doorhang, n, kleuren, maat = 0.26) {
  const g = new Group(), mid = a.clone().lerp(b, 0.5); mid.y -= doorhang;
  const c = new CatmullRomCurve3([a, a.clone().lerp(mid, 0.5).setY(a.y - doorhang * 0.76 - (a.y - b.y) * 0.25), mid, b.clone().lerp(mid, 0.5).setY(b.y - doorhang * 0.76 + (a.y - b.y) * 0.25), b]);
  const touw = new Mesh(new TubeGeometry(c, 48, 0.014, 5), new MeshLambertMaterial({ color: K.walnoot })); touw.castShadow = true;
  g.add(touw);
  const vs = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, p = c.getPointAt(t), r = c.getTangentAt(t);
    const v = zaag(vorm(wiebel([[-maat * 0.46, 0], [0, -maat * 1.1], [maat * 0.46, 0]], maat * 0.03, maat)), kleuren[i % kleuren.length], 0.014);
    v.position.copy(p); v.rotation.y = -Math.atan2(r.z, r.x); const basis = Math.atan2(r.y, Math.hypot(r.x, r.z));
    v.rotation.z = basis; v.userData = { fase: i * 0.7, basis };
    vs.push(v); g.add(v);
  }
  g.userData.vlaggen = vs;
  return g;
}

/* ---------- Boom van twee in elkaar geschoven platen ---------- */
export function boom(h, r, kleur, amp = 0.07) {
  const g = new Group(), st = paal(h, 0.07); g.add(st);
  const pt = rond(0, 0, r, r * 1.12, 18, amp);
  const a = zaag(vorm(pt), kleur, 0.06), b = zaag(vorm(pt), kleur, 0.06);
  a.position.set(0, h + r * 0.55, -0.03); b.rotation.y = Math.PI / 2; b.position.set(-0.03, h + r * 0.55, 0);
  g.add(a, b); g.userData.kruin = [a, b];
  return g;
}

export function gras(w, h, kleur, d = 0.05, dicht = 0.13) {
  const p = [[-w / 2, -0.6]], n = Math.round(w / dicht);
  p.push([w / 2, -0.6]);
  for (let i = n; i >= 0; i--) {
    const x = -w / 2 + (i / n) * w;
    p.push([x + dicht * 0.3, rnd(0, 0.03)], [x + rnd(-0.03, 0.03), h * rnd(0.55, 1)]);
  }
  return zaag(vorm(p), kleur, d);
}

/* ============================================================= */
export async function maakStraat(canvas, { basis = '/assets/beeld/', bord = 'giraf', kwaliteit = 1, vast = false } = {}) {
  zetZaad(2027);
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: vast, alpha: vast });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.background = DAG.lucht.clone();
  scene.fog = new Fog(DAG.lucht.clone(), 16, 46);
  const cam = new PerspectiveCamera(33, 1, 0.1, 90);

  /* licht */
  const hemi = new HemisphereLight('#ffffff', '#cfe0b8', 1.55);
  const amb = new AmbientLight('#fff4e2', 0.55);
  const zon = new DirectionalLight('#fff1d6', 2.5);
  zon.position.set(-5.5, 9, 7.5); zon.target.position.set(0.5, 0.8, -1.5);
  zon.castShadow = true;
  const sm = kwaliteit > 0.8 ? 2048 : 1024;
  zon.shadow.mapSize.set(sm, sm);
  Object.assign(zon.shadow.camera, { left: -8.5, right: 9, top: 8, bottom: -5, near: 1, far: 30 });
  zon.shadow.bias = -0.0006; zon.shadow.normalBias = 0.02; zon.shadow.radius = 3;
  const lampL = new PointLight('#ffc566', 0, 7, 1.4), spotL = new PointLight('#ffdf9e', 0, 7.5, 1.1);
  scene.add(hemi, amb, zon, zon.target, lampL, spotL);

  /* grond */
  const wereld = new Group(); scene.add(wereld);
  const grond = new Mesh(new PlaneGeometry(60, 40), new MeshLambertMaterial({ color: '#3f9560' }));
  grond.rotation.x = -Math.PI / 2; grond.position.set(0, 0, -8); grond.receiveShadow = true; wereld.add(grond);
  const pad = zaag(vorm(wiebel([[-0.5, 0], [0.5, 0], [0.42, 4.6], [-0.42, 4.6]], 0.03, 0.4)), '#e6d8c2', 0.03);
  pad.rotation.x = -Math.PI / 2; pad.position.set(2.62, 0.004, 2.2); wereld.add(pad);

  /* huizenrij */
  const rij = new Group(); rij.position.set(0, 0, -2.6); wereld.add(rij);
  const huizen = [
    [-2.45, huis({ omtrek: [[0, 0], [2.75, 0], [2.75, 2.75], [2.55, 3.05], [2.2, 3.62], [0.55, 3.62], [0.2, 3.05], [0, 2.75]], kleur: K.kalk, deur: [1.82, 0.62, 1.42, K.oranje], ramen: [[0.3, 0.7, 1.2, 1.0, false, true], [0.32, 2.05, 0.85, 0.82], [1.6, 2.05, 0.85, 0.82, false, true]],
      dak: { p: [[-0.14, 2.7], [0.5, 3.8], [2.25, 3.8], [2.89, 2.7], [2.6, 2.7], [2.12, 3.52], [0.63, 3.52], [0.15, 2.7]], kleur: K.oranje }, lijst: K.walnoot })],
    [0.38, huis({ omtrek: klok(2.3, 2.95, 4.5), kleur: K.blauw, deur: [0.3, 0.6, 1.4, K.kalk], ramen: [[1.15, 0.72, 0.85, 0.98], [0.32, 2.0, 0.7, 0.86, true, true], [1.28, 2.0, 0.7, 0.86, true, true]],
      accent: [{ p: vierkant(0, 1.76, 2.3, 0.07), kleur: K.kalk }, { p: rond(1.15, 3.45, 0.24, 0.3, 18), kleur: K.kalk }] })],
    [2.75, huis({ omtrek: [[0, 0], [2.6, 0], [2.6, 2.35], [1.3, 3.95], [0, 2.35]], kleur: K.oker, deur: [1.7, 0.6, 1.36, K.groen], ramen: [[0.32, 0.72, 1.0, 0.95, false, true], [0.82, 2.2, 0.96, 0.8, false, true]],
      dak: { p: [[-0.18, 2.24], [1.3, 4.18], [2.78, 2.24], [2.78, 1.98], [1.3, 3.82], [-0.18, 1.98]], kleur: K.baksteen } })],
    [5.42, huis({ omtrek: trap(2.4, 2.8, 4.2, 3), kleur: K.roze, deur: [1.5, 0.62, 1.4, K.walnoot], ramen: [[0.3, 0.72, 0.9, 0.98], [0.34, 1.98, 0.72, 0.8, false, true], [1.34, 1.98, 0.72, 0.8]],
      accent: [{ p: vierkant(0, 1.74, 2.4, 0.07), kleur: K.kalk }] })],
    [10.4, huis({ omtrek: [[0, 0], [2.7, 0], [2.7, 2.5], [1.35, 4.1], [0, 2.5]], kleur: K.mint, deur: [1.75, 0.6, 1.35, K.walnoot], ramen: [[0.32, 0.75, 1.0, 0.95], [0.85, 2.35, 1.0, 0.78, false, true]],
      dak: { p: [[-0.2, 2.4], [1.35, 4.32], [2.9, 2.4], [2.9, 2.16], [1.35, 3.98], [-0.2, 2.16]], kleur: K.walnoot } })],
    [7.98, huis({ omtrek: trap(2.35, 3.05, 4.55, 4), kleur: K.baksteen, deur: [0.28, 0.6, 1.4, K.groen], ramen: [[1.15, 0.72, 0.9, 0.98], [0.3, 2.05, 0.72, 0.9, true, true], [1.32, 2.05, 0.72, 0.9, true]],
      accent: [{ p: vierkant(0, 1.78, 2.35, 0.07), kleur: K.kalk }, { p: rond(1.175, 3.62, 0.2, 0.2, 18), kleur: K.kalk }] })],
  ];
  huizen.forEach(([x, h], i) => { h.position.set(x, 0, i % 2 ? 0.08 : 0); rij.add(h); });

  /* buren achter de ramen */
  const types = [
    { huid: '#f0c39c', haar: '#7a4a26', kapsel: 'knot', trui: K.oranje }, { huid: '#8d5a3a', haar: '#231713', kapsel: 'krul', trui: K.geel },
    { huid: '#f3cdaa', haar: '#d9d3cb', kapsel: 'kort', trui: K.groen }, { huid: '#d9a273', haar: '#2b1d17', kapsel: 'lang', trui: K.roze },
    { huid: '#f0c39c', haar: '#c9652c', kapsel: 'kort', trui: K.blauw }, { huid: '#a8704a', haar: '#2b1d17', kapsel: 'kort', trui: K.kalk },
    { huid: '#f3cdaa', haar: '#e6c46a', kapsel: 'lang', trui: K.groen }, { huid: '#e2b48a', haar: '#8c867e', kapsel: 'knot', trui: K.lila },
  ];
  const buren = []; let bi = 0;
  huizen.forEach(([, h]) => h.userData.bewoners.filter((b) => b.vrij).forEach((b) => {
    const t = types[bi++ % types.length], m = buur(t), s = Math.min(b.w * 0.6, b.h * 0.56);
    m.scale.setScalar(s); m.position.set(b.x + rnd(-0.06, 0.06), b.y - s * 1.3, -0.13);
    m.userData = { laag: b.y - s * 1.3, hoog: b.y + b.h * 0.42, p: 0, doel: 0, wacht: rnd(0.05, 0.85), fase: rnd(0, 6) };
    h.add(m); buren.push(m);
  }));

  /* tweede rij daken */
  const achter = new Group(); achter.position.z = -5.2; wereld.add(achter);
  [[0.6, 4.6, '#8fb0bd'], [3.6, 4.6, '#cf8a5e'], [6.6, 4.2, '#90b79a'], [9.6, 4.7, '#c6aeb5'], [12.4, 4.2, '#8fb9a0']].forEach(([x, h, k]) => {
    const m = zaag(vorm(wiebel([[-1.5, 0], [1.5, 0], [1.5, h - 1.1], [0, h], [-1.5, h - 1.1]], 0.02, 0.6)), k, 0.1); m.position.x = x; achter.add(m);
  });

  const ver = new Group(); ver.position.z = -15; wereld.add(ver);
  [[-15.5, 1.9, 2.2, '#9fb9b0'], [-12.9, 2.2, 1.7, '#d3a88c'], [-10.9, 1.9, 1.5, '#a9bcc6'], [-7.9, 1.9, 1.5, '#cbb3b6'], [-3.9, 2.0, 1.7, '#9dbca9'], [-1.4, 2.8, 1.6, '#d6b08d']].forEach(([x, h, w, k]) => {
    const m = zaag(vorm(wiebel([[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.8], [0, h], [-w / 2, h - 0.8]], 0.02, 0.6)), k, 0.12); m.position.x = x; ver.add(m);
  });
  const heuvel = zaag(vorm((() => { const p = [[-26, 0], [20, 0]]; for (let i = 30; i >= 0; i--) { const x = -26 + (i / 30) * 46; p.push([x, 1.25 + Math.sin(i * 0.55) * 0.28 + Math.sin(i * 1.3) * 0.12]); } return p; })()), '#7fb894', 0.2); heuvel.position.z = 1.2; ver.add(heuvel);

  /* Stevenstoren */
  const toren = new Group(); toren.position.set(-6.0, 0, -14.6); toren.scale.setScalar(0.43); wereld.add(toren);
  const tk = '#cfa27c';
  toren.add(zaag(vorm(wiebel(vierkant(-1, 0, 2, 5.6), 0.02)), tk, 0.14));
  const t2 = zaag(vorm(wiebel(vierkant(-0.78, 5.5, 1.56, 1.5), 0.02)), '#dcb592', 0.14); t2.position.z = 0.05; toren.add(t2);
  const t3 = zaag(vorm(wiebel([[-0.95, 6.95], [0.95, 6.95], [0.72, 7.5], [0.5, 7.75], [0.52, 8.3], [0.3, 8.62], [0.16, 8.8], [0.12, 9.5], [0, 10], [-0.12, 9.5], [-0.16, 8.8], [-0.3, 8.62], [-0.52, 8.3], [-0.5, 7.75], [-0.72, 7.5]], 0.012, 0.6)), '#5f7f78', 0.14); t3.position.z = 0.02; toren.add(t3);
  const wz = zaag(vorm(rond(0, 6.25, 0.46, 0.46, 24)), K.kalk, 0.05); wz.position.z = 0.19; toren.add(wz);
  const w1 = lat(0.05, 0.36, 0.02, verf(K.walnoot)), w2 = lat(0.05, 0.27, 0.02, verf(K.walnoot));
  w1.geometry.translate(0, 0.16, 0); w2.geometry.translate(0, 0.11, 0);
  w1.position.set(0, 6.25, 0.26); w2.position.set(0, 6.25, 0.27); toren.add(w1, w2);
  [[-0.45, 3.4], [0.45, 3.4], [-0.45, 1.6], [0.45, 1.6]].forEach(([x, y]) => { const r = zaag(vorm([[x - 0.17, y], [x + 0.17, y], [x + 0.17, y + 0.8], [x, y + 1.05], [x - 0.17, y + 0.8]]), '#8d6548', 0.03); r.position.z = 0.14; toren.add(r); });

  /* Waalbrug, zoals in het logo, met de vlag uit */
  const brug = new Group(); brug.position.set(5.4, -0.95, -13); wereld.add(brug);
  const boog = (r1x, r1y, r2x, r2y) => {
    const p = []; for (let i = 0; i <= 36; i++) { const a = Math.PI * (i / 36); p.push([Math.cos(a) * r1x, Math.sin(a) * r1y]); }
    for (let i = 36; i >= 0; i--) { const a = Math.PI * (i / 36); p.push([Math.cos(a) * r2x, Math.sin(a) * r2y]); }
    return p;
  };
  const bm = '#4a362d';
  const bg = zaag(vorm(boog(7.4, 7.9, 6.75, 7.2)), bm, 0.5, { seg: 4 }); bg.position.y = 1.2; brug.add(bg);
  for (let i = -5; i <= 5; i++) { const x = i * 1.12, y = 1.2 + 7.2 * Math.sqrt(1 - (x / 6.75) ** 2); const h = lat(0.09, y - 2.9, 0.09, verf(bm)); h.position.set(x, 2.9 + (y - 2.9) / 2, 0.25); brug.add(h); }
  const dek = zaag(vorm(wiebel(vierkant(-9, 2.62, 26, 0.34), 0.012, 1.4)), bm, 0.7); brug.add(dek);
  const brugslinger = slinger(new Vector3(-5.9, 5.6, 0.75), new Vector3(5.9, 5.6, 0.75), 1.25, 15, [K.oranje, K.groen], 0.86); brug.add(brugslinger);

  /* wolken aan touwtjes, zon en maan op een stokje */
  const wolken = [];
  const wolkvorm = () => { const p = []; const b = [[-1, 0, 0.42], [-0.45, 0.3, 0.55], [0.25, 0.36, 0.6], [0.9, 0.04, 0.44]]; for (let a = Math.PI; a >= 0; a -= 0.13) { let r = 0; b.forEach(([x, y, q]) => { const cx = Math.cos(a), cy = Math.sin(a), pr = x * cx + y * cy, d2 = x * x + y * y - pr * pr; if (d2 < q * q) r = Math.max(r, pr + Math.sqrt(q * q - d2)); }); p.push([Math.cos(a) * r, Math.sin(a) * r]); } p.push([1.3, -0.22], [-1.38, -0.22]); return p; };
  [[-1.2, 6.2, -7.6, 0.8], [4.2, 7.0, -8.6, 1.1], [8.6, 6.4, -7.8, 0.9], [-9.6, 8.2, -10, 1.2], [-4.6, 9.4, -11, 1.0]].forEach(([x, y, z, s], i) => {
    const g = new Group(), w = zaag(vorm(wolkvorm()), K.kalk, 0.08, { schaduw: false }); w.scale.setScalar(s);
    const dr = new Mesh(new PlaneGeometry(0.018, 9), new MeshBasicMaterial({ color: '#8b9ea0', side: DoubleSide })); dr.position.set(0, 4.5 + s * 0.5, 0.02);
    g.add(w, dr); g.position.set(x, y, z); g.userData = { x, f: i * 1.7 }; wolken.push(g); wereld.add(g);
  });
  const zonS = zaag(vorm(rond(0, 0, 0.85, 0.85, 40)), K.geel, 0.1, { schaduw: false });
  const zonG = groep(zonS); zonG.position.set(-0.6, 5.2, -11.4); wereld.add(zonG);
  const maanP = []; for (let i = 0; i <= 22; i++) { const a = -1.25 + (i / 22) * (Math.PI * 2 - 0.9); maanP.push([Math.cos(a + 0.45 + 0.8) * 0.72, Math.sin(a + 0.45 + 0.8) * 0.72]); }
  for (let i = 18; i >= 0; i--) { const a = -0.72 + (i / 18) * (Math.PI * 2 - 1.95); maanP.push([Math.cos(a + 1.25) * 0.58 + 0.28, Math.sin(a + 1.25) * 0.58 + 0.12]); }
  const maanM = new MeshBasicMaterial({ color: '#ffe3a1', fog: false });
  const maan = new Mesh(zaag(vorm(maanP), K.oker, 0.05).geometry, maanM); const maanG = groep(maan); maanG.position.set(-2.9, 6.2, -11.2); wereld.add(maanG);
  const sterM = new MeshBasicMaterial({ color: '#ffe9bd', transparent: true, opacity: 0, fog: false });
  const sterG = new PlaneGeometry(0.09, 0.09);
  const sterren = new Group();
  for (let i = 0; i < 46; i++) { const s = new Mesh(sterG, sterM); s.position.set(rnd(-4.2, 16), rnd(5.4, 12.5), -14.5); s.rotation.z = rnd(0, 1.5); s.scale.setScalar(rnd(0.5, 1.5)); sterren.add(s); }
  wereld.add(sterren);

  /* ooievaar die overvliegt */
  const ooi = new Group();
  const olijf = zaag(vorm(wiebel([[-0.75, 0.02], [-0.3, 0.2], [0.3, 0.2], [0.62, 0.36], [0.86, 0.38], [0.98, 0.3], [0.92, 0.2], [0.7, 0.18], [0.4, -0.06], [0, -0.16], [-0.4, -0.08]], 0.006, 0.3)), K.kalk, 0.06, { schaduw: false });
  const snavel = zaag(vorm([[0.95, 0.33], [1.5, 0.2], [0.94, 0.22]]), K.oranje, 0.05, { schaduw: false });
  const poten = zaag(vorm([[-0.72, 0.04], [-1.32, 0.0], [-1.32, -0.05], [-0.72, -0.04]]), K.oranje, 0.04, { schaduw: false });
  const oog = zaag(vorm(rond(0.86, 0.31, 0.03, 0.03, 8)), K.walnoot, 0.02, { schaduw: false }); oog.position.z = 0.06;
  const pak = zaag(vorm(wiebel([[1.28, 0.2], [1.4, 0.06], [1.6, -0.2], [1.42, -0.44], [1.14, -0.44], [0.98, -0.2], [1.18, 0.06]], 0.006, 0.4)), K.oranje, 0.09, { schaduw: false });
  const vleugelP = [[0.3, 0], [0.22, 0.75], [0.02, 1.2], [-0.2, 1.28], [-0.36, 1.1], [-0.42, 0.6], [-0.36, 0]];
  const vl1 = zaag(vorm(vleugelP), K.kalk, 0.04, { schaduw: false }), vl2 = zaag(vorm(vleugelP), K.kalk, 0.04, { schaduw: false });
  const pt = [[0.1, 0.98], [0.02, 1.2], [-0.2, 1.28], [-0.36, 1.1], [-0.39, 0.84]];
  const tip1 = zaag(vorm(pt), K.walnoot, 0.05, { schaduw: false }), tip2 = zaag(vorm(pt), K.walnoot, 0.05, { schaduw: false });
  tip1.position.z = tip2.position.z = -0.005;
  const vg1 = groep(vl1, tip1), vg2 = groep(vl2, tip2); vg1.position.set(0, 0.12, 0.05); vg2.position.set(0, 0.12, -0.02);
  ooi.add(vg2, olijf, snavel, poten, oog, pak, vg1); ooi.position.set(-14, 6.2, -4.4); wereld.add(ooi);
  const vlucht = { t: -1 };

  /* voortuin */
  const tuin = new Group(); wereld.add(tuin);
  const heg = (x, w) => { const p = [[0, 0], [w, 0]]; const n = Math.round(w / 0.28); for (let i = n; i >= 0; i--) p.push([(i / n) * w, 0.52 + rnd(-0.03, 0.05)]); const m = zaag(vorm(p), '#2a7647', 0.3); m.position.set(x, 0, -0.95); return m; };
  tuin.add(heg(-9.6, 7.8), heg(3.9, 9));
  // hekje
  for (let i = 0; i < 9; i++) { const x = -1.72 + i * 0.42; if (x > 1.75) break; const l = zaag(vorm([[0, 0], [0.2, 0], [0.2, 0.62], [0.1, 0.78], [0, 0.62]]), K.kalk, 0.045); l.position.set(x, 0, -0.85 + rnd(-0.01, 0.01)); l.rotation.z = rnd(-0.02, 0.02); tuin.add(l); }
  [0.2, 0.46].forEach((y) => { const l = lat(3.7, 0.07, 0.03, verf(K.kalk)); l.position.set(0, y, -0.88); tuin.add(l); });
  const b1 = boom(1.25, 0.72, '#3f9a62'); b1.position.set(-6.6, 0, -1.9); tuin.add(b1);
  const b2 = boom(1.5, 0.72, K.oker, 0.05); b2.position.set(4.9, 0, 0.1); tuin.add(b2);
  const b3 = boom(2.5, 1.15, '#2f8a55'); b3.position.set(8.2, 0, -0.8); tuin.add(b3);
  const b4 = boom(2.4, 1.1, '#59ab74'); b4.position.set(-11.5, 0, -3); tuin.add(b4);
  // lantaarn
  const lamp = new Group();
  const lp = paal(3.5, 0.045, K.walnoot); lamp.add(lp);
  const glasM = new MeshLambertMaterial({ color: '#f4e6c6', emissive: new Color('#000') });
  const lg = new Mesh(zaag(vorm([[-0.15, 0], [0.15, 0], [0.21, 0.38], [-0.21, 0.38]]), K.kalk, 0.22).geometry, glasM); lg.position.set(0, 3.5, -0.11); lamp.add(lg);
  const lk = zaag(vorm([[-0.27, 0], [0.27, 0], [0.08, 0.2], [-0.08, 0.2]]), K.walnoot, 0.3); lk.position.set(0, 3.88, -0.15); lamp.add(lk);
  lamp.position.set(-2.55, 0, -0.35); tuin.add(lamp); lampL.position.set(-2.4, 3.5, 0.45); spotL.position.set(-1.2, 2.7, 3.2);
  // bloemen (gladiolen, knipoog naar de stad)
  const gladiool = (x, z, k, s = 1) => { const g = new Group(); const st = zaag(vorm([[-0.02, 0], [0.02, 0], [0.014, 0.95], [-0.014, 0.95]]), K.groen, 0.02); g.add(st);
    const bl = zaag(vorm([[0, 0], [0.16, 0.42], [0.03, 0.14]]), K.groen, 0.02); g.add(bl); const bl2 = zaag(vorm([[0, 0], [-0.13, 0.5], [-0.03, 0.14]]), '#3f9a62', 0.02); g.add(bl2);
    for (let i = 0; i < 6; i++) { const f = zaag(vorm(rond(0, 0, 0.085 - i * 0.009, 0.075 - i * 0.008, 7, 0.16)), k, 0.03); f.position.set(i % 2 ? 0.05 : -0.05, 0.42 + i * 0.1, 0.012 + i * 0.002); g.add(f); }
    g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.z = rnd(-0.06, 0.06); g.userData.f = rnd(0, 6); return g; };
  const bloemen = [[-3.5, 0.55, K.oranje, 1], [-3.2, 0.7, K.roze, 0.85], [-3.85, 0.75, K.kalk, 0.8], [3.75, 0.9, K.roze, 0.95], [4.05, 0.7, K.oranje, 1.05], [3.5, 1.05, K.kalk, 0.78], [-6.2, 0.6, K.oranje, 1], [-5.9, 0.8, K.roze, 0.9], [6.3, 0.8, K.oranje, 1]].map((a) => gladiool(...a));
  bloemen.forEach((b) => tuin.add(b));
  // grasranden, laag voor laag
  const gr = [[1.35, 0.17, '#3b9a60'], [2.35, 0.2, '#2f8c55'], [3.2, 0.24, K.groen]].map(([z, h, k]) => { const m = gras(30, h, k, 0.012); m.position.set(0, 0, z); tuin.add(m); return m; });
  // kat op het hek
  const kat = new Group();
  kat.add(zaag(vorm([[-0.2, 0], [0.18, 0], [0.2, 0.2], [0.13, 0.34], [0.15, 0.46], [0.16, 0.62], [0.08, 0.56], [-0.03, 0.56], [-0.11, 0.62], [-0.1, 0.44], [-0.14, 0.32], [-0.22, 0.18]]), K.walnoot, 0.05));
  const staart = zaag(vorm([[0, 0], [0.07, 0], [0.1, -0.22], [0.2, -0.34], [0.16, -0.4], [0.03, -0.28]]), K.walnoot, 0.04); staart.position.set(0.12, 0.04, 0.05); kat.add(staart);
  [[-0.03, 0.47], [0.08, 0.47]].forEach(([x, y]) => { const o = zaag(vorm(rond(x, y, 0.02, 0.026, 8)), K.geel, 0.01); o.position.z = 0.05; kat.add(o); });
  kat.position.set(1.35, 0.72, -0.87); tuin.add(kat);

  const straatslinger = slinger(new Vector3(-2.55, 3.95, -0.35), new Vector3(6.9, 4.05, -2.2), 0.5, 23, [K.oranje, K.groen], 0.32); tuin.add(straatslinger);

  /* het bezoek dat aan het eind opklapt, als in een pop-upboek */
  const bezoek = [
    [-1.75, 0.5, 0.35, { huid: '#f3cdaa', haar: '#d9d3cb', kapsel: 'kort', trui: K.groen, broek: '#6b5a4e', L: 1.55, arm: 2.4 }],
    [-2.5, 0.75, 0.42, { huid: '#f0c39c', haar: '#a7a09a', kapsel: 'knot', trui: K.roze, broek: K.blauw, L: 1.45, arm: 0.3 }],
    [1.75, 0.55, -0.35, { huid: '#8d5a3a', haar: '#231713', kapsel: 'krul', trui: K.geel, broek: K.walnoot, L: 1.6, arm: 2.2 }],
    [2.45, 0.95, -0.5, { huid: '#f0c39c', haar: '#c9652c', kapsel: 'lang', trui: K.oranje, broek: '#58748a', L: 1.5, arm: 0.2 }],
    [1.62, 1.35, -0.3, { huid: '#d9a273', haar: '#2b1d17', kapsel: 'kort', trui: K.blauw, broek: K.groen, L: 0.95, arm: 2.6 }],
    [-1.5, 1.4, 0.3, { huid: '#f3cdaa', haar: '#e6c46a', kapsel: 'knot', trui: K.mint, broek: K.oranje, L: 0.88, arm: 0.4 }],
  ].map(([x, z, ry, o], i) => { const m = mens(o); m.position.set(x, 0.01, z); m.rotation.y = ry; m.rotation.x = -Math.PI / 2; m.visible = false; m.userData = { arm: m.children[0].userData.arm, arm0: m.children[0].userData.arm0, w: i * 0.09, zwaai: o.arm > 1 }; tuin.add(m); return m; });

  /* alles wat stilstaat samenvoegen */
  bak(rij, new Set(buren));
  [achter, ver].forEach((g) => bak(g));
  bak(toren, new Set([w1, w2]));
  bak(brug, new Set(brugslinger.userData.vlaggen));
  bak(tuin, new Set([b1, b2, b3, b4, ...bloemen, ...gr, kat, ...straatslinger.userData.vlaggen, ...bezoek]));
  [b1, b2, b3, b4, ...bloemen].forEach((g) => bak(g));
  bak(kat, new Set([staart])); buren.forEach((g) => bak(g));

  /* het bord */
  let b = await maakBord(bord, basis);
  const bordG = new Group(); bordG.add(b.groep); wereld.add(bordG);
  const val = { t: 9, van: 0 };

  /* ---------- toestand ---------- */
  const S = { t: 0, tz: 0, nacht: 0, nachtZacht: 0, mx: 0, my: 0, mxz: 0, myz: 0, w: 1, h: 1, klok: 0, nachtstand: false, opbouw: vast ? 1 : 0, buurt: 0 };
  const KF_L = [ // liggend scherm
    { t: 0, p: [-1.75, 1.8, 9.5], q: [-1.95, 2.42, 0] },
    { t: 0.26, p: [1.0, 1.9, 5.7], q: [-1.2, 2.12, 0] },
    { t: 0.46, p: [4.3, 2.0, 3.0], q: [-0.95, 1.8, -0.1] },
    { t: 0.7, p: [-1.4, 1.6, 8.6], q: [-1.8, 2.35, 0] },
    { t: 1, p: [-1.6, 3.6, 14.6], q: [-0.6, 3.5, -2] },
  ];
  const KF_P = [ // staand scherm
    { t: 0, p: [0, 1.8, 10.6], q: [0, 2.95, 0] },
    { t: 0.26, p: [0.9, 1.9, 7.6], q: [0, 2.75, 0] },
    { t: 0.46, p: [5.2, 1.7, 3.6], q: [0, 2.5, 0.1] },
    { t: 0.7, p: [-0.9, 1.7, 10], q: [0, 2.95, 0] },
    { t: 1, p: [-0.4, 3.9, 17.5], q: [0.2, 4.9, -2] },
  ];
  const P = new Vector3(), Q = new Vector3(), A = new Vector3(), B = new Vector3();
  function camera() {
    const asp = S.w / S.h, KF = asp > 1.05 ? KF_L : KF_P, t = S.tz;
    let i = 0; while (i < KF.length - 2 && t > KF[i + 1].t) i++;
    const a = KF[i], c = KF[i + 1], k = glad((t - a.t) / (c.t - a.t));
    P.fromArray(a.p).lerp(A.fromArray(c.p), k); Q.fromArray(a.q).lerp(B.fromArray(c.q), k);
    // bij de draai om het bord heen niet door het bord snijden
    if (asp > 1.05) { const smal = klem((1.75 - asp) / 0.75); P.z += smal * 1.6; Q.x += smal * 0.55; }
    P.x += S.mxz * 0.42; P.y += S.myz * -0.2;
    cam.position.copy(P); cam.lookAt(Q);
  }
  const lucht = new Color(), c1 = new Color();
  function licht() {
    const n = S.nachtZacht;
    lucht.copy(DAG.lucht).lerp(NACHT.lucht, n);
    scene.background.copy(lucht); scene.fog.color.copy(lucht);
    hemi.intensity = 1.55 - n * 1.18; amb.intensity = 0.55 - n * 0.2; zon.intensity = 2.5 - n * 2.12;
    zon.color.set('#fff1d6').lerp(c1.set('#cdb6ff'), n);
    lampL.intensity = n * 16; spotL.intensity = n * 9;
    glasM.emissive.set('#ffc34d').multiplyScalar(n);
    const flik = n > 0.02;
    raamMat.forEach((m, i) => { const aan = klem((n - (i % 7) * 0.09) * 3); m.color.copy(glasDag).lerp(glasNacht, aan * 0.6); m.emissive.set('#d98a24').multiplyScalar(flik ? aan * (i % 5 === 3 ? 0.12 : 1) : 0); });
    sterM.opacity = klem(n * 1.6 - 0.5); sterren.visible = n > 0.3;
    zonG.position.y = 5.2 - n * 8; maanG.position.y = -2 + n * 9; maanG.visible = n > 0.05;
  }

  function stap(dt) {
    S.klok += dt; const k = S.klok, e = 1 - Math.exp(-dt * 5);
    S.tz += (S.t - S.tz) * (vast ? 1 : e); S.mxz += (S.mx - S.mxz) * e * 0.6; S.myz += (S.my - S.myz) * e * 0.6;
    const doelN = Math.max(S.nachtstand ? 1 : 0, glad((S.tz - 0.5) / 0.13) * (1 - glad((S.tz - 0.82) / 0.1)));
    S.nachtZacht += (doelN - S.nachtZacht) * (vast ? 1 : 1 - Math.exp(-dt * 4));
    licht();

    [straatslinger, brugslinger].forEach((g, gi) => g.userData.vlaggen.forEach((v) => { const w = Math.sin(k * 2.6 + v.userData.fase) * 0.12 + S.schok * Math.sin(k * 19 + v.userData.fase) * 0.5; v.rotation.x = w * (gi === 1 ? 0.8 : 1); v.rotation.z = v.userData.basis + w * 0.35; }));
    wolken.forEach((w) => { w.position.x = w.userData.x + Math.sin(k * 0.14 + w.userData.f) * 0.55; w.rotation.z = Math.sin(k * 0.5 + w.userData.f) * 0.025; });
    [b1, b2, b3, b4].forEach((x, i) => { x.rotation.z = Math.sin(k * 0.9 + i * 2) * 0.012 + S.schok * Math.sin(k * 24 + i) * 0.03; });
    bloemen.forEach((x) => { x.rotation.x = Math.sin(k * 1.4 + x.userData.f) * 0.05; });
    gr.forEach((x, i) => { x.position.x = Math.sin(k * 0.7 + i) * 0.02 + S.schok * Math.sin(k * 40 + i * 2) * 0.05; });
    staart.rotation.z = Math.sin(k * 1.8) * 0.28; kat.position.y = 0.72 + S.schok * Math.abs(Math.sin(k * 15)) * 0.3;
    const nu = new Date(); w1.rotation.z = -(nu.getMinutes() / 60) * Math.PI * 2; w2.rotation.z = -((nu.getHours() % 12) / 12 + nu.getMinutes() / 720) * Math.PI * 2;
    S.schok *= Math.exp(-dt * 3.4);

    // buren
    const buurtAan = S.buurt || S.tz > 0.8 ? 1 : 0;
    buren.forEach((m) => { const u = m.userData; const aan = buurtAan && (S.klok - S.buurtT > u.wacht || S.tz > 0.8); const doel = aan && S.nachtZacht < 0.6 ? 1 : 0; u.p += (doel - u.p) * (1 - Math.exp(-dt * 7)); m.position.y = u.laag + (u.hoog - u.laag) * u.p; m.rotation.z = Math.sin(k * 2.2 + u.fase) * 0.07 * u.p; m.visible = u.p > 0.02; });
    // bezoek klapt op
    bezoek.forEach((m) => { const p = klem((S.tz - 0.82 - m.userData.w * 0.24) / 0.055); m.visible = p > 0.001; m.rotation.x = -Math.PI / 2 * (1 - (p >= 1 ? 1 : 1 - Math.pow(1 - p, 3))); if (m.userData.zwaai) m.userData.arm.rotation.z = m.userData.arm0 + Math.sin(k * 6 + m.userData.w * 40) * 0.22; });
    // bord valt de tuin in
    if (val.t < 2) {
      val.t += dt; const vt = val.t, d = 0.42;
      if (vt < d) { bordG.position.y = 5.2 * (1 - (vt / d) * (vt / d)); bordG.rotation.z = 0.05 * (1 - vt / d); }
      else { if (!val.klap) { val.klap = true; S.schok = 1; S.buurt = 1; S.buurtT = S.klok; api.opKlap && api.opKlap(); if (vlucht.t < 0) vlucht.t = 0; } const q = vt - d; bordG.position.y = -0.1 * Math.exp(-7 * q) * Math.cos(20 * q); bordG.rotation.z = 0.05 * Math.exp(-5 * q) * Math.sin(16 * q); }
    } else { bordG.rotation.z = Math.sin(k * 1.1) * 0.004; bordG.position.y = 0; }
    // ooievaar
    if (vlucht.t >= 0) {
      vlucht.t += dt; const p = vlucht.t / 9; ooi.visible = true;
      ooi.position.set(-2.6 + p * 17, 5.25 + Math.pow(1 - p, 4) * 5 + Math.sin(p * 7) * 0.25, -4.2); ooi.rotation.z = -Math.pow(1 - p, 3) * 0.75 + Math.cos(p * 7) * 0.06;
      const sl = Math.sin(k * 5.2) * 0.75; vg1.rotation.x = 0.35 + sl; vg2.rotation.x = -0.35 - sl;
      if (p > 1) vlucht.t = -1;
    } else ooi.visible = false;
    b.tik(dt);
    camera();
    renderer.render(scene, cam);
  }
  S.schok = 0; S.buurtT = 0;

  function maat() {
    const r = canvas.getBoundingClientRect(); S.w = Math.max(1, r.width); S.h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, kwaliteit > 0.8 ? 2 : 1.5));
    renderer.setSize(S.w, S.h, false);
    const asp = S.w / S.h; cam.aspect = asp; cam.fov = asp > 1.05 ? 33 : 36; cam.updateProjectionMatrix();
    brug.scale.setScalar(asp > 1.05 ? 1 : 0.66); brug.position.y = asp > 1.05 ? -0.95 : -0.1; wolken.forEach((w, i) => { w.visible = asp > 1.05 || i > 2; });
  }
  maat();

  let loopt = false, vorig = 0, traag = 0, meet = 0;
  function lus(ts) {
    if (!loopt) return; requestAnimationFrame(lus);
    const dt = Math.min(0.05, (ts - vorig) / 1000 || 0.016); vorig = ts;
    if (meet < 90) { meet++; if (dt > 0.034) traag++; if (meet === 90 && traag > 45) { renderer.setPixelRatio(1); renderer.setSize(S.w, S.h, false); zon.shadow.mapSize.set(1024, 1024); if (zon.shadow.map) { zon.shadow.map.dispose(); zon.shadow.map = null; } } }
    stap(dt);
  }
  const api = {
    start() { if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(lus); } },
    stop() { loopt = false; },
    stap, maat,
    scroll(t) { S.t = klem(t); if (vast) S.tz = S.t; },
    muis(x, y) { S.mx = x; S.my = y; },
    naam(n, o, d) { b.naam(n, o, d); },
    nachtstand(aan) { S.nachtstand = aan; },
    plof() { val.t = 0; val.klap = false; S.buurt = 0; },
    vlieg() { if (vlucht.t < 0) vlucht.t = 0; },
    zet(o) { Object.assign(S, o); }, S,
    async bord(soort, naam, onder) { if (soort === b.soort) return; const n = await maakBord(soort, basis); bordG.remove(b.groep); b.weg(); b = n; bordG.add(b.groep); if (naam) b.naam(naam, onder, true); api.plof(); },
    opKlap: null, renderer, scene, cam, licht: { hemi, amb, zon },
    delen: { wereld, grond, pad, rij, huizen: huizen.map((h) => h[1]), buren, achter, ver, heuvel, toren, brug, brugslinger, wolken, zonG, maanG, ooi, tuin, bomen: [b1, b2, b3, b4], lamp, bloemen, gr, kat, straatslinger, bezoek, bordG, bord: () => b },
  };
  return api;
}
