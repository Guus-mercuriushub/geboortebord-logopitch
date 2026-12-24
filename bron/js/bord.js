// Het geboortebord zelf: de echte foto van het bord op een uitgezaagde 3D-vorm, met een naam die je live ziet schilderen.
import {
  CanvasTexture, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, MeshBasicMaterial, PlaneGeometry,
  Shape, SRGBColorSpace, TextureLoader, Vector2, DoubleSide,
} from 'three';
import contouren from './contouren.json';
import { rand, houtTextuur, paal, lat } from './hout.js';

export const BORDEN = {
  // cx/cy: midden van de wolk, bw/bh: ruimte voor letters (alles als deel van de breedte, y van boven)
  giraf: { naam: 'Giraf', foto: 'giraf-verf.webp', cx: 0.5, cy: 0.905, bw: 0.76, bh: 0.36, hoogte: 2.65 },
  regenboog: { naam: 'Regenboog', foto: 'regenboog-verf.webp', cx: 0.5, cy: 0.545, bw: 0.78, bh: 0.21, hoogte: 2.0 },
};

const LETTER = '#2f211b';
const lader = new TextureLoader();
export const laadTextuur = (src) => new Promise((ok, mis) => lader.load(src, (t) => { t.colorSpace = SRGBColorSpace; ok(t); }, undefined, mis));

/* ---------- Naam zetten: verdeel over 1 of 2 regels en kies de grootst passende letter ---------- */
export function zetNaam(g, tekst, bw, bh, max = 400) {
  const meet = (r, px) => { g.font = `400 ${px}px Mansalva, "Caveat Brush", cursive`; return Math.max(...r.map((x) => g.measureText(x).width)); };
  const opties = [[tekst]];
  const delen = tekst.split(/(?<=[-])|\s+/).filter(Boolean);
  if (delen.length > 1) {
    for (let i = 1; i < delen.length; i++) {
      const a = delen.slice(0, i), b = delen.slice(i);
      const plak = (d) => d.reduce((s, w, k) => s + (k && !d[k - 1].endsWith('-') ? ' ' : '') + w, '');
      opties.push([plak(a), plak(b)]);
    }
  }
  let best = { px: 0, regels: [tekst] };
  for (const r of opties) {
    let px = Math.min(max, bh / (r.length * 1.02));
    const w = meet(r, px);
    if (w > bw) px *= bw / w;
    if (px > best.px) best = { px, regels: r };
  }
  return best;
}

