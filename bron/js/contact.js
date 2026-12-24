import { $, rpc } from './kern.js';
export default function contact(el) {
  const f = $('form', el), m = $('[data-melding]', f), ok = $('[data-ok]', el);
  f.addEventListener('submit', async (e) => { e.preventDefault(); const k = $('[type=submit]', f), o = Object.fromEntries(new FormData(f)); m.hidden = true; if (!o.naam.trim() || !/^\S+@\S+\.\S{2,}$/.test(o.email.trim()) || o.bericht.trim().length < 3) { m.hidden = false; m.textContent = 'Vul je naam, een geldig e-mailadres en je vraag in.'; return; } k.disabled = true; try { await rpc('stuur_bericht', { p: o }); f.hidden = true; ok.hidden = false; const h = $('h2', ok); h.tabIndex = -1; h.focus(); } catch (x) { m.hidden = false; m.textContent = x.bekend ? x.message : 'Je bericht kwam niet aan. Probeer het zo nog eens, of stuur ons een berichtje op Instagram.'; } k.disabled = false; });
}
