import { site } from '../config/site';
import { DEUTSCH_WAGRAM } from './districts';
import { airportHours, airportMinutes, airportPrice } from './prices';
import { viennaDate } from './ride';

export type Direction = 'to' | 'from';
export type StopsMode = 'same' | 'different' | 'none';

export interface Place {
  district: number;
  street: string;
}

export interface Booking {
  direction: Direction;
  district: number;
  street: string;
  date: string;
  time: string;
  flight: string;
  /** Abflugzeit, freiwillig. Daraus kommt der Vorschlag für die Abholzeit. */
  takeoff: string;
  back: boolean;
  backSame: boolean;
  backDistrict: number;
  backStreet: string;
  backDate: string;
  backTime: string;
  backFlight: string;
  backFlightLater: boolean;
  backTakeoff: string;
  people: number;
  cases: number;
  stops: Place[];
  backStopsMode: StopsMode;
  backStops: Place[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  payment: 'cash' | 'card' | null;
  note: string;
}

export const MAX_STOPS = 3;

export const emptyBooking: Booking = {
  direction: 'to',
  district: 0,
  street: '',
  date: '',
  time: '',
  flight: '',
  takeoff: '',
  back: false,
  backSame: true,
  backDistrict: 0,
  backStreet: '',
  backDate: '',
  backTime: '',
  backFlight: '',
  backFlightLater: false,
  backTakeoff: '',
  people: 1,
  cases: 1,
  stops: [],
  backStopsMode: 'same',
  backStops: [],
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  payment: null,
  note: '',
};

export interface Leg {
  direction: Direction;
  district: number;
  street: string;
  date: string;
  time: string;
  flight: string;
  flightLater: boolean;
  /** Nur auf dem Weg zum Flughafen */
  takeoff: string;
  stops: Place[];
  price: number;
}

/** Zwischenstopps gibt es nur in Wien. Von Deutsch-Wagram aus wären sie ein Umweg durch die ganze Stadt. */
export const stopsAllowed = (b: Booking) =>
  b.district !== DEUTSCH_WAGRAM && !(b.back && !b.backSame && b.backDistrict === DEUTSCH_WAGRAM);

/** Zerlegt die Buchung in eine oder zwei Fahrten. Preis, Übersicht und Nachricht rechnen alle damit. */
export function legsOf(b: Booking): Leg[] {
  const price = (district: number, stops: Place[]) =>
    district ? airportPrice(district) + stops.length * site.stopPrice - (b.back ? site.returnDiscountPerRide : 0) : 0;

  const outStops = stopsAllowed(b) ? b.stops : [];
  const out: Leg = {
    direction: b.direction,
    district: b.district,
    street: b.street,
    date: b.date,
    time: b.time,
    flight: b.flight,
    flightLater: false,
    takeoff: b.direction === 'to' ? b.takeoff : '',
    stops: outStops,
    price: price(b.district, outStops),
  };
  if (!b.back) return [out];

  const district = b.backSame ? b.district : b.backDistrict;
  // Ohne Stopp auf der Hinfahrt wird nach der Rückfahrt gar nicht gefragt, also darf dort auch nichts zählen.
  const stops = !outStops.length || b.backStopsMode === 'none' ? [] : b.backStopsMode === 'same' ? outStops : b.backStops;
  return [
    out,
    {
      direction: b.direction === 'to' ? 'from' : 'to',
      district,
      street: b.backSame ? b.street : b.backStreet,
      date: b.backDate,
      time: b.backTime,
      flight: b.backFlight,
      flightLater: b.backFlightLater,
      takeoff: b.direction === 'from' ? b.backTakeoff : '',
      stops,
      price: price(district, stops),
    },
  ];
}

export const totalOf = (b: Booking) => legsOf(b).reduce((sum, leg) => sum + leg.price, 0);

export type Errors = Record<string, string | undefined>;

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const isPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').length;
  return /^\+?[\d\s()/-]+$/.test(value.trim()) && digits >= 8 && digits <= 15;
};

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
export const FIRST_PICKUP = clock(site.airportHours.from);
export const LAST_PICKUP = clock(site.airportHours.to);
const inHours = (time: string) => time >= FIRST_PICKUP && time <= LAST_PICKUP;