export async function maakBord(soort, basis, { metPaal = true } = {}) {
  const info = BORDEN[soort], c = contouren[soort];
  const H = info.hoogte, W = H / c.r, D = 0.075;
  const foto = await laadTextuur(basis + info.foto);
  await document.fonts.load('400 80px Mansalva', 'Noor').catch(() => {});

  const shape = new Shape(c.p.map(([x, y]) => new Vector2(x * W - W / 2, y * W)));
  const geo = new ExtrudeGeometry(shape, { depth: D, bevelEnabled: false });
  // UV van de voorkant gelijk leggen met de foto
  const pos = geo.attributes.position, uv = geo.attributes.uv, n = geo.groups[0].count;
  for (let i = 0; i < n; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, pos.getY(i) / (W * c.r));
  uv.needsUpdate = true;

  // Voorkant = canvas met foto + naam
  const cv = document.createElement('canvas');
  const TW = 1024, TH = Math.round(TW * c.r);
  cv.width = TW; cv.height = TH;
  const g = cv.getContext('2d');
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const bron = foto.image;

  const plaat = new Mesh(geo, [new MeshLambertMaterial({ map: tex }), rand(D)]);
  plaat.castShadow = plaat.receiveShadow = true;

  // Achterkant: kaal hout, net als in het echt
  const achter = new Mesh(new ExtrudeGeometry(shape, { depth: 0.002, bevelEnabled: false }), new MeshLambertMaterial({ map: houtTextuur() }));
  achter.position.z = -0.003; achter.receiveShadow = true;

  const g3 = new Group();
  g3.add(plaat, achter);
  const bordlijf = new Group();
  bordlijf.add(g3);
  const voet = metPaal ? 0.42 : 0;
  g3.position.set(0, voet, 0);
  if (metPaal) {
    const p = paal(voet + H * 0.62, 0.045);
    p.position.set(0, (voet + H * 0.62) / 2 - 0.25, -0.05);
    const klos1 = lat(0.34, 0.09, 0.05); klos1.position.set(0, voet + H * 0.24, -0.028);
    const klos2 = lat(0.34, 0.09, 0.05); klos2.position.set(0, voet + H * 0.5, -0.028);
    bordlijf.add(p, klos1, klos2);
  }

  // Kwast die meeschildert
  const kt = await laadTextuur(basis + 'kwast.webp').catch(() => null);
  let kwast = null;
  if (kt) {
    kwast = new Mesh(new PlaneGeometry(1.05, 0.105), new MeshBasicMaterial({ map: kt, transparent: true, side: DoubleSide, depthTest: true }));
    kwast.geometry.translate(0.5, 0, 0);
    kwast.rotation.z = 0.62; kwast.visible = false; kwast.renderOrder = 5;
    g3.add(kwast);
  }

  const staat = { oud: '', nieuw: '', onder: '', p: 1, plek: null };

  function letters(tekst, onder) {
    const bw = info.bw * TW, bh = info.bh * TW;
    const heeftOnder = !!onder;
    const z = zetNaam(g, tekst, bw, bh * (heeftOnder ? 0.74 : 0.92), TW * 0.24);
    return { ...z, onder, heeftOnder, bw, bh };
  }
  function schrijf(l, tot = 1) {
    if (!l || !l.regels[0]) return null;
    const mx = info.cx * TW, my = info.cy * TW, rh = l.px * 1.02, tot2 = l.regels.length * rh;
    const onderpx = Math.min(l.bh * 0.2, 74);
    const y0 = my - (l.heeftOnder ? onderpx * 0.62 : 0) - tot2 / 2;
    g.save();
    g.fillStyle = LETTER; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `400 ${l.px}px Mansalva, "Caveat Brush", cursive`;
    const maten = l.regels.map((r) => g.measureText(r).width);
    const som = maten.reduce((a, b) => a + b, 0) + (l.heeftOnder ? l.bw * 0.4 : 0);
    let rest = tot * som, punt = null;
    l.regels.forEach((r, i) => {
      const w = maten[i], deel = Math.max(0, Math.min(1, rest / w)); rest -= w;
      if (deel <= 0) return;
      const y = y0 + rh * (i + 0.5), x0 = mx - w / 2 - 16;
      g.save(); g.beginPath(); g.rect(x0, y - rh, (w + 32) * deel, rh * 2); g.clip();
      g.fillText(r, mx, y);
      g.restore();
      if (deel < 1 || i === l.regels.length - 1) punt = [x0 + (w + 32) * deel, y + Math.sin(deel * 26) * l.px * 0.2];
    });
    if (l.heeftOnder && rest > 0) {
      g.font = `400 ${onderpx}px Mansalva, "Caveat Brush", cursive`;
      const w = g.measureText(l.onder).width, deel = Math.max(0, Math.min(1, rest / (l.bw * 0.4))), y = y0 + tot2 + onderpx * 0.75;
      g.save(); g.beginPath(); g.rect(mx - w / 2 - 8, y - onderpx, (w + 16) * deel, onderpx * 2); g.clip();
      g.fillText(l.onder, mx, y); g.restore();
      punt = [mx - w / 2 + w * deel, y];
    }
    g.restore();
    return punt;
  }
  let lo = null, ln = null;
  function teken() {
    g.clearRect(0, 0, TW, TH);
    g.drawImage(bron, 0, 0, TW, TH);
    const p = staat.p, wis = Math.min(1, p / 0.28), sch = Math.max(0, (p - 0.24) / 0.76);
    let punt = null;
    if (lo && wis < 1) {
      schrijf(lo, 1);
      // witte kwaststreek over de oude naam: de foto zelf komt terug
      const bw = info.bw * TW * 1.12, bh = info.bh * TW * 1.15, x = info.cx * TW - bw / 2, y = info.cy * TW - bh / 2;
      g.save(); g.beginPath(); g.rect(x, y, bw * wis, bh); g.clip(); g.drawImage(bron, 0, 0, TW, TH); g.restore();
    }
    if (ln) punt = schrijf(ln, sch);
    staat.plek = punt;
    if (kwast) {
      const bezig = p > 0.24 && p < 0.985 && punt;
      kwast.visible = !!bezig;
      if (bezig) kwast.position.set((punt[0] / TW - 0.5) * W, H - (punt[1] / TH) * H, D + 0.06);
    }
    tex.needsUpdate = true;
  }

  const api = {
    groep: bordlijf, plaat, W, H, voet, info, soort,
    naam(tekst, onder = '', direct = false) {
      if (tekst === staat.nieuw && onder === staat.onder) return;
      lo = ln; staat.oud = staat.nieuw; staat.nieuw = tekst; staat.onder = onder;
      ln = tekst ? letters(tekst, onder) : null;
      staat.p = direct ? 1 : (lo ? 0 : 0.2);
      teken();
    },
    tik(dt) {
      if (staat.p >= 1) return false;
      const n2 = Math.max(4, staat.nieuw.length);
      staat.p = Math.min(1, staat.p + dt / Math.min(2.6, 0.75 + n2 * 0.13));
      teken();
      return true;
    },
    canvas: cv,
    weg() { geo.dispose(); tex.dispose(); foto.dispose(); },
  };
  teken();
  return api;
}
