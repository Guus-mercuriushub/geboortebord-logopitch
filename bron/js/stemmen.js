import { $, $$, geheugen, rpc, toast } from './kern.js';
export default async function stemmen(el) {
  const k = $$('.stemkaart', el), tot = $('[data-totaal]', el); let mij = geheugen.lees('stem'), wie = geheugen.lees('stemmer');
  if (!wie) { wie = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (Math.random() * 16) >> (c / 4)).toString(16)); geheugen.zet('stemmer', wie); }
  const toon = (s) => { const som = Object.values(s || {}).reduce((a, b) => a + b, 0), max = Math.max(1, ...Object.values(s || {})); k.forEach((b) => { const n = s?.[b.dataset.bord] || 0; b.setAttribute('aria-pressed', b.dataset.bord === mij); b.style.setProperty('--p', mij ? n / max : 0); $('small', b).textContent = mij ? `${n} ${n === 1 ? 'stem' : 'stemmen'}` : 'Tik om te stemmen'; }); tot.textContent = mij ? `${som} ${som === 1 ? 'stem' : 'stemmen'} tot nu toe. Van gedachten veranderd? Tik een ander dier aan.` : 'Eén stem per persoon. De winnaar gaat de zaag in.'; };
  let stand = {}; toon(stand); rpc('stand').then((s) => { stand = s; toon(s); }).catch(() => {});
  k.forEach((b) => b.addEventListener('click', async () => { const oud = mij; mij = b.dataset.bord; geheugen.zet('stem', mij); const s = { ...stand }; if (oud && s[oud]) s[oud]--; s[mij] = (s[mij] || 0) + 1; toon(s); try { stand = await rpc('stem', { p_bord: mij, p_stemmer: wie }); toon(stand); } catch (e) { mij = oud; geheugen.zet('stem', oud); toon(stand); toast(e.bekend ? e.message : 'Je stem kwam niet aan. Probeer het zo nog eens.'); } }));
}
