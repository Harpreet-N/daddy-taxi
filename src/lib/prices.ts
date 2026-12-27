import { site } from '../config/site';
import { ALL_TOWNS, DEUTSCH_WAGRAM } from './districts';

const OUTER = new Set([12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23]);

const town = (nr: number) => ALL_TOWNS.find((place) => place.nr === nr);

/** Fixpreis fürs ganze Auto zwischen Wien oder einem der Orte und dem Flughafen. */
export const airportPrice = (district: number) =>
  district === DEUTSCH_WAGRAM
    ? site.airportPrice.deutschWagram
    : (town(district)?.price ?? (OUTER.has(district) ? site.airportPrice.outer : site.airportPrice.inner));

/** Übliche Fahrzeit zum Flughafen in Minuten, von bis. */
export const airportMinutes = (district: number) => (district === DEUTSCH_WAGRAM ? [30, 45] : (town(district)?.minutes ?? (OUTER.has(district) ? [25, 50] : [20, 40])));

/** 20., 21. und 22. liegen direkt an der Strecke nach Deutsch-Wagram. */
const NEAR_HOME = new Set([20, 21, 22]);

/** Feierabend-Angebot von Wien nach Deutsch-Wagram, fürs ganze Auto. */
export const homePrice = (pickupDistrict: number) =>
  NEAR_HOME.has(pickupDistrict) ? site.eveningOffer.near : site.eveningOffer.far;

const { from, to } = site.eveningOffer;
const hoursText = (hours: { from: number; to: number }) => ({
  de: `${hours.from} bis ${hours.to} Uhr`,
  en: `${hours.from}:00 to ${hours.to}:00`,
});

export const offerHours = hoursText(site.eveningOffer);
/** Abholung oder Landung einer Flughafenfahrt muss in dieser Zeit liegen. */
export const airportHours = hoursText(site.airportHours);

/** Abholzeiten im Angebot, alle halben Stunden: 17:00, 17:30 … 19:00 */
export const offerTimes = Array.from({ length: (to - from) * 2 + 1 }, (_, i) => `${from + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`);
