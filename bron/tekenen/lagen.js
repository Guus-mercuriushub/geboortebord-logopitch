// Tekent de losse stukken van de opening: dezelfde houten wereld, maar elk stuk apart en met een doorzichtige achtergrond.
import { AmbientLight, Box3, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, Scene, Vector3, WebGLRenderer } from 'three';
import { KLEUR as K, paal, rond, vierkant, vorm, wiebel, zaag, zetZaad, lat, verf } from '../js/hout.js';
import { maakBord } from '../js/bord.js';
import { boom, buur, huis } from './straat.js';

const r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0);
// tekent een groep, px per eenheid, en geeft plaatje + plek terug
function schiet(g, ppe, { kijk = [0.1, 0.07, 1], schaduw = true, zonK = 2.35 } = {}) {
  const s = new Scene(), hemi = new HemisphereLight('#ffffff', '#dfe6cf', 1.6), amb = new AmbientLight('#fff4e2', 0.6), z = new DirectionalLight('#fff1d6', zonK);
  z.position.set(-5, 8, 9); z.castShadow = schaduw; z.shadow.mapSize.set(4096, 4096); Object.assign(z.shadow.camera, { left: -9, right: 9, top: 9, bottom: -3, near: 1, far: 40 }); z.shadow.normalBias = 0.02; z.shadow.bias = -0.0004; z.shadow.radius = 4;
  s.add(hemi, amb, z, g); g.updateMatrixWorld(true);
  const c = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100), d = new Vector3(...kijk).normalize().multiplyScalar(40); c.position.copy(d); c.lookAt(0, 0, 0); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  const b = new Box3(), v = new Vector3(); g.traverse((o) => { if (!o.isMesh || !o.visible) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(c.matrixWorldInverse); b.expandByPoint(v); } });
  const m = 0.03; const L = b.min.x - m, R = b.max.x + m, T = b.max.y + m, B = b.min.y - m; Object.assign(c, { left: L, right: R, top: T, bottom: B }); c.updateProjectionMatrix();
  r.setPixelRatio(1); r.setSize(Math.round((R - L) * ppe), Math.round((T - B) * ppe), false); r.render(s, c);
  return { png: r.domElement.toDataURL('image/png'), l: L, r: R, o: B, b: T };
}
const effen = (g, k) => { const m = verf(k); g.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((x, i) => (i ? verf(new Color(k).offsetHSL(0, 0, -0.05).getStyle()) : m)) : m; }); return g; };

