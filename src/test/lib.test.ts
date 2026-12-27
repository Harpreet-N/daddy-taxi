import { emptyBooking, legsOf, suggestPickup, totalOf, validateBooking, type Booking } from '../lib/booking';
import { airportMessage, announcement, rideMessage } from '../lib/messages';
import { airportPrice, homePrice, offerTimes } from '../lib/prices';
import { site } from '../config/site';
import { DISTRICT_INFO, airportKilometres } from '../lib/districtInfo';
import { ALL_TOWNS, DEUTSCH_WAGRAM, DISTRICTS, TOWNS, isAirportPlace, nearestDistrict } from '../lib/districts';
import { FAQ } from '../lib/faq';
import { districtFromSlug, districtPath, otherLanguagePath } from '../lib/routes';
import { PAGES } from '../lib/seo';
import { nextTime, rideFromQuery, rideStatus, rideToQuery, viennaDate, type Ride } from '../lib/ride';

const now = new Date('2026-12-24T17:00:00Z'); // 18:00 in Wien
const at = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
const ride: Ride = { district: 12, departsAt: at(30), seats: 3 };

describe('Heimfahrt-Link', () => {
  it('übersteht Hin und Zurück', () => {
    expect(rideFromQuery(rideToQuery(ride), now)).toEqual(ride);
  });

  it.each(['', 'von=24&t=1&p=2', 'von=0&t=1&p=2', 'von=12&t=x&p=2', 'von=12&t=1&p=9', 'von=12&t=99999999&p=2'])(
    'lehnt %s ab',
    (query) => expect(rideFromQuery(query, now)).toBeNull(),
  );

  it('läuft ab', () => {
    expect(rideStatus(ride, now)).toBe('upcoming');
    expect(rideStatus(ride, at(40))).toBe('departing');
    expect(rideStatus(ride, at(51))).toBe('over');
  });

  it('versteht Uhrzeiten nach Mitternacht als morgen', () => {
    const late = new Date('2026-12-24T22:00:00Z');
    expect(nextTime('00:30', late)).toEqual(new Date('2026-12-24T23:30:00Z'));
    expect(nextTime('23:15', late)).toEqual(new Date('2026-12-24T22:15:00Z'));
    expect(nextTime('', late)).toBeNull();
  });
});

describe('Preise', () => {
  it('unterscheidet innere und äußere Bezirke', () => {
    expect(airportPrice(20)).toBe(airportPrice(1));
    expect(airportPrice(15)).toBeGreaterThan(airportPrice(1));
    expect(airportPrice(1)).toBe(42);
    expect(airportPrice(12)).toBe(45);
    expect([20, 21, 22].map(homePrice)).toEqual([25, 25, 25]);
    expect(homePrice(12)).toBe(40);
  });

  it('bietet im Feierabend-Angebot halbe Stunden von 17 bis 19 Uhr an', () => {
    expect(offerTimes).toEqual(['17:00', '17:30', '18:00', '18:30', '19:00']);
  });
});

describe('Bezirk aus Standort', () => {
  it('findet Meidling und erkennt, was nicht Wien ist', () => {
    expect(nearestDistrict(48.1747, 16.3305)).toBe(12);
    expect(nearestDistrict(48.2996, 16.5622)).not.toBeNull();
    expect(nearestDistrict(48.12, 16.56)).not.toBe(1);
    expect(nearestDistrict(47.07, 15.44)).toBeNull();
  });
});

describe('Nachrichten', () => {
  it('Ansage nennt Uhrzeit in Wiener Zeit, Bezirk und Link', () => {
    const text = announcement(ride, 'https://x.test/heimfahrt', now);
    expect(text).toContain('heute um 18:30');
    expect(text).toContain('12. Bezirk, Meidling');
    expect(text).toContain('https://x.test/heimfahrt');
  });

  it('Anfrage enthält Start, Ziel und den Preis fürs ganze Auto', () => {
    const text = rideMessage(ride, { pickupDistrict: 22, pickup: 'U1 Kagran', destination: '', people: 2, name: 'Eva', english: false });
    expect(text).toContain('Einstieg: U1 Kagran, 1220 Wien');
    expect(text).toContain('Ziel: Deutsch-Wagram');
    expect(text).toContain('Preis: 25 € fürs ganze Auto');
  });
});

