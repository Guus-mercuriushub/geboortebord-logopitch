# Geboortebord Nijmegen

De website van Hester en Nikki. Alles wat naar `main` gaat, staat binnen een minuut live.

## Iets aanpassen

| Wat | Waar |
| --- | --- |
| Prijzen, borg, kilometers, e-mail, WhatsApp, KvK, domein | `bron/config.mjs` |
| Teksten op de pagina's | `bron/build.mjs` |
| Veelgestelde vragen | `bron/vragen.mjs` |
| Plaatsen op de kaart | `bron/plekken.mjs` |
| Kleuren en vormgeving | `bron/css/stijl.css` |
| Huis, bord, kat en buren in de opening | getekend met `bron/tekenen`, plaatjes in `assets/beeld/straat` |

Daarna opnieuw bouwen:

```bash
cd bron && npm install && npm run bouw
```

De html-bestanden in de hoofdmap en alles in `assets/js` worden gemaakt door de bouwstap. Pas die niet met de hand aan.

## Aanvragen

Aanvragen, geboortemeldingen, vragen en stemmen komen in de Supabase-database `geboortebord-nijmegen`. Bekijken kan op `/beheer` met de beheercode. Een nieuwe code maken: voer het laatste blok van `database/01-opzet.sql` uit in de SQL Editor van Supabase.

`api/wakker.js` draait elke dag. Het houdt de gratis database wakker en verwijdert aanvragen die 12 maanden geleden zijn afgerond of afgezegd.

## Voordat Google de site mag vinden

1. Domein koppelen en `url` in `bron/config.mjs` aanpassen, dan opnieuw bouwen.
2. KvK-nummer en e-mailadres invullen in `bron/config.mjs`.
3. De regel `X-Robots-Tag: noindex` uit `vercel.json` halen.

## Archief

De logopitch staat op de branch `archief/logopitch`. Het merkhandboek staat nog op `/merkhandboek`.
