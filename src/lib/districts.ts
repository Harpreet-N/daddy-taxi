import { site } from '../config/site';

/** Wiener Bezirke. lat/lng sind grobe Mittelpunkte, nur um am Handy den Bezirk vorzuschlagen. */
export const DISTRICTS = [
  { nr: 1, name: 'Innere Stadt', lat: 48.208, lng: 16.371 },
  { nr: 2, name: 'Leopoldstadt', lat: 48.211, lng: 16.404 },
  { nr: 3, name: 'Landstraße', lat: 48.195, lng: 16.395 },
  { nr: 4, name: 'Wieden', lat: 48.193, lng: 16.369 },
  { nr: 5, name: 'Margareten', lat: 48.187, lng: 16.355 },
  { nr: 6, name: 'Mariahilf', lat: 48.196, lng: 16.35 },
  { nr: 7, name: 'Neubau', lat: 48.202, lng: 16.348 },
  { nr: 8, name: 'Josefstadt', lat: 48.211, lng: 16.347 },
  { nr: 9, name: 'Alsergrund', lat: 48.224, lng: 16.357 },
  { nr: 10, name: 'Favoriten', lat: 48.16, lng: 16.38 },
  { nr: 11, name: 'Simmering', lat: 48.165, lng: 16.44 },
  { nr: 12, name: 'Meidling', lat: 48.175, lng: 16.325 },
  { nr: 13, name: 'Hietzing', lat: 48.18, lng: 16.265 },
  { nr: 14, name: 'Penzing', lat: 48.2, lng: 16.265 },
  { nr: 15, name: 'Rudolfsheim-Fünfhaus', lat: 48.195, lng: 16.328 },
  { nr: 16, name: 'Ottakring', lat: 48.213, lng: 16.308 },
  { nr: 17, name: 'Hernals', lat: 48.228, lng: 16.3 },
  { nr: 18, name: 'Währing', lat: 48.232, lng: 16.325 },
  { nr: 19, name: 'Döbling', lat: 48.255, lng: 16.335 },
  { nr: 20, name: 'Brigittenau', lat: 48.238, lng: 16.375 },
  { nr: 21, name: 'Floridsdorf', lat: 48.275, lng: 16.41 },
  { nr: 22, name: 'Donaustadt', lat: 48.23, lng: 16.48 },
  { nr: 23, name: 'Liesing', lat: 48.14, lng: 16.29 },
] as const;

export const isDistrict = (nr: number) => Number.isInteger(nr) && nr >= 1 && nr <= 23;

/** Deutsch-Wagram zählt bei Flughafenfahrten wie ein Bezirk. Kennung ist die Postleitzahl. */
export const DEUTSCH_WAGRAM = 2232;

/** Weitere Orte, nur für Flughafenfahrten. Kennung ist die Postleitzahl, `minutes` die übliche Fahrzeit. */
export const ALL_TOWNS = [
  { nr: 2231, page: 'strasshof', name: 'Strasshof', price: site.airportPrice.strasshof, minutes: [35, 50] },
  { nr: 2301, page: 'grossEnzersdorf', name: 'Groß-Enzersdorf', price: site.airportPrice.grossEnzersdorf, minutes: [25, 40] },
] as const;
/** Ein Ort erscheint auf der Seite, sobald in site.json ein Preis über 0 steht. */
export const TOWNS = ALL_TOWNS.filter((town) => town.price > 0);

export const isAirportPlace = (nr: number) => isDistrict(nr) || nr === DEUTSCH_WAGRAM || TOWNS.some((town) => town.nr === nr);

export const districtName = (nr: number) =>
  nr === DEUTSCH_WAGRAM ? 'Deutsch-Wagram' : (ALL_TOWNS.find((town) => town.nr === nr)?.name ?? DISTRICTS[nr - 1]?.name ?? '');

/** Nächster Bezirk zur Position, oder null außerhalb von Wien. */
export function nearestDistrict(lat: number, lng: number): number | null {
  if (lat < 48.11 || lat > 48.33 || lng < 16.18 || lng > 16.58) return null;
  let best = 1;
  let bestDistance = Infinity;
  for (const d of DISTRICTS) {
    // Ein Längengrad ist in Wien nur rund zwei Drittel eines Breitengrads lang.
    const distance = (d.lat - lat) ** 2 + ((d.lng - lng) * 0.667) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = d.nr;
    }
  }
  return best;
}
