import { site } from '../config/site';
import { DISTRICT_GUIDE } from './districtGuide';
import { DEUTSCH_WAGRAM, DISTRICTS, districtName } from './districts';
import { DISTRICT_INFO, airportKilometres, districtPlaces } from './districtInfo';
import { FAQ, type FaqItem } from './faq';
import { airportHours, airportMinutes, airportPrice, homePrice, offerHours } from './prices';
import { DRIVER_PATH, ROUTES, districtPath, type Language, type RouteKey } from './routes';

export interface PageMeta {
  path: string;
  language: Language;
  title: string;
  description: string;
  /** Pfad derselben Seite in der anderen Sprache */
  alternate?: string;
  noindex?: boolean;
  jsonLd?: object[];
}

const brand = site.brand;
const { inner, deutschWagram } = site.airportPrice;
const { near, far } = site.eveningOffer;

/** Fragen zu einem Bezirk. Stehen sichtbar auf der Seite und wortgleich im Schema. */
export function districtFaq(nr: number, language: Language): FaqItem[] {
  const name = districtName(nr);
  const [from, to] = airportMinutes(nr);
  const price = airportPrice(nr);
  const ride = homePrice(nr);
  const places = districtPlaces(nr, language);
  return language === 'de'
    ? [
        { q: `Was kostet das Flughafentaxi ab ${name}?`, a: `${price} € fürs ganze Auto, zum Flughafen oder zurück. Buchst du beide Strecken, zahlst du je ${price - site.returnDiscountPerRide} €.` },
        { q: `Wie lange dauert die Fahrt von ${name} zum Flughafen?`, a: `Meist ${from} bis ${to} Minuten für rund ${airportKilometres(nr)} Kilometer. Im Berufsverkehr plan lieber etwas mehr ein.` },
        { q: `Wo werde ich in ${name} abgeholt?`, a: `An jeder Adresse im ${nr}. Bezirk, auch bei Orten wie ${places[0]} oder ${places[1]}.` },
        { q: `Was kostet das Taxi von ${name} nach Deutsch-Wagram?`, a: `Von ${offerHours.de} ${ride} € fürs ganze Auto. Das ist das Feierabend-Angebot, weil er dann selbst heimfährt.` },
      ]
    : [
        { q: `How much is an airport taxi from ${name}?`, a: `€${price} for the whole car, to the airport or back. If you book both ways, you pay €${price - site.returnDiscountPerRide} each way.` },
        { q: `How long does it take from ${name} to the airport?`, a: `Usually ${from} to ${to} minutes for about ${airportKilometres(nr)} kilometres. Allow a little more at rush hour.` },
        { q: `Where will I be picked up in ${name}?`, a: `At any address in district ${nr}, including places like ${places[0]} or ${places[1]}.` },
        { q: `How much is a taxi from ${name} to Deutsch-Wagram?`, a: `From ${offerHours.en} it is €${ride} for the whole car. That is the after-work offer, because he is driving home himself.` },
      ];
}

export function deutschWagramFaq(language: Language): FaqItem[] {
  const price = airportPrice(DEUTSCH_WAGRAM);
  const [from, to] = airportMinutes(DEUTSCH_WAGRAM);
  const off = site.returnDiscountPerRide;
  return language === 'de'
    ? [
        { q: 'Was kostet das Taxi von Deutsch-Wagram zum Flughafen Wien?', a: `${price} € fürs ganze Auto, egal ob ihr zu zweit oder zu viert fahrt. Mit Rückfahrt sind es ${price - off} € pro Strecke.` },
        { q: 'Wie lange fährt man von Deutsch-Wagram zum Flughafen?', a: `Meist ${from} bis ${to} Minuten. Für die Abholzeit rechnen wir zwei Stunden am Flughafen dazu, bei Fernflügen besser drei.` },
        { q: 'Holt er mich auch sehr früh am Morgen ab?', a: `Ab ${site.airportHours.from} Uhr. Er startet selbst in Deutsch-Wagram und muss nicht erst anreisen. Frag am besten ein, zwei Tage vorher an.` },
        { q: 'Bringt er mich nach der Landung wieder heim?', a: `Ja. Buch die Rückfahrt gleich mit, dann schaut er nach deinem Flug und wartet in der Ankunftshalle. ${site.airportWaitMinutes} Minuten Wartezeit sind dabei.` },
      ]
    : [
        { q: 'How much is a taxi from Deutsch-Wagram to Vienna Airport?', a: `€${price} for the whole car, whether you are two or four. With a return trip it is €${price - off} each way.` },
        { q: 'How long does it take from Deutsch-Wagram to the airport?', a: `Usually ${from} to ${to} minutes. When choosing a pickup time, allow two hours at the airport, or three for long-haul flights.` },
        { q: 'Will he pick me up very early in the morning?', a: `From ${site.airportHours.from}:00. He starts from Deutsch-Wagram himself and does not have to travel to you first. Ideally ask a day or two ahead.` },
        { q: 'Will he bring me home after landing?', a: `Yes. Book the return trip as well, and he will check your flight and wait in the arrivals hall. ${site.airportWaitMinutes} minutes of waiting are included.` },
      ];
}

