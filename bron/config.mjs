// Alles wat Hester en Nikki vaker willen aanpassen staat hier. Na een wijziging: `node bron/build.mjs`.
export default {
  naam: 'Geboortebord Nijmegen',
  url: 'https://geboortebord-logopitch.vercel.app', // straks: https://geboortebordnijmegen.nl
  contact: {
    instagram: 'geboortebordnijmegen',
    email: '',      // leeg = wordt niet getoond
    whatsapp: '',   // bijvoorbeeld 31612345678
    kvk: '',        // verplicht zodra jullie verhuren
  },
  prijs: {
    afhalen: 35, compleet: 55, weken: 2, extraWeek: 7.5, borg: 50, // borg alleen bij afhalen
    kmInbegrepen: 10, kmMax: 20, verder: 10,
  },
  vrijhouden: { voor: 14, na: 14 }, // dagen rond de uitgerekende datum
  supabase: { url: 'https://noaedklfxzwwgzhenzfx.supabase.co', sleutel: 'sb_publishable_J5QV4_7w5el_HcuMObx_RA_VJzE9UEG' },
};