export function validateBooking(b: Booking, t: <T>(de: T, en: T) => T, now = Date.now()): Errors {
  const e: Errors = {};
  const missingDistrict = t('Bitte den Bezirk wählen.', 'Please choose the district.');
  const missingStreet = t('Straße und Hausnummer fehlen.', 'Street and number are missing.');
  const missingFlight = t('Mit der Flugnummer sieht er, ob du später landest.', 'With the flight number he can see if you land late.');
  const outsideHours = t(`Er fährt nur von ${airportHours.de}.`, `He only drives from ${airportHours.en}.`);
  const checkPlaces = (key: string, places: Place[]) =>
    places.forEach((place, i) => {
      if (!place.district) e[`${key}${i}.district`] = missingDistrict;
      if (!place.street.trim()) e[`${key}${i}.street`] = missingStreet;
    });

  if (!b.district) e.district = missingDistrict;
  if (!b.street.trim()) e.street = missingStreet;
  if (!b.date) e.date = t('Welcher Tag?', 'Which day?');
  if (!b.time) e.time = t('Welche Uhrzeit?', 'What time?');
  else if (!inHours(b.time)) e.time = outsideHours;
  if (b.date && b.time) {
    const hours = site.airportMinNoticeHours;
    const lead = viennaDate(b.date, b.time).getTime() - now;
    if (lead < 0) e.time = t('Dieser Zeitpunkt ist schon vorbei.', 'That time has already passed.');
    else if (!inHours(b.time)) e.time = outsideHours;
    else if (lead < hours * 3_600_000)
      e.time = site.phone
        ? t(`Weniger als ${hours} Stunden vorher bitte anrufen: ${site.phone}`, `With less than ${hours} hours’ notice, please call: ${site.phone}`)
        : t(`Bitte mindestens ${hours} Stunden vorher anfragen.`, `Please ask at least ${hours} hours ahead.`);
  }
  if (b.direction === 'from' && !b.flight.trim()) e.flight = missingFlight;

  if (b.back) {
    if (!b.backSame) {
      if (!b.backDistrict) e.backDistrict = missingDistrict;
      if (!b.backStreet.trim()) e.backStreet = missingStreet;
    }
    if (!b.backDate) e.backDate = t('Welcher Tag?', 'Which day?');
    if (!b.backTime) e.backTime = t('Welche Uhrzeit?', 'What time?');
    else if (!inHours(b.backTime)) e.backTime = outsideHours;
    if (b.date && b.time && b.backDate && b.backTime && viennaDate(b.backDate, b.backTime) <= viennaDate(b.date, b.time))
      e.backDate = t('Die Rückfahrt muss nach der Hinfahrt liegen.', 'The return must be after the outbound ride.');
    if (b.direction === 'to' && !b.backFlightLater && !b.backFlight.trim()) e.backFlight = missingFlight;
  }

  if (stopsAllowed(b)) checkPlaces('stop', b.stops);
  if (stopsAllowed(b) && b.back && b.stops.length && b.backStopsMode === 'different') checkPlaces('backStop', b.backStops);

  if (!b.firstName.trim()) e.firstName = t('Bitte den Vornamen eintragen.', 'Please enter your first name.');
  if (!b.lastName.trim()) e.lastName = t('Bitte den Nachnamen eintragen.', 'Please enter your last name.');
  if (b.email.trim() && !isEmail(b.email)) e.email = t('Bitte eine gültige E-Mail eintragen, z. B. eva@beispiel.at.', 'Please enter a valid email, e.g. eva@example.com.');
  if (!isPhone(b.phone)) e.phone = t('Bitte eine gültige Telefonnummer eintragen, z. B. +43 660 1234567.', 'Please enter a valid phone number, e.g. +43 660 1234567.');
  if (!b.payment) e.payment = t('Bar oder mit Karte?', 'Cash or card?');
  return e;
}

/** So viele Minuten vor Abflug sollte man am Flughafen sein. */
const BEFORE_TAKEOFF = 120;

/**
 * Vorschlag für die Abholzeit: zwei Stunden vor Abflug dort sein, längste übliche Fahrzeit,
 * zehn Minuten pro Stopp. Auf fünf Minuten abgerundet.
 */
export function suggestPickup(takeoff: string, district: number, stops: number): { time: string; dayBefore: boolean } | null {
  const match = /^(\d{2}):(\d{2})$/.exec(takeoff);
  if (!match) return null;
  const ride = district ? airportMinutes(district)[1] : 50;
  const minutes = Math.floor((Number(match[1]) * 60 + Number(match[2]) - BEFORE_TAKEOFF - ride - stops * 10) / 5) * 5;
  const start = (minutes + 1440) % 1440;
  return {
    time: `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`,
    dayBefore: minutes < 0,
  };
}
