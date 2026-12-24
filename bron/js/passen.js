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

