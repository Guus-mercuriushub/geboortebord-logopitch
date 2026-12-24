// Gedeeld: geheugen, database, meldingen, delen.
export const $ = (s, o = document) => o.querySelector(s);
export const $$ = (s, o = document) => [...o.querySelectorAll(s)];
export const C = window.GBN || {};
export const rustig = matchMedia('(prefers-reduced-motion: reduce)');
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const geheugen = {
  lees(k, d = null) { try { const v = localStorage.getItem('gbn-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  zet(k, v) { try { v === null || v === '' ? localStorage.removeItem('gbn-' + k) : localStorage.setItem('gbn-' + k, JSON.stringify(v)); } catch { /* privémodus */ } },
};
const luisteraars = new Set();
export const naam = {
  get: () => geheugen.lees('naam', ''),
  zet(v) { geheugen.zet('naam', v); luisteraars.forEach((f) => f(v)); },
  bij(f) { luisteraars.add(f); f(naam.get()); },
};
export const schoonNaam = (v) => v.replace(/[^\p{L}\p{M}'’\- .&]/gu, '').replace(/\s{2,}/g, ' ').slice(0, 28);

const FOUTEN = {
  te_vaak: 'Je hebt het nu een paar keer geprobeerd. Wacht een uurtje en probeer het dan opnieuw.',
  email_fout: 'Dit e-mailadres klopt niet helemaal. Kijk het nog even na.',
  naam_mist: 'Vul nog even een naam in.', datum_mist: 'Vul nog even een datum in.',
  datum_fout: 'Deze datum kan niet kloppen. Kijk hem nog even na.', bord_mist: 'Kies nog even een bord.',
  bericht_mist: 'Je bericht is nog leeg.', code_fout: 'Deze beheercode klopt niet.',
  niet_gevonden: 'We vinden geen aanvraag met dit nummer en e-mailadres. Kijk ze allebei nog even na.',
};
export async function rpc(fn, args = {}) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(`${C.sb.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', apikey: C.sb.sleutel }, body: JSON.stringify(args) });
    const j = await r.json().catch(() => null);
    if (!r.ok) { const e = new Error(FOUTEN[j?.message] || 'verbinding'); e.code = j?.message; e.bekend = !!FOUTEN[j?.message]; throw e; }
    return j;
  } finally { clearTimeout(t); }
}

let tt;
export function toast(tekst) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = tekst; requestAnimationFrame(() => el.classList.add('zie'));
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove('zie'), 3200);
}
export async function kopieer(t) {
  try { await navigator.clipboard.writeText(t); toast('Gekopieerd'); return true; } catch {
    const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = 0; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Gekopieerd' : 'Kopiëren lukt hier niet'); return ok;
  }
}
export async function deel({ title, text, url, files }) {
  const d = { title, text, url, files };
  if (navigator.share && (!files || navigator.canShare?.(d))) { try { await navigator.share(d); return true; } catch (e) { if (e.name === 'AbortError') return true; } }
  return false;
}
export const euro = (n) => '€' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ','));
export const datum = (d, o = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('nl-NL', o).format(d);
export const dagen = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const vanIso = (s) => { const [j, m, d] = (s || '').split('-').map(Number); return j ? new Date(j, m - 1, d) : null; };

export function prijs({ levering = 'compleet', weken = 2, verder = false }) {
  const p = C.prijs, compleet = levering === 'compleet';
  const basis = compleet ? p.compleet : p.afhalen, extra = Math.max(0, weken - p.weken) * p.extraWeek, km = compleet && verder ? p.verder : 0;
  return { basis, extra, km, borg: compleet ? 0 : p.borg, totaal: basis + extra + km };
}
