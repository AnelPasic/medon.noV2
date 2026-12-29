# Tjenestesider og artikler i Pages CMS

Hvert tjenesteområde har sin egen gruppe med **Hovedside** og **Undersider**. Hovedsiden lagres som `index.json` i områdets mappe under `src/content/pages/services/`. Opprett hovedsiden i Pages CMS når innholdet er klart.

Velg **Undersider** i riktig tjenestegruppe for å legge til en side. Bruk hele URL-stien uten innledende skråstrek, for eksempel `nettbutikk/shopify`. Pages CMS lagrer den som `nettbutikk-shopify.json` i områdets `subpages/`-mappe. Bygget validerer at filnavn og URL hører til riktig gruppe.

Undersider kan slettes i samlingen. Sjekk interne lenker og eventuelle omdirigeringer før du sletter en side. Tjenesteeksempelet er tilgjengelig i **Tjenesteeksempel → Eksempelside**.

Bruk **Innsikt → Artikler** for å opprette, redigere og slette artikler. Artikkelens tjenestevelger henter sider fra tjenestegruppene via **Tjenestereferanser**. Selve sidene redigeres i gruppene sine.

Automatiske innholdslister finner nye tjenestesider ved neste bygg. Bruk **Manuell URL** når du vil velge en ny tjenesteside eksplisitt.

Hovedsidene for **Nettsider**, **Synlighet**, **Nettbutikk** og **Optimalisering** henter synlige undersider direkte under tjenestens URL. Nedtrekksmenyene redigeres i **Globale Elementer → Toppmeny**.
