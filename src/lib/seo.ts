import { townFaq } from './towns';
import { site } from '../config/site';
import { DISTRICT_GUIDE } from './districtGuide';
import { DEUTSCH_WAGRAM, DISTRICTS, TOWNS, districtName } from './districts';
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

/** Fragen auf der Vergleichsseite. Fahrpreise der Öffis: Stand siehe `transitChecked` in site.json. */
export function compareFaq(language: Language): FaqItem[] {
  return language === 'de'
    ? [
        { q: 'Fährt die S7 zum Flughafen Wien?', a: 'Ja, aber bis Ende Oktober 2027 nur zwischen St. Marx und dem Flughafen. Von Floridsdorf, Praterstern oder Wien Mitte kommst du mit ihr nicht direkt hin. In St. Marx halten die Straßenbahnen 18 und 71.' },
        { q: 'Fährt der CAT?', a: 'Nicht als Zug. Bis Ende Oktober 2027 fahren stattdessen Busse zwischen Wien Mitte und dem Flughafen, bis zu fünfmal pro Stunde.' },
        { q: 'Was ist am günstigsten?', a: 'Der Zug ab Wien Hauptbahnhof. Railjet, Intercity und REX7 kosten mit einem Einzelticket 5,50 € pro Person. Wer schon ein Ticket für die Kernzone Wien hat, zahlt nur das Stück ab der Stadtgrenze.' },
        { q: 'Ab wann lohnt sich ein Taxi?', a: `Zu viert mit dem CAT-Bus zahlt ihr 59,60 €, im Taxi ${inner} bis ${site.airportPrice.outer} €, und zwar ab der Haustür. Allein mit Handgepäck ist der Zug fast immer günstiger.` },
      ]
    : [
        { q: 'Does the S7 run to Vienna Airport?', a: 'Yes, but until the end of October 2027 only between St. Marx and the airport. It does not take you there directly from Floridsdorf, Praterstern or Wien Mitte. Trams 18 and 71 stop at St. Marx.' },
        { q: 'Is the CAT running?', a: 'Not as a train. Until the end of October 2027 buses run between Wien Mitte and the airport instead, up to five times an hour.' },
        { q: 'What is the cheapest way?', a: 'The train from Wien Hauptbahnhof. Railjet, Intercity and REX7 cost €5.50 per person with a single ticket. If you already have a ticket for Vienna’s core zone, you only pay for the part beyond the city limits.' },
        { q: 'When is a taxi worth it?', a: `Four people pay €59.60 on the CAT bus and €${inner} to €${site.airportPrice.outer} in a taxi, which also picks you up at your door. If you travel alone with hand luggage, the train is almost always cheaper.` },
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

/** "Straße 1, 1150 Wien" in die Felder zerlegt, die Google erwartet. */
const [, street, zip, city] = /^(.*), (\d{4}) (.*)$/.exec(site.legal.address) ?? [];
const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
const offer = (name: string, price: number) => ({ '@type': 'Offer', name, price, priceCurrency: 'EUR' });

const businessSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'TaxiService'],
      '@id': `${site.siteUrl}/#business`,
      name: brand,
      url: `${site.siteUrl}/`,
      image: `${site.siteUrl}/og.png`,
      logo: `${site.siteUrl}/icon-512.png`,
      founder: { '@type': 'Person', name: site.legal.name },
      telephone: site.phone.replace(/\s/g, ''),
      email: site.legal.email,
      ...(street && { address: { '@type': 'PostalAddress', streetAddress: street, postalCode: zip, addressLocality: city, addressCountry: 'AT' } }),
      areaServed: [
        { '@type': 'City', name: 'Wien', sameAs: 'https://www.wikidata.org/wiki/Q1741' },
        { '@type': 'Place', name: 'Flughafen Wien-Schwechat' },
        { '@type': 'City', name: 'Deutsch-Wagram' },
        ...TOWNS.map((town) => ({ '@type': 'City', name: town.name })),
      ],
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: clock(site.airportHours.from),
        closes: clock(site.eveningOffer.to),
      },
      priceRange: `€${near}–€${Math.max(deutschWagram, ...TOWNS.map((town) => town.price))}`,
      currenciesAccepted: 'EUR',
      paymentAccepted: 'Cash, Credit Card',
      contactPoint: { '@type': 'ContactPoint', telephone: site.phone.replace(/\s/g, ''), contactType: 'customer service', availableLanguage: ['German', 'English'] },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Fixpreise fürs ganze Auto',
        itemListElement: [
          offer('Flughafentaxi Wien, 1. bis 11. und 20. Bezirk', inner),
          offer('Flughafentaxi Wien, 12. bis 19. und 21. bis 23. Bezirk', site.airportPrice.outer),
          offer('Flughafentaxi Deutsch-Wagram', deutschWagram),
          ...TOWNS.map((town) => offer(`Flughafentaxi ${town.name}`, town.price)),
          offer('Wien 20., 21. und 22. Bezirk nach Deutsch-Wagram, Feierabend-Angebot', near),
          offer('Übriges Wien nach Deutsch-Wagram, Feierabend-Angebot', far),
        ],
      },
    },
    { '@type': 'WebSite', '@id': `${site.siteUrl}/#website`, url: `${site.siteUrl}/`, name: brand, inLanguage: ['de-AT', 'en'], publisher: { '@id': `${site.siteUrl}/#business` } },
  ],
};

