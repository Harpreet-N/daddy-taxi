# Daddy Taxi

Zwei Angebote, ein Auto: Flughafenfahrten ab Wien zum Fixpreis und Mitfahren auf Papas Heimweg nach Deutsch-Wagram.

## Starten

```sh
npm install
npm run dev      # http://localhost:8080
npm test
npm run build
```

## Vor dem Online-Gehen

Alles Veränderliche steht in `src/config/site.json`:

| Feld | Bedeutung |
| --- | --- |
| `phone` | Papas WhatsApp-Nummer, z. B. `+43 660 0000000`. Leer: WhatsApp fragt nach dem Kontakt (gut zum Testen). |
| `whatsappChannelUrl` | Link zum WhatsApp-Kanal. Leer: Der Knopf schreibt Papa direkt. |
| `siteUrl` | Domain, z. B. `https://www.example.at` |
| `legal` | Angaben fürs Impressum |
| `airportPrice` | Preis fürs ganze Auto, innere und äußere Bezirke, Deutsch-Wagram |
| `stopPrice`, `returnDiscountPerRide` | Preis pro Zwischenstopp und Rabatt pro Strecke bei Hin- und Rückfahrt |
| `airportWaitMinutes`, `freeCancelHours` | Wartezeit nach der Landung und Frist für kostenloses Absagen, erscheinen in den Fragen |
| `trainClosureUntil` | Bis zu diesem Tag zeigt die Heimfahrt-Seite den Hinweis zur S-Bahn-Sperre |
| `airportMinNoticeHours` | Mindestvorlauf für Flughafenfahrten in Stunden |
| `usualHomeTime` | Übliche Heimfahrzeit, z. B. `"from": "18", "to": "20"`. Leer: wird nicht angezeigt. |
| `homePricePerSeat` | Preis pro Person, Einstieg im 21./22. (`near`) oder in anderen Bezirken (`far`) |

Solange `phone`, `siteUrl` oder das Impressum fehlen, setzt der Build jede Seite auf `noindex`.

## So läuft eine Heimfahrt

1. Papa öffnet `/fahrer`, wählt Bezirk, Uhrzeit und freie Plätze und teilt die Nachricht im WhatsApp-Kanal.
2. Der Link enthält die ganze Fahrt (`/heimfahrt?von=12&t=…&p=3`). Es gibt keine Datenbank. 20 Minuten nach der Abfahrt läuft er ab.
3. Fahrgäste schicken ihre Anfrage per WhatsApp. Papa bestätigt schriftlich und teilt seinen Live-Standort nur mit ihnen.

Die Seite weiß nicht, ob Plätze inzwischen vergeben sind. Dafür gibt es auf `/fahrer` fertige Antworten.

## Seiten und Sprachen

Deutsch liegt unter `/`, Englisch unter `/en`. Adressen stehen in `src/lib/routes.ts`, Titel, Beschreibungen und strukturierte Daten in `src/lib/seo.ts`, Fragen und Antworten in `src/lib/faq.ts`, Angaben zu den Bezirken in `src/lib/districtInfo.ts`. Nur Bezirke mit ausführlichem Text in `src/lib/districtGuide.ts` dürfen in den Google-Index. Der Build erzeugt daraus alle Seiten, `sitemap.xml` und die Sprachverweise.