it('liest Eingaben als Wiener Zeit, im Winter wie im Sommer', () => {
  expect(viennaDate('2026-12-24', '18:00').toISOString()).toBe('2026-12-24T17:00:00.000Z');
  expect(viennaDate('2026-07-01', '18:00').toISOString()).toBe('2026-07-01T16:00:00.000Z');
});

describe('Flughafenbuchung', () => {
  const de = <T,>(text: T) => text;
  const base: Booking = {
    ...emptyBooking,
    district: 15,
    street: 'Testgasse 1',
    date: '2027-01-05',
    time: '06:15',
    firstName: 'Eva',
    lastName: 'Muster',
    email: 'eva@beispiel.at',
    phone: '+43 660 1234567',
    payment: 'cash',
  };
  const back: Booking = { ...base, back: true, backDate: '2027-01-12', backTime: '16:40', backFlight: 'os 881' };
  const check = (b: Booking) => Object.keys(validateBooking(b, de, now.getTime()));
  const outer = site.airportPrice.outer;
  const off = site.returnDiscountPerRide;

  it('rechnet einfache Fahrt, Rückfahrt mit Rabatt und Stopps pro Strecke', () => {
    expect(totalOf(base)).toBe(outer);
    expect(totalOf(back)).toBe(2 * (outer - off));
    const stops = [{ district: 7, street: 'A 1' }];
    expect(totalOf({ ...back, stops })).toBe(2 * (outer - off + site.stopPrice));
    expect(totalOf({ ...back, stops, backStopsMode: 'none' })).toBe(2 * (outer - off) + site.stopPrice);
    expect(totalOf({ ...back, backSame: false, backDistrict: 1, backStreet: 'B 2' })).toBe(outer + site.airportPrice.inner - 2 * off);
  });

  it('verrechnet keine Stopps der Rückfahrt, die man nicht mehr sieht', () => {
    const hidden: Booking = { ...back, stops: [], backStopsMode: 'different', backStops: [{ district: 0, street: '' }] };
    expect(legsOf(hidden)[1].stops).toEqual([]);
    expect(check(hidden)).toEqual([]);
  });

  it('prüft Pflichtfelder', () => {
    expect(check(base)).toEqual([]);
    expect(check(back)).toEqual([]);
    expect(check({ ...emptyBooking }).sort()).toEqual(
      ['date', 'district', 'firstName', 'lastName', 'payment', 'phone', 'street', 'time'],
    );
    expect(check({ ...base, email: 'eva@', phone: 'abc12345' })).toEqual(['email', 'phone']);
    expect(check({ ...base, direction: 'from' })).toEqual(['flight']);
    expect(check({ ...base, email: '' })).toEqual([]);
    expect(check({ ...back, backFlight: '' })).toEqual(['backFlight']);
    expect(check({ ...back, backFlight: '', backFlightLater: true })).toEqual([]);
    expect(check({ ...back, direction: 'from', flight: 'OS1', backFlight: '' })).toEqual([]);
    expect(check({ ...back, backDate: '2027-01-04' })).toEqual(['backDate']);
    expect(check({ ...base, stops: [{ district: 0, street: '' }] })).toEqual(['stop0.district', 'stop0.street']);
  });

  it('rechnet ab Deutsch-Wagram eigenen Preis und keine Stopps', () => {
    const dw: Booking = { ...base, district: DEUTSCH_WAGRAM, stops: [{ district: 7, street: 'A 1' }] };
    expect(totalOf(dw)).toBe(site.airportPrice.deutschWagram);
    expect(check({ ...dw, stops: [{ district: 0, street: '' }] })).toEqual([]);
    expect(airportMessage(dw, false)).toContain('Von: Testgasse 1, 2232 Deutsch-Wagram\nNach: Flughafen Wien');
    const mixed: Booking = { ...back, stops: dw.stops, backSame: false, backDistrict: DEUTSCH_WAGRAM, backStreet: 'B 2' };
    expect(totalOf(mixed)).toBe(outer + site.airportPrice.deutschWagram - 2 * off);
  });

  it('schlägt eine Abholzeit vor', () => {
    expect(suggestPickup('09:00', 15, 0)).toEqual({ time: '06:10', dayBefore: false });
    expect(suggestPickup('09:00', 15, 2)).toEqual({ time: '05:50', dayBefore: false });
    expect(suggestPickup('09:03', DEUTSCH_WAGRAM, 0)).toEqual({ time: '06:15', dayBefore: false });
    expect(suggestPickup('01:30', 1, 0)).toEqual({ time: '22:50', dayBefore: true });
    expect(suggestPickup('', 1, 0)).toBeNull();
  });

  it('schreibt beide Fahrten, Kontakt und Zahlung in die Nachricht', () => {
    const text = airportMessage({ ...back, stops: [{ district: 7, street: 'A 1' }], payment: 'card' }, true);
    expect(text).toContain('FLUGHAFEN: hinbringen\nWann: 05.01.2027, 06:15 Uhr\nVon: Testgasse 1, 1150 Wien\nStopp 1: A 1, 1070 Wien\nNach: Flughafen Wien');
    expect(text).toContain('RÜCKFAHRT: abholen\nWann: 12.01.2027, 16:40 Uhr (Landung)\nVon: Flughafen Wien');
    expect(text).toContain('Flug: OS 881');
    expect(text).toContain('Zahlung: Karte');
    expect(text).toContain(`Gesamt: ${2 * (outer - off + site.stopPrice)} €`);
    expect(text).toContain('Vorname: Eva\nNachname: Muster\nTelefon: +43 660 1234567\nE-Mail: eva@beispiel.at');
    expect(airportMessage(base, false)).not.toMatch(/RÜCKFAHRT|Stopp|Flug:|Notiz|Englisch|\n\n\n/);
  });
});

