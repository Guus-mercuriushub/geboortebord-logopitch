// Wordt elke dag door Vercel aangeroepen (zie "crons" in vercel.json).
// Houdt de gratis database wakker en ruimt oude gegevens op. Geeft geen klantgegevens terug.
const URL_ = 'https://noaedklfxzwwgzhenzfx.supabase.co/rest/v1/rpc/';
const SLEUTEL = 'sb_publishable_J5QV4_7w5el_HcuMObx_RA_VJzE9UEG'; // publieke sleutel, staat ook in de website zelf

module.exports = async (req, res) => {
  const roep = (naam) => fetch(URL_ + naam, { method: 'POST', headers: { apikey: SLEUTEL, 'content-type': 'application/json' }, body: '{}' });
  res.setHeader('Cache-Control', 'no-store');
  try {
    const a = await roep('wakker'), b = await roep('stand');
    res.status(a.ok && b.ok ? 200 : 502).json({ database: a.ok ? 'wakker' : `fout ${a.status}`, stemmen: b.ok ? await b.json() : `fout ${b.status}` });
  } catch (e) {
    res.status(502).json({ database: 'niet bereikbaar' });
  }
};
