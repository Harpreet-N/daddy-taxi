import { DISTRICTS } from './districts';

interface DistrictInfo {
  /** Bekannte Orte für die Abholung. Deutsch, Englisch nur wenn es abweicht. */
  places: string[];
  placesEn?: string[];
  neighbours: number[];
}

export const DISTRICT_INFO: Record<number, DistrictInfo> = {
  1: { places: ['Schwedenplatz', 'Karlsplatz', 'Schottentor', 'Hotels am Ring'], placesEn: ['Schwedenplatz', 'Karlsplatz', 'Schottentor', 'hotels on the Ring'], neighbours: [2, 3, 4, 6, 7, 8, 9] },
  2: { places: ['Praterstern', 'Messe Wien', 'Karmelitermarkt', 'WU Campus'], neighbours: [1, 3, 9, 11, 20, 21, 22] },
  3: { places: ['Wien Mitte', 'Rennweg', 'Belvedere', 'Rochusmarkt'], neighbours: [1, 2, 4, 10, 11] },
  4: { places: ['Taubstummengasse', 'Südtiroler Platz', 'TU Wien', 'Freihausviertel'], neighbours: [1, 3, 5, 6, 10] },
  5: { places: ['Margaretenplatz', 'Pilgramgasse', 'Matzleinsdorfer Platz'], neighbours: [4, 6, 10, 12] },
  6: { places: ['Naschmarkt', 'Haus des Meeres', 'Neubaugasse', 'Gumpendorfer Straße'], neighbours: [1, 4, 5, 7, 12, 15] },
  7: { places: ['MuseumsQuartier', 'Spittelberg', 'Volkstheater', 'Siebensternplatz'], neighbours: [1, 6, 8, 15, 16] },
  8: { places: ['Rathaus', 'Josefstädter Straße', 'Theater in der Josefstadt'], placesEn: ['City Hall', 'Josefstädter Straße', 'Theater in der Josefstadt'], neighbours: [1, 7, 9, 16, 17] },
  9: { places: ['AKH', 'Franz-Josefs-Bahnhof', 'Volksoper', 'Altes AKH'], placesEn: ['General Hospital (AKH)', 'Franz-Josefs-Bahnhof', 'Volksoper', 'university campus'], neighbours: [1, 2, 8, 17, 18, 19, 20] },
  10: { places: ['Hauptbahnhof', 'Reumannplatz', 'Sonnwendviertel', 'Therme Wien'], placesEn: ['Main Station (Hauptbahnhof)', 'Reumannplatz', 'Sonnwendviertel', 'Therme Wien'], neighbours: [3, 4, 5, 11, 12, 23] },
  11: { places: ['Gasometer', 'Enkplatz', 'Zentralfriedhof', 'Kaiserebersdorf'], placesEn: ['Gasometer', 'Enkplatz', 'Central Cemetery', 'Kaiserebersdorf'], neighbours: [2, 3, 10, 22] },
  12: { places: ['Bahnhof Meidling', 'Schedifkaplatz', 'Meidlinger Markt', 'Hetzendorf'], placesEn: ['Meidling station', 'Schedifkaplatz', 'Meidlinger Markt', 'Hetzendorf'], neighbours: [5, 6, 10, 13, 15, 23] },
  13: { places: ['Schönbrunn', 'Hietzing', 'Ober St. Veit', 'Klinik Hietzing'], neighbours: [12, 14, 15, 23] },
  14: { places: ['Bahnhof Hütteldorf', 'Baumgarten', 'Technisches Museum', 'Breitensee'], placesEn: ['Hütteldorf station', 'Baumgarten', 'Museum of Technology', 'Breitensee'], neighbours: [13, 15, 16, 17] },
  15: { places: ['Westbahnhof', 'Wiener Stadthalle', 'Schwendermarkt', 'Reindorfgasse'], neighbours: [6, 7, 12, 13, 14, 16] },
  16: { places: ['Yppenplatz', 'Brunnenmarkt', 'Bahnhof Ottakring', 'Klinik Ottakring'], placesEn: ['Yppenplatz', 'Brunnenmarkt', 'Ottakring station', 'Klinik Ottakring'], neighbours: [7, 8, 14, 15, 17] },
  17: { places: ['Bahnhof Hernals', 'Elterleinplatz', 'Dornbach', 'Neuwaldegg'], placesEn: ['Hernals station', 'Elterleinplatz', 'Dornbach', 'Neuwaldegg'], neighbours: [8, 9, 14, 16, 18] },
  18: { places: ['Kutschkermarkt', 'Türkenschanzpark', 'Gersthof', 'Pötzleinsdorf'], neighbours: [9, 17, 19] },
  19: { places: ['Heiligenstadt', 'Grinzing', 'Nußdorf', 'Sievering'], neighbours: [9, 18, 20, 21] },
  20: { places: ['Handelskai', 'Millennium City', 'Wallensteinplatz', 'Jägerstraße'], neighbours: [2, 9, 19, 21] },
  21: { places: ['Bahnhof Floridsdorf', 'Klinik Floridsdorf', 'Leopoldau', 'Stammersdorf'], placesEn: ['Floridsdorf station', 'Klinik Floridsdorf', 'Leopoldau', 'Stammersdorf'], neighbours: [2, 19, 20, 22] },
  22: { places: ['UNO-City', 'Donau Zentrum', 'Seestadt Aspern', 'Klinik Donaustadt'], placesEn: ['UN offices (UNO-City)', 'Donau Zentrum', 'Seestadt Aspern', 'Klinik Donaustadt'], neighbours: [2, 11, 21] },
  23: { places: ['Bahnhof Liesing', 'Alterlaa', 'Mauer', 'Siebenhirten'], placesEn: ['Liesing station', 'Alterlaa', 'Mauer', 'Siebenhirten'], neighbours: [10, 12, 13] },
};

export const districtPlaces = (nr: number, language: 'de' | 'en') =>
  (language === 'en' && DISTRICT_INFO[nr].placesEn) || DISTRICT_INFO[nr].places;

/** Grobe Straßenkilometer ab Bezirksmitte: Luftlinie mal 1,3, auf 5 gerundet. */
export function airportKilometres(nr: number): number {
  const { lat, lng } = DISTRICTS[nr - 1];
  const north = (lat - 48.1103) * 111.2;
  const east = (lng - 16.5697) * 74.2;
  return Math.round((Math.hypot(north, east) * 1.3) / 5) * 5;
}