window.maak = async (kies = {}) => {
  const uit = {}; await document.fonts.load('80px Mansalva', 'N'); zetZaad(41);
  const W = 3.9, H = 2.95, P = 4.5, kl = kies.huis || '#EDB3CC';
  const h = huis({ omtrek: [[0, 0], [W, 0], [W, H], [W / 2, P], [0, H]], kleur: kl, lijst: K.kalk, deur: [2.98, 0.68, 1.5, K.groen],
    ramen: [[0.3, 1.78, 0.86, 1.02, false, true], [W - 1.16, 1.78, 0.86, 1.02, false, true], [0.28, 0.5, 0.9, 0.9, false, true]],
    dak: { p: [[-0.26, H - 0.2], [W / 2, P + 0.3], [W + 0.26, H - 0.2], [W + 0.26, H - 0.5], [W / 2, P - 0.05], [-0.26, H - 0.5]], kleur: kies.dak || '#B9654A' } });
  h.children.filter((o) => o.position.z === -0.2).forEach((o) => h.remove(o)); // glas eruit, dat doet de website
  h.position.x = -W / 2; const hg = new Group(); hg.add(h);
  const schoor = zaag(vorm(vierkant(1.02, P - 0.75, 0.42, 1.05)), '#CFA08C', 0.2); schoor.position.z = -0.12; hg.add(schoor);
  uit.huis = schiet(hg, 330);
  uit.ramen = h.userData.bewoners.map((b) => ({ x: b.x - W / 2, y: b.y, w: b.w, h: b.h }));
  const T = [{ huid: '#f0c39c', haar: '#7a4a26', kapsel: 'knot', trui: K.oranje }, { huid: '#8d5a3a', haar: '#231713', kapsel: 'krul', trui: K.geel }, { huid: '#f3cdaa', haar: '#d9d3cb', kapsel: 'kort', trui: K.groen }];
  T.forEach((t, i) => { const m = buur(t); uit['buur' + (i + 1)] = schiet(m, 170); });
  const bord = await maakBord('giraf', '/site/assets/beeld/'); bord.naam('', '', true); const bg = new Group(); bg.add(bord.groep); uit.bord = schiet(bg, 330);
  // kat
  const kat = new Group(); kat.add(zaag(vorm([[-0.2, 0], [0.18, 0], [0.2, 0.2], [0.13, 0.34], [0.15, 0.46], [0.16, 0.62], [0.08, 0.56], [-0.03, 0.56], [-0.11, 0.62], [-0.1, 0.44], [-0.14, 0.32], [-0.22, 0.18]]), K.walnoot, 0.05));
  [[-0.03, 0.47], [0.08, 0.47]].forEach(([x, y]) => { const o = zaag(vorm(rond(x, y, 0.02, 0.026, 8)), K.geel, 0.01); o.position.z = 0.05; kat.add(o); }); uit.kat = schiet(kat, 330);
  const st = zaag(vorm([[0, 0], [0.07, 0], [0.12, 0.2], [0.24, 0.3], [0.21, 0.38], [0.05, 0.28]]), K.walnoot, 0.04), sg = new Group(); sg.add(st); uit.staart = schiet(sg, 330);
  // boom
  uit.boom = schiet(boom(1.5, 0.95, kies.boom || '#4fa873'), 260);
  // ooievaar, vleugel los
  const lijf = new Group(); lijf.add(zaag(vorm(wiebel([[-0.75, 0.02], [-0.3, 0.2], [0.3, 0.2], [0.62, 0.36], [0.86, 0.38], [0.98, 0.3], [0.92, 0.2], [0.7, 0.18], [0.4, -0.06], [0, -0.16], [-0.4, -0.08]], 0.006, 0.3)), K.kalk, 0.06), zaag(vorm([[0.95, 0.33], [1.5, 0.2], [0.94, 0.22]]), K.oranje, 0.05), zaag(vorm([[-0.72, 0.04], [-1.32, 0], [-1.32, -0.05], [-0.72, -0.04]]), K.oranje, 0.04), zaag(vorm(wiebel([[1.28, 0.2], [1.4, 0.06], [1.6, -0.2], [1.42, -0.44], [1.14, -0.44], [0.98, -0.2], [1.18, 0.06]], 0.006, 0.4)), K.oranje, 0.09));
  const oog = zaag(vorm(rond(0.86, 0.31, 0.03, 0.03, 8)), K.walnoot, 0.02); oog.position.z = 0.06; lijf.add(oog); uit.ooievaar = schiet(lijf, 150);
  const vl = new Group(); vl.add(zaag(vorm([[0.3, 0], [0.22, 0.75], [0.02, 1.2], [-0.2, 1.28], [-0.36, 1.1], [-0.42, 0.6], [-0.36, 0]]), K.kalk, 0.04)); const tip = zaag(vorm([[0.1, 0.98], [0.02, 1.2], [-0.2, 1.28], [-0.36, 1.1], [-0.39, 0.84]]), K.walnoot, 0.05); vl.add(tip); uit.vleugel = schiet(vl, 150);
  // Waalbrug, heel licht
  const br = new Group(), boog = (a, b, c, d) => { const p = []; for (let i = 0; i <= 40; i++) { const t = Math.PI * (i / 40); p.push([Math.cos(t) * a, Math.sin(t) * b]); } for (let i = 40; i >= 0; i--) { const t = Math.PI * (i / 40); p.push([Math.cos(t) * c, Math.sin(t) * d]); } return p; };
  const bk = kies.brug || '#ABD6E2', bo = zaag(vorm(boog(7.4, 5.6, 6.8, 5.0)), bk, 0.3); br.add(bo); for (let i = -5; i <= 5; i++) { const x = i * 1.13, y = 5.0 * Math.sqrt(1 - (x / 6.8) ** 2); const l = lat(0.1, y - 1.2, 0.09, verf(bk)); l.position.set(x, 1.2 + (y - 1.2) / 2, 0.12); br.add(l); } br.add(zaag(vorm(vierkant(-13, 1.0, 26, 0.32)), bk, 0.5)); uit.brug = schiet(br, 62, { schaduw: false, zonK: 1.7 });
  // wolk
  const wv = () => { const p = [], b = [[-1, 0, 0.42], [-0.45, 0.3, 0.55], [0.25, 0.36, 0.6], [0.9, 0.04, 0.44]]; for (let a = Math.PI; a >= 0; a -= 0.13) { let q0 = 0; b.forEach(([x, y, q]) => { const cx = Math.cos(a), cy = Math.sin(a), pr = x * cx + y * cy, d2 = x * x + y * y - pr * pr; if (d2 < q * q) q0 = Math.max(q0, pr + Math.sqrt(q * q - d2)); }); p.push([Math.cos(a) * q0, Math.sin(a) * q0]); } p.push([1.3, -0.22], [-1.38, -0.22]); return p; };
  const wo = new Group(); wo.add(zaag(vorm(wv()), '#E9F4F6', 0.08)); uit.wolk = schiet(wo, 150, { schaduw: false });
  void effen; void paal; return uit;
};
window.klaar = true;