const faqSchema = (items: FaqItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** Brotkrumen brauchen ganze Adressen, deshalb erst mit eingetragener Domain. */
const breadcrumbs = (nr: number, language: Language): object[] =>
  site.siteUrl
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: language === 'de' ? 'Alle Bezirke' : 'All districts', item: site.siteUrl + ROUTES.districts[language] },
            { '@type': 'ListItem', position: 2, name: districtName(nr), item: site.siteUrl + districtPath(nr, language) },
          ],
        },
      ]
    : [];

const businessSchema = {
  '@context': 'https://schema.org',
  '@type': 'TaxiService',
  name: brand,
  ...(site.siteUrl && { url: site.siteUrl }),
  areaServed: ['Wien', 'Flughafen Wien-Schwechat', 'Deutsch-Wagram'],
  provider: {
    '@type': 'LocalBusiness',
    name: site.legal.name || brand,
    ...(site.phone && { telephone: site.phone }),
    ...(site.legal.address && { address: site.legal.address }),
    paymentAccepted: 'Cash, Credit Card',
    priceRange: `€${near}–€${Math.max(...Object.values(site.airportPrice))}`,
  },
};

/** Titel höchstens 60 Zeichen, sonst kürzt Google. Jede Seite hat ihr eigenes Suchwort. */
const TEXT: Record<RouteKey, Record<Language, [title: string, description: string]>> = {
  home: {
    de: [`Taxi Flughafen Wien & Deutsch-Wagram | ${brand}`, `Flughafentaxi in Wien von ${airportHours.de}, Fixpreis ab ${inner} €. Und von ${offerHours.de} nach Deutsch-Wagram zum Feierabend-Preis ab ${near} €.`],
    en: [`Vienna Airport & Deutsch-Wagram taxi | ${brand}`, `Vienna airport taxi from ${airportHours.en}, fixed price from €${inner}. And from ${offerHours.en} to Deutsch-Wagram at the after-work price from €${near}.`],
  },
  airport: {
    de: [`Flughafentaxi Wien buchen, hin und zurück | ${brand}`, `Taxi zum oder vom Flughafen Wien, ${airportHours.de}, auf Wunsch mit Rückfahrt und Zwischenstopp. Fixpreis sofort sehen, bar oder mit Karte zahlen.`],
    en: [`Book a Vienna airport taxi, one way or return | ${brand}`, `Request a taxi to or from Vienna Airport, ${airportHours.en}, with return trip and stops if you like. See the fixed price at once, pay by cash or card.`],
  },
  ride: {
    de: [`Taxi Wien – Deutsch-Wagram ab ${near} € | ${brand}`, `Taxi von Wien nach Deutsch-Wagram, ${offerHours.de}: ${near} € ab dem 20., 21. und 22. Bezirk, sonst ${far} €. Fixpreis fürs ganze Auto, Anfrage per WhatsApp.`],
    en: [`Taxi Vienna to Deutsch-Wagram from €${near} | ${brand}`, `Taxi from Vienna to Deutsch-Wagram, ${offerHours.en}: €${near} from districts 20, 21 and 22, otherwise €${far}. Fixed price for the whole car.`],
  },
  faq: {
    de: [`Fragen zu Flughafentaxi und Heimfahrt | ${brand}`, `Preise, Bezahlung, Rückfahrt, Verspätung, Gepäck und Kindersitz: kurze Antworten zu Flughafentaxi Wien und Heimfahrt nach Deutsch-Wagram.`],
    en: [`Airport taxi and ride home: your questions | ${brand}`, `Prices, payment, return trips, delays, luggage and child seats: short answers about the Vienna airport taxi and the ride to Deutsch-Wagram.`],
  },
  deutschWagram: {
    de: [`Flughafentaxi Deutsch-Wagram: ${deutschWagram} € Fixpreis | ${brand}`, `Flughafentaxi von 2232 Deutsch-Wagram zum Flughafen Wien oder retour für ${deutschWagram} € pro Strecke. Dein Fahrer aus dem Ort holt dich vor der Tür ab.`],
    en: [`Airport taxi Deutsch-Wagram: €${deutschWagram} fixed price`, `Taxi between 2232 Deutsch-Wagram and Vienna Airport for €${deutschWagram} one way. A local driver picks you up at your door. Room for ${site.car.seats} passengers.`],
  },
  districts: {
    de: [`Taxi Flughafen Wien: Preise nach Bezirk | ${brand}`, `Was kostet das Taxi zum Flughafen Wien? Fixpreis und Fahrzeit für jeden der 23 Bezirke und Deutsch-Wagram, ab ${inner} € fürs ganze Auto.`],
    en: [`Vienna airport taxi prices by district | ${brand}`, `How much is a taxi to Vienna Airport? Fixed price and travel time for all 23 districts and Deutsch-Wagram, from €${inner} for the whole car.`],
  },
  imprint: { de: [`Impressum | ${brand}`, `Impressum von ${brand}.`], en: [`Legal notice | ${brand}`, `Legal notice for ${brand}.`] },
  privacy: {
    de: [`Datenschutz | ${brand}`, `Welche Daten ${brand} verarbeitet. Kurz gesagt: sehr wenige.`],
    en: [`Privacy | ${brand}`, `What data ${brand} processes. In short: very little.`],
  },
};

