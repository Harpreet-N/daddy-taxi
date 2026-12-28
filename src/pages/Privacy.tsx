import { Link } from 'react-router-dom';
import { site } from '../config/site';
import { adsEnabled } from '../lib/ads';
import { useLanguage, type Language } from '../lib/language';
import { configured } from '../lib/live';

const ADS: Record<Language, [title: string, text: string]> = {
  de: ['Google Ads, nur mit deiner Zustimmung', 'Stimmst du oben auf der Seite zu, lädt sie Google Ads von Google Ireland Limited. Google setzt dann Cookies (zum Beispiel _gcl_au, bis zu 90 Tage) und erfährt, dass nach einem Klick auf unsere Anzeige eine Anfrage oder ein Anruf gestartet wurde, dazu den Preis der Fahrt und deine IP-Adresse. Deine Eingaben aus dem Formular bekommt Google nicht. Daten können dabei in die USA gelangen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 165 Abs. 3 TKG 2021). Du kannst sie jederzeit unten bei „Cookie-Einstellungen“ widerrufen. Ohne Zustimmung wird nichts von Google geladen.'],
  en: ['Google Ads, only if you agree', 'If you agree at the top of the page, it loads Google Ads from Google Ireland Limited. Google then sets cookies (for example _gcl_au, for up to 90 days) and learns that a request or call was started after a click on our ad, along with the price of the ride and your IP address. Google does not receive what you type into the form. Data may be transferred to the USA. The legal basis is your consent (Art. 6(1)(a) GDPR, § 165(3) TKG 2021). You can withdraw it at any time under “Cookie settings” at the bottom of the page. Without your consent, nothing is loaded from Google.'],
};

/** Welche Abschnitte gelten, hängt davon ab, was in dieser Installation eingeschaltet ist. */
function sectionsFor(language: Language) {
  const [noCookies, ...rest] = SECTIONS[language];
  const live = language === 'de' ? 'Live-Anzeige' : 'Departure board';
  return [adsEnabled() ? ADS[language] : noCookies, ...rest.filter(([title]) => configured || title !== live)];
}