describe('Seiten und SEO', () => {
  it('hat jede Adresse, jeden Titel und jede Beschreibung nur einmal', () => {
    for (const key of ['path', 'title', 'description'] as const) {
      const values = PAGES.map((page) => page[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it('hält Titel und Beschreibungen in der Länge, die Google anzeigt', () => {
    for (const page of PAGES.filter((p) => !p.noindex)) {
      expect(page.title.length, page.title).toBeLessThanOrEqual(60);
      expect(page.description.length, page.description).toBeLessThanOrEqual(160);
    }
  });

  it('verweist zwischen den Sprachen in beide Richtungen', () => {
    for (const page of PAGES.filter((p) => p.alternate)) {
      expect(otherLanguagePath(page.path)).toBe(page.alternate);
      expect(otherLanguagePath(page.alternate!)).toBe(page.path);
    }
    expect(otherLanguagePath('/fahrer')).toBeNull();
  });

  it('hat Angaben für alle 23 Bezirke, Nachbarn gelten gegenseitig', () => {
    for (const { nr } of DISTRICTS) {
      expect(districtFromSlug(districtPath(nr, 'de').split('/').pop())).toBe(nr);
      expect(airportKilometres(nr)).toBeGreaterThanOrEqual(10);
      for (const next of DISTRICT_INFO[nr].neighbours) expect(DISTRICT_INFO[next].neighbours).toContain(nr);
    }
  });

  it('hat dieselben Fragen in beiden Sprachen', () => {
    expect(FAQ.en.map((group) => group.items.length)).toEqual(FAQ.de.map((group) => group.items.length));
  });

  it('nennt nirgends die alte Marke', () => {
    expect(JSON.stringify([PAGES, FAQ, site])).not.toMatch(/cataleya/i);
  });
});

describe('Orte außerhalb von Wien', () => {
  it.each(ALL_TOWNS)('$name hat eigenen Preis, richtige Adresse und keine Stopps', (town) => {
    const booking: Booking = { ...emptyBooking, district: town.nr, street: 'Hauptstraße 1', date: '2027-02-01', time: '09:00', stops: [{ district: 7, street: 'A 1' }] };
    expect(totalOf(booking)).toBe(town.price);
    expect(airportMessage(booking, false)).toContain(`Hauptstraße 1, ${town.nr} ${town.name}`);
    expect(legsOf(booking)[0].stops).toEqual([]);
  });

  it('zeigt nur Orte mit Preis', () => {
    for (const town of ALL_TOWNS) expect(isAirportPlace(town.nr)).toBe(town.price > 0);
    expect(TOWNS.every((town) => town.price > 0)).toBe(true);
  });
});
