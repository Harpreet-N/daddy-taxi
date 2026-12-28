import { site } from '../config/site';
import type { FaqItem } from './faq';
import { airportMinutes, airportPrice } from './prices';
import type { Language } from './routes';

type Copy = { intro: string; heading: string; paragraphs: string[] };

export const TOWN_PAGES = {
  strasshof: {
    nr: 2231,
    name: 'Strasshof',
    text: {
      de: {
        intro: 'Dein Fahrer wohnt gleich nebenan in Deutsch-Wagram. Er holt dich in Strasshof an der Nordbahn an der Haustür ab.',
        heading: 'Direkt statt über Wien',
        paragraphs: [
          'Ob du am Bahnhof, in Silberwald oder ganz woanders in Strasshof wohnst: Der Preis ist derselbe, und du steigst erst am Terminal wieder aus.',
          'Mit der S-Bahn fährst du zuerst nach Wien und steigst dort um. Bis Ende Oktober 2027 ist dabei auch noch die Stammstrecke zwischen Praterstern und Hauptbahnhof gesperrt.',
        ],
      },
      en: {
        intro: 'Your driver lives next door in Deutsch-Wagram. He picks you up at your front door in Strasshof an der Nordbahn.',
        heading: 'Direct instead of via Vienna',
        paragraphs: [
          'Whether you live near the station, in Silberwald or anywhere else in Strasshof, the price is the same, and you only get out at the terminal.',
          'By S-Bahn you first travel into Vienna and change there. Until the end of October 2027 the main line between Praterstern and Hauptbahnhof is closed as well.',
        ],
      },
    },
  },
  grossEnzersdorf: {
    nr: 2301,
    name: 'Groß-Enzersdorf',
    text: {
      de: {
        intro: 'Der Flughafen liegt fast in Sichtweite, nur leider am anderen Ufer der Donau. Dein Fahrer bringt dich ohne Umsteigen hin.',
        heading: 'Nah dran, aber ohne Brücke',
        paragraphs: [
          'Zwischen Groß-Enzersdorf und Schwechat gibt es keine Straßenbrücke. Der Weg führt über Wien, deshalb hängt die Fahrzeit vom Verkehr auf der Tangente ab. Der Preis bleibt trotzdem gleich.',
          'Einen Bahnhof hat Groß-Enzersdorf nicht. Mit Bus und Bahn steigst du mehrmals um, mit Koffern ist das mühsam.',
        ],
      },
      en: {
        intro: 'The airport is almost within sight, but on the other side of the Danube. Your driver takes you there without changing.',
        heading: 'Close, but no bridge',
        paragraphs: [
          'There is no road bridge between Groß-Enzersdorf and Schwechat. The way leads through Vienna, so the travel time depends on traffic on the Tangente motorway. The price stays the same.',
          'Groß-Enzersdorf has no train station. By bus and train you change several times, which is hard work with suitcases.',
        ],
      },
    },
  },
} satisfies Record<string, { nr: number; name: string; text: Record<Language, Copy> }>;

export type TownKey = keyof typeof TOWN_PAGES;

export function townFaq(town: TownKey, language: Language): FaqItem[] {
  const { nr, name } = TOWN_PAGES[town];
  const price = airportPrice(nr);
  const back = price - site.returnDiscountPerRide;
  const [from, to] = airportMinutes(nr);
  return language === 'de'
    ? [
        { q: `Was kostet das Taxi von ${name} zum Flughafen Wien?`, a: `${price} € fürs ganze Auto, auch zu viert. Mit Rückfahrt sind es ${back} € pro Strecke.` },
        { q: `Wie lange fährt man von ${name} zum Flughafen?`, a: `Meist ${from} bis ${to} Minuten. Rechne für die Abholzeit noch zwei Stunden am Flughafen dazu, bei Fernflügen besser drei.` },
        { q: `Fährt er auch vom Flughafen nach ${name}?`, a: `Ja, zum selben Preis. Er schaut mit deiner Flugnummer nach, wann du landest, und wartet in der Ankunftshalle. ${site.airportWaitMinutes} Minuten sind dabei.` },
      ]
    : [
        { q: `How much is a taxi from ${name} to Vienna Airport?`, a: `€${price} for the whole car, even with four people. With a return trip it is €${back} each way.` },
        { q: `How long does it take from ${name} to the airport?`, a: `Usually ${from} to ${to} minutes. When choosing a pickup time, add two hours at the airport, or three for long-haul flights.` },
        { q: `Does he also drive from the airport to ${name}?`, a: `Yes, at the same price. He uses your flight number to check when you land and waits in the arrivals hall. ${site.airportWaitMinutes} minutes are included.` },
      ];
}
