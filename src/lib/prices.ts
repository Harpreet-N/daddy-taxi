import { site } from '../config/site';
import { DEUTSCH_WAGRAM } from './districts';

const OUTER = new Set([12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23]);

/** Fixpreis fürs ganze Auto zwischen Wien und dem Flughafen. */
export const airportPrice = (district: number) =>
  district === DEUTSCH_WAGRAM
    ? site.airportPrice.deutschWagram
    : OUTER.has(district)
      ? site.airportPrice.outer
      : site.airportPrice.inner;

/** Übliche Fahrzeit zum Flughafen in Minuten, von bis. */
export const airportMinutes = (district: number) => (district === DEUTSCH_WAGRAM ? [30, 45] : OUTER.has(district) ? [25, 50] : [20, 40]);

/** Preis pro Sitz für die Heimfahrt. 21. und 22. liegen direkt an der Strecke. */
export const homePrice = (pickupDistrict: number) =>
  pickupDistrict === 21 || pickupDistrict === 22
    ? site.homePricePerSeat.near
    : site.homePricePerSeat.far;
