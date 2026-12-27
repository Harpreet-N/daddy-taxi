# Papa Taxi

Zwei Angebote, ein Auto: Flughafenfahrten zum Fixpreis und das Feierabend-Angebot von Wien nach Deutsch-Wagram.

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
| `ads` | Google Ads. Leer: keine Cookies, kein Banner. Ist `id` (`AW-…`) gesetzt, fragt die Seite um Zustimmung und misst danach Anfragen (`requestLabel`) und Anrufe (`callLabel`) getrennt. |
| `airportPrice` | Preis fürs ganze Auto, innere und äußere Bezirke, Deutsch-Wagram, Strasshof und Groß-Enzersdorf. Steht bei `strasshof` oder `grossEnzersdorf` eine 0, erscheint der Ort nirgends |
| `stopPrice`, `returnDiscountPerRide` | Preis pro Zwischenstopp und Rabatt pro Strecke bei Hin- und Rückfahrt |
| `airportWaitMinutes`, `freeCancelHours` | Wartezeit nach der Landung und Frist für kostenloses Absagen, erscheinen in den Fragen |
| `trainClosureUntil` | Bis zu diesem Tag zeigt die Heimfahrt-Seite den Hinweis zur S-Bahn-Sperre |
| `airportMinNoticeHours` | Mindestvorlauf für Flughafenfahrten in Stunden |
| `airportHours` | Flughafenfahrten nur in dieser Zeit (volle Stunden). Es zählt die Abholzeit, vom Flughafen weg die Landezeit. Das Formular lehnt andere Zeiten ab. |
| `eveningOffer` | Feierabend-Angebot nach Deutsch-Wagram, Preis fürs ganze Auto: ab dem 20., 21. und 22. Bezirk (`near`), sonst (`far`). `from` und `to` sind volle Stunden, daraus entstehen Texte und Abholzeiten. |

Solange `phone`, `siteUrl` oder das Impressum fehlen, setzt der Build jede Seite auf `noindex`.

## So läuft eine Heimfahrt

Im Feierabend-Angebot wählen Fahrgäste Tag und Uhrzeit selbst und schicken die Anfrage per WhatsApp. Fährt Papa zu einer anderen Zeit heim, sagt er es an:

1. Papa öffnet `/fahrer`, wählt Bezirk und Uhrzeit und teilt die Nachricht im WhatsApp-Kanal.
2. Der Link enthält die ganze Fahrt (`/heimfahrt?von=12&t=…&p=3`). Es gibt keine Datenbank. 20 Minuten nach der Abfahrt läuft er ab.
3. Fahrgäste schicken ihre Anfrage per WhatsApp. Papa bestätigt schriftlich und teilt seinen Live-Standort nur mit ihnen.

Die Seite weiß ohne Supabase nicht, ob das Auto inzwischen vergeben ist. Dafür gibt es auf `/fahrer` fertige Antworten.

## Seiten und Sprachen

Deutsch liegt unter `/`, Englisch unter `/en`. Adressen stehen in `src/lib/routes.ts`, Titel, Beschreibungen und strukturierte Daten in `src/lib/seo.ts`, Fragen und Antworten in `src/lib/faq.ts`, Angaben zu den Bezirken in `src/lib/districtInfo.ts`. Nur Bezirke mit ausführlichem Text in `src/lib/districtGuide.ts` dürfen in den Google-Index. Der Build erzeugt daraus alle Seiten, `sitemap.xml` und die Sprachverweise.

## Fahrer-App und Live-Anzeige

Ohne Supabase bleibt die bisherige WhatsApp-Funktion aktiv. Der Fahrer kann dann keine öffentlichen Abfahrten speichern. Mit Supabase zeigen die Startseite und die Heimfahrt-Seite die aktuelle Abfahrt. Sie prüfen alle 30 Sekunden und beim Zurückkehren in den Tab, solange die Seite sichtbar ist. Die Anzeige benötigt Internet.

### Einmalig beim Start

1. In einem Supabase-Projekt die Datei [202612240001_departure.sql](supabase/migrations/202612240001_departure.sql) einmal im SQL Editor ausführen. Die Data API für das Schema `public` muss aktiviert sein.
2. Unter Authentication → Users einen bestätigten Benutzer mit E-Mail und Passwort für den Fahrer erstellen. In einem eigenen Projekt die öffentliche Registrierung ausschalten. Die UUID dieses Benutzers kopieren und im SQL Editor einsetzen.

   ```sql
   insert into public.taxi_drivers (user_id) values ('UUID-DES-FAHRERS');
   ```

3. Die Projekt-URL und den **Publishable Key** beim Hoster als Umgebungsvariablen setzen. Für lokale Tests dieselben Werte in `.env.local` eintragen. Keine Secret- oder Service-Role-Keys im Frontend verwenden.

   ```dotenv
   VITE_SUPABASE_URL=https://PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

4. In `src/config/site.json` die Telefonnummer für private Anfragen, Domain und Impressum ergänzen. Optional den Kanal oder einen bewusst öffentlichen Gruppen-Einladungslink unter `whatsappChannelUrl` eintragen. Für eine private Gruppe das Feld leer lassen. Der Fahrer kann die Gruppe beim Teilen trotzdem auswählen.
5. Neu bauen und per HTTPS bereitstellen. Auf dem Handy direkt `/fahrer` öffnen und zum Home-Bildschirm hinzufügen. Erst dann in der installierten App anmelden. Die Sitzung wird auf diesem Gerät gespeichert. Bei Verlust des Handys den Fahrer aus `taxi_drivers` entfernen und die Sitzung in Supabase widerrufen.
6. Mit dem eigenen WhatsApp-Chat testen. Eine Fahrt einstellen, den Link auf einem zweiten Gerät öffnen, auf „Vergeben“ tippen und anschließend absagen. Prüfen, dass der alte Link keine neue Buchung anbietet.

### Im Alltag

Im Stand Bezirk wählen oder einmalig den Standort verwenden, Zeit prüfen und „Ankündigen & WhatsApp öffnen“ antippen. Erst nach dem Speichern öffnet sich die Nachricht. In WhatsApp die Gruppe wählen und senden. Falls WhatsApp nicht öffnet, in der Fahrer-App erneut teilen oder den Text kopieren. Der Gruppenlink ist dafür nicht nötig.

Jede Zusage erfolgt privat. Danach auf „Vergeben“ tippen. In der Tabelle steht dann `seats = 0`, eine freie Fahrt hat 4. Nach 20 Minuten ab Abfahrt verschwindet sie automatisch. Der Link mit `?fahrt=…` zeigt den aktuellen Stand. Bei einer Absage oder einer neuen Fahrt verliert er seine Gültigkeit. Bereits versandte WhatsApp-Texte ändern sich nicht. Absagen separat in WhatsApp mitteilen. Die früheren Links mit `?von=…` bleiben eigenständige Momentaufnahmen.

Die App nutzt Supabase Auth und die Data API direkt mit Row Level Security. Es gibt keine zusätzliche Serverfunktion, keinen automatischen Gruppenversand und keine Hintergrundortung. Fahrgastdaten gehen nicht an die Fahrten-Tabelle. Vor dem Start Datenschutzangaben mit der tatsächlichen Hosting- und Supabase-Konfiguration abgleichen.