/** Kurzfassung für ChatGPT und andere KI-Suchen. Kommt aus denselben Preisen wie die Seite. */
export const llmsText = () => `# ${brand}

> Taxi in Wien mit einem Auto und einem Fahrer, ${site.legal.name}. Fixpreise zum Flughafen Wien-Schwechat (VIE) und abends von Wien nach Deutsch-Wagram.
> Vienna taxi with one car and one driver. Fixed prices to Vienna International Airport (VIE) and, in the evening, from Vienna to Deutsch-Wagram.

## Flughafentaxi (täglich, ${airportHours.de}, Preis fürs ganze Auto, pro Strecke)
- Wien, 1. bis 11. und 20. Bezirk: ${inner} €
- Wien, 12. bis 19. und 21. bis 23. Bezirk: ${site.airportPrice.outer} €
- Deutsch-Wagram (2232): ${deutschWagram} €
${TOWNS.map((town) => `- ${town.name} (${town.nr}): ${town.price} €\n`).join('')}- Hin- und Rückfahrt zusammen: ${site.returnDiscountPerRide} € Rabatt pro Strecke
- Zwischenstopp in Wien: ${site.stopPrice} €, höchstens drei. Bei großen Umwegen mehr, der Preis wird vor der Zusage genannt
- Nach der Landung ${site.airportWaitMinutes} Minuten Wartezeit inklusive, danach gegen Aufpreis

## Feierabend-Angebot von Wien nach Deutsch-Wagram (täglich, ${offerHours.de}, Preis fürs ganze Auto)
- Ab dem 20., 21. und 22. Bezirk: ${near} €
- Ab allen anderen Bezirken: ${far} €

## Gut zu wissen
- Auto: ${site.car.name}, bis zu ${site.car.seats} Personen und ${site.car.cases} Koffer
- Kein Kindersitz im Auto, eigene Sitze sind willkommen
- Bezahlung am Ende der Fahrt, bar oder mit Karte
- Kostenlos absagen bis ${site.freeCancelHours} Stunden vorher
- Anfrage per WhatsApp oder Telefon: ${site.phone}. Fix ist die Fahrt, sobald der Fahrer zusagt.

## Seiten
${(['airport', 'ride', 'deutschWagram', 'strasshof', 'grossEnzersdorf', 'districts', 'compare', 'faq', 'imprint'] as const).map((key) => `- [${TEXT[key].de[0].split(' | ')[0]}](${site.siteUrl}${ROUTES[key].de})`).join('\n')}
- [English version](${site.siteUrl}${ROUTES.home.en})
`;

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
  strasshof: {
    de: [`Flughafentaxi Strasshof: ${site.airportPrice.strasshof} € Fixpreis | ${brand}`, `Taxi von Strasshof an der Nordbahn zum Flughafen Wien und zurück: ${site.airportPrice.strasshof} € fürs ganze Auto. Der Fahrer kommt aus Deutsch-Wagram.`],
    en: [`Airport taxi Strasshof: €${site.airportPrice.strasshof} fixed price`, `Taxi from Strasshof an der Nordbahn to Vienna Airport and back: €${site.airportPrice.strasshof} for the whole car. The driver lives in Deutsch-Wagram.`],
  },
  grossEnzersdorf: {
    de: [`Flughafentaxi Groß-Enzersdorf: ${site.airportPrice.grossEnzersdorf} € Fixpreis`, `Taxi von Groß-Enzersdorf zum Flughafen Wien und zurück: ${site.airportPrice.grossEnzersdorf} € fürs ganze Auto, bis zu vier Personen. Ohne Umsteigen über die Donau.`],
    en: [`Airport taxi Groß-Enzersdorf: €${site.airportPrice.grossEnzersdorf} fixed price`, `Taxi from Groß-Enzersdorf to Vienna Airport and back: €${site.airportPrice.grossEnzersdorf} for the whole car, up to four people. Across the Danube without changing.`],
  },
  compare: {
    de: ['Zum Flughafen Wien: S7, CAT, Zug, Bus oder Taxi?', 'S7 nur bis St. Marx, CAT als Bus: So kommst du bis Oktober 2027 zum Flughafen Wien. Alle Wege mit Fahrzeit und Preis für eine und vier Personen.'],
    en: ['Getting to Vienna Airport: train, CAT, bus or taxi?', 'The S7 stops at St. Marx and the CAT is a bus. All ways to Vienna Airport until October 2027, with travel time and price for one and four people.'],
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
          key === 'home' ? [businessSchema] : key === 'compare' ? [faqSchema(compareFaq(language))] : key === 'strasshof' || key === 'grossEnzersdorf' ? [faqSchema(townFaq(key, language))] : key === 'deutschWagram' ? [faqSchema(deutschWagramFaq(language))] : key === 'faq' ? [faqSchema(FAQ[language].flatMap((group) => group.items))] : undefined,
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
