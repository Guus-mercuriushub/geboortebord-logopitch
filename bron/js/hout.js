// Gereedschap om alles uit "hout" te zagen: geverfde platen met een zichtbare multiplexrand.
import {
  CanvasTexture, Color, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, RepeatWrapping,
  Shape, Path, SRGBColorSpace, Vector2, BoxGeometry, CylinderGeometry, BufferGeometry, BufferAttribute, Matrix4,
} from 'three';

export const KLEUR = {
  zand: '#F5EDE0', kalk: '#FBF7F0', walnoot: '#3A2A23', oranje: '#EF7D2D', groen: '#2E8550',
  oker: '#E9A93A', hout: '#C9A27A', geel: '#F9A602', lucht: '#B9DEE8', mint: '#A9CDB4',
  lila: '#D3C3CB', roze: '#E08BB6', blauw: '#C3D8EC', turkoois: '#9FD2CB', baksteen: '#C4603F',
};

let zaad = 7;
export const zetZaad = (n) => { zaad = n; };
export const rnd = (a = 0, b = 1) => {
  zaad = (zaad * 16807) % 2147483647;
  return a + ((zaad - 1) / 2147483646) * (b - a);
};

/* ---------- Texturen ---------- */
let _verf, _multiplex, _hout;

export function verfTextuur() {
  if (_verf) return _verf;
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#f3f3f3'; g.fillRect(0, 0, S, S);
  zetZaad(41);
  for (let i = 0; i < 900; i++) {
    const y = rnd(0, S), x = rnd(0, S), l = rnd(60, 300), licht = rnd() > 0.5;
    g.strokeStyle = licht ? `rgba(255,255,255,${rnd(0.08, 0.35)})` : `rgba(120,110,100,${rnd(0.03, 0.13)})`;
    g.lineWidth = rnd(0.6, 3.4);
    for (const ox of [0, -S]) {
      g.beginPath();
      g.moveTo(x + ox, y);
      g.bezierCurveTo(x + ox + l * 0.3, y + rnd(-3, 3), x + ox + l * 0.6, y + rnd(-3, 3), x + ox + l, y + rnd(-2, 2));
      g.stroke();
    }
  }
  _verf = new CanvasTexture(c);
  _verf.wrapS = _verf.wrapT = RepeatWrapping;
  _verf.repeat.set(0.55, 0.55);
  _verf.colorSpace = SRGBColorSpace;
  _verf.anisotropy = 4;
  return _verf;
}