const other = (language: Language): Language => (language === 'de' ? 'en' : 'de');
const languages: Language[] = ['de', 'en'];

export const PAGES: PageMeta[] = [
  ...languages.flatMap((language) =>
    (Object.keys(ROUTES) as RouteKey[]).map((key): PageMeta => {
      const [title, description] = TEXT[key][language];
      return {
        path: ROUTES[key][language],
        language,
        title,
        description,
        alternate: ROUTES[key][other(language)],
        jsonLd:
          key === 'home' ? [businessSchema] : key === 'deutschWagram' ? [faqSchema(deutschWagramFaq(language))] : key === 'faq' ? [faqSchema(FAQ[language].flatMap((group) => group.items))] : undefined,
      };
    }),
  ),
  ...languages.flatMap((language) =>
    DISTRICTS.map(({ nr, name }): PageMeta => {
      const price = airportPrice(nr);
      const [from, to] = airportMinutes(nr);
      const places = DISTRICT_INFO[nr] && districtPlaces(nr, language).slice(0, 2).join(language === 'de' ? ' und ' : ' and ');
      return {
        path: districtPath(nr, language),
        language,
        title:
          language === 'de'
            ? `Flughafentaxi ${name}: ${price} € Fixpreis`
            : `Airport taxi ${name}, Vienna: €${price} fixed price`,
        description:
          language === 'de'
            ? `Taxi von ${name} zum Flughafen Wien und zurück: ${price} € fürs ganze Auto, ${from} bis ${to} Minuten. Abholung etwa bei ${places}.`
            : `Taxi from ${name} to Vienna Airport and back: €${price} for the whole car, ${from} to ${to} minutes. Pickup near ${places}, for example.`,
        alternate: districtPath(nr, other(language)),
        // Ohne eigenen Text wären diese Seiten für Google fast Kopien voneinander.
        noindex: !DISTRICT_GUIDE[nr],
        jsonLd: [faqSchema(districtFaq(nr, language)), ...breadcrumbs(nr, language)],
      };
    }),
  ),
  { path: DRIVER_PATH, language: 'de', title: `Heimfahrt ansagen | ${brand}`, description: 'Nur für den Fahrer.', noindex: true },
];

export const pageMeta = (pathname: string) => {
  const clean = pathname.replace(/(.)\/$/, '$1');
  return PAGES.find((page) => page.path === clean);
};