const SECTIONS: Record<Language, [title: string, text: string][]> = {
  de: [
    ['Keine Cookies, keine Werbung', 'Diese Website setzt keine Cookies und nutzt keine Werbedienste. Schriften und Bilder kommen vom selben Server wie die Seite.'],
    ['Deine Anfrage', 'Was du in ein Formular schreibst, bleibt in deinem Browser. Erst wenn du die fertige Nachricht selbst per WhatsApp, SMS oder E-Mail abschickst, bekommt der Fahrer deine Angaben: Name, Telefonnummer, Adressen, Zeiten, Flugnummer, Zahlungsart, deine Notiz und die E-Mail, falls du sie angibst. Er braucht sie, um die Fahrt durchzuführen (Art. 6 Abs. 1 lit. b DSGVO).'],
    ['Was dein Gerät sich merkt', 'Name und Treffpunkt für die Heimfahrt speichert dein Browser nur, wenn du das Kästchen dafür ankreuzt. Beides bleibt auf deinem Gerät. Nimmst du das Häkchen wieder weg, wird es gelöscht. Was du im Formular für den Flughafen einträgst, merkt sich nur der offene Tab, damit beim Blättern nichts verloren geht. Schließt du ihn, ist es weg.'],
    ['WhatsApp', 'WhatsApp wird von WhatsApp Ireland Limited betrieben. Für die Übertragung dort gelten deren Datenschutzbestimmungen. Wenn du WhatsApp nicht verwenden willst, kopier den Text und schick ihn auf einem anderen Weg, oder ruf an.'],
    ['Live-Anzeige', 'Dein Browser fragt die Abfahrtsdaten bei Supabase ab. Dabei erhält Supabase technische Verbindungsdaten wie deine IP-Adresse. Gespeichert werden die letzte angekündigte Fahrt mit Kennung, Startbezirk, Uhrzeit und freien Plätzen sowie der Fahrerzugang. Die nächste Fahrt ersetzt die vorherige. Nur der Fahrer meldet sich an. Seine Sitzung bleibt auf seinem Gerät gespeichert.'],
    ['Live-Standort', 'Der Fahrer teilt seinen Standort nicht auf dieser Website. Nach einer Zusage schickt er ihn dir direkt im Chat.'],
    ['Besucherzahlen ohne Cookies', 'Wir zählen mit Vercel Web Analytics, welche Seiten wie oft aufgerufen werden. Erfasst werden die Seite, der Zeitpunkt, die Seite, von der du kommst, das ungefähre Gebiet sowie Browser, Betriebssystem und Art des Geräts. Auf deinem Gerät wird dafür nichts gespeichert. Damit ein Besuch nicht doppelt zählt, bildet Vercel aus dem Aufruf eine Kennung, die nach 24 Stunden verworfen wird. Wir sehen nur zusammengefasste Zahlen, keine einzelnen Personen. Rechtsgrundlage ist unser berechtigtes Interesse, die Seite zu verbessern (Art. 6 Abs. 1 lit. f DSGVO). Du kannst dem jederzeit per E-Mail widersprechen.'],
    ['Aufruf der Website', 'Die Seite liegt bei Vercel Inc. (USA). Beim Öffnen verarbeitet Vercel in unserem Auftrag technisch notwendige Daten wie deine IP-Adresse und den Zeitpunkt des Zugriffs, damit die Seite sicher ausgeliefert werden kann (Art. 6 Abs. 1 lit. f DSGVO). Die Übermittlung in die USA ist durch die Standardvertragsklauseln der EU abgesichert.'],
    ['Speicherdauer', 'Nachrichten werden gelöscht, sobald sie für die Fahrt nicht mehr gebraucht werden. Belege werden so lange aufbewahrt, wie es das Steuerrecht verlangt.'],
    ['Deine Rechte', 'Du kannst Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung deiner Daten verlangen und der Verarbeitung widersprechen. Beschwerden nimmt die Österreichische Datenschutzbehörde entgegen (dsb.gv.at).'],
  ],
  en: [
    ['No cookies, no advertising', 'This website sets no cookies and uses no advertising services. Fonts and images come from the same server as the page.'],
    ['Your request', 'Whatever you type into a form stays in your browser. Only when you send the finished message yourself by WhatsApp, text or email does the driver receive your details: name, phone number, addresses, times, flight number, payment method, your note and your email if you give one. He needs them to carry out the ride (Art. 6(1)(b) GDPR).'],
    ['What your device remembers', 'Your browser only stores your name and meeting point for the ride home if you tick the box for it. Both stay on your device. Untick the box and they are deleted. What you enter in the airport form is only remembered by the open tab, so nothing is lost while you browse. Close it and it is gone.'],
    ['WhatsApp', 'WhatsApp is operated by WhatsApp Ireland Limited, and its privacy policy applies to messages sent there. If you would rather not use WhatsApp, copy the text and send it another way, or call.'],
    ['Departure board', 'Your browser requests departures from Supabase, which receives connection details such as your IP address. The database holds the driver account and the latest ride ID, district, departure time and seat count. Each new ride replaces the previous one. Only the driver signs in. The session is stored on the driver’s device.'],
    ['Live location', 'The driver does not share his location on this website. Once he has confirmed, he sends it to you directly in the chat.'],
    ['Visitor numbers without cookies', 'We use Vercel Web Analytics to count how often each page is opened. It records the page, the time, the page you came from, your approximate area, and your browser, operating system and type of device. Nothing is stored on your device for this. So that a visit is not counted twice, Vercel creates an identifier from the request and discards it after 24 hours. We only see combined numbers, not individual people. The legal basis is our legitimate interest in improving the site (Art. 6(1)(f) GDPR). You can object at any time by email.'],
    ['Visiting the website', 'The site is hosted by Vercel Inc. (USA). When you open it, Vercel processes technically necessary data on our behalf, such as your IP address and the time of access, so the page can be delivered securely (Art. 6(1)(f) GDPR). The transfer to the USA is covered by the EU standard contractual clauses.'],
    ['How long data is kept', 'Messages are deleted once they are no longer needed for the ride. Receipts are kept for as long as tax law requires.'],
    ['Your rights', 'You can request access, correction, deletion, restriction and transfer of your data, and object to its processing. Complaints can be made to the Austrian Data Protection Authority (dsb.gv.at).'],
  ],
};

export default function Privacy() {
  const { t, language, path } = useLanguage();
  return (
    <div className="wrap max-w-[52rem] py-10 sm:py-14">
      <h1>{t('Datenschutz', 'Privacy')}</h1>
      <div className="mt-8 grid gap-8">
        {sectionsFor(language).map(([title, text]) => (
          <section key={title}>
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-2">{text}</p>
          </section>
        ))}
        <p>
          {t(`Verantwortlich ist ${site.legal.name}, ${site.legal.address}. Alle Kontaktdaten stehen im `, `The controller is ${site.legal.name}, ${site.legal.address}. Full contact details are in the `)}
          <Link to={path('imprint')} className="font-semibold underline underline-offset-4">
            {t('Impressum', 'legal notice')}
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