function multiplexTextuur() {
  if (_multiplex) return _multiplex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  const lagen = ['#e3c79f', '#b98d5f', '#dcbc90', '#a97e52', '#e0c398', '#b58a5c', '#e6cca6'];
  lagen.forEach((k, i) => { g.fillStyle = k; g.fillRect(0, (i * 64) / 7, 128, 64 / 7 + 1); });
  zetZaad(9);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(70,45,25,${rnd(0.04, 0.16)})`;
    g.fillRect(rnd(0, 128), rnd(0, 64), rnd(1, 5), rnd(1, 3));
  }
  _multiplex = new CanvasTexture(c);
  _multiplex.wrapS = _multiplex.wrapT = RepeatWrapping;
  _multiplex.colorSpace = SRGBColorSpace;
  return _multiplex;
}

export function houtTextuur() {
  if (_hout) return _hout;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d6b48b'; g.fillRect(0, 0, 256, 512);
  zetZaad(23);
  for (let i = 0; i < 70; i++) {
    const x = rnd(0, 256);
    g.strokeStyle = `rgba(110,72,40,${rnd(0.08, 0.3)})`;
    g.lineWidth = rnd(0.6, 2.6);
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + rnd(-14, 14), 170, x + rnd(-14, 14), 340, x + rnd(-6, 6), 512);
    g.stroke();
  }
  _hout = new CanvasTexture(c);
  _hout.wrapS = _hout.wrapT = RepeatWrapping;
  _hout.colorSpace = SRGBColorSpace;
  return _hout;
}

/* ---------- Materialen (gedeeld per kleur) ---------- */
const _mat = new Map();
export function verf(kleur) {
  if (!_mat.has(kleur)) {
    _mat.set(kleur, new MeshLambertMaterial({ color: new Color(kleur), map: verfTextuur() }));
  }
  return _mat.get(kleur);
}
const _rand = new Map();
export function rand(d) {
  const k = d.toFixed(3);
  if (!_rand.has(k)) {
    const t = multiplexTextuur().clone();
    t.needsUpdate = true;
    t.repeat.set(1.4, 1 / d);
    _rand.set(k, new MeshLambertMaterial({ map: t }));
  }
  return _rand.get(k);
}

/* ---------- Vormen ---------- */
// Maakt een rechte lijn net-niet-recht, zoals met een decoupeerzaag.
export function wiebel(punten, amp = 0.012, stap = 0.35) {
  const uit = [];
  for (let i = 0; i < punten.length; i++) {
    const a = punten[i], b = punten[(i + 1) % punten.length];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(L / stap));
    for (let k = 0; k < n; k++) {
      const t = k / n, j = k === 0 ? amp * 0.5 : amp;
      uit.push([a[0] + dx * t + rnd(-j, j), a[1] + dy * t + rnd(-j, j)]);
    }
  }
  return uit;
}
export const vorm = (p) => new Shape(p.map(([x, y]) => new Vector2(x, y)));
export const gat = (p) => new Path(p.map(([x, y]) => new Vector2(x, y)));
export const vierkant = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function rond(cx, cy, rx, ry = rx, n = 28, amp = 0) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = 1 + (amp ? rnd(-amp, amp) : 0);
    p.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return p;
}

// Zaag een vorm uit een plaat van dikte d.
export function zaag(shape, kleur, d = 0.06, opt = {}) {
  const geo = new ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: opt.seg || 10 });
  const m = new Mesh(geo, [opt.materiaal || verf(kleur), rand(d)]);
  m.castShadow = opt.schaduw !== false;
  m.receiveShadow = true;
  return m;
}

export function paal(h, r = 0.05, kleur = '#C9A27A') {
  const m = new Mesh(new CylinderGeometry(r, r, h, 10), new MeshLambertMaterial({ map: houtTextuur(), color: kleur === '#C9A27A' ? '#ffffff' : kleur }));
  m.castShadow = m.receiveShadow = true;
  m.position.y = h / 2;
  return m;
}
export function lat(w, h, d, mat) {
  const m = new Mesh(new BoxGeometry(w, h, d), mat || new MeshLambertMaterial({ map: houtTextuur() }));
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const groep = (...k) => { const g = new Group(); k.forEach((x) => x && g.add(x)); return g; };

/* Bakt een stilstaande groep tot één mesh per materiaal: veel minder werk voor de videokaart. */
export function bak(g, dynamisch = new Set()) {
  g.updateMatrixWorld(true);
  const inv = new Matrix4().copy(g.matrixWorld).invert(), emmers = new Map(), weg = [];
  const loop = (o) => {
    if (dynamisch.has(o)) return;
    if (o.isMesh) {
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      geo.applyMatrix4(new Matrix4().multiplyMatrices(inv, o.matrixWorld));
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const gr = geo.groups.length && mats.length > 1 ? geo.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }];
      gr.forEach((r) => {
        const m = mats[r.materialIndex], k = m.uuid + o.castShadow;
        if (!emmers.has(k)) emmers.set(k, { m, sch: o.castShadow, d: [] });
        emmers.get(k).d.push([geo, r.start, r.count]);
      });
      weg.push(o);
    }
    [...o.children].forEach(loop);
  };
  loop(g);
  weg.forEach((o) => { if (![...o.children].some((c) => dynamisch.has(c))) o.removeFromParent(); });
  emmers.forEach(({ m, sch, d }) => {
    const n = d.reduce((a, x) => a + x[2], 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
    let i = 0;
    d.forEach(([geo, s, c]) => {
      P.set(geo.attributes.position.array.subarray(s * 3, (s + c) * 3), i * 3);
      N.set(geo.attributes.normal.array.subarray(s * 3, (s + c) * 3), i * 3);
      U.set(geo.attributes.uv.array.subarray(s * 2, (s + c) * 2), i * 2); i += c;
    });
    const b = new BufferGeometry();
    b.setAttribute('position', new BufferAttribute(P, 3)); b.setAttribute('normal', new BufferAttribute(N, 3)); b.setAttribute('uv', new BufferAttribute(U, 2));
    const mesh = new Mesh(b, m); mesh.castShadow = sch; mesh.receiveShadow = true; g.add(mesh);
  });
}
