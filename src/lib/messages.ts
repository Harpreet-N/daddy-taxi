import { site } from '../config/site';
import { legsOf, totalOf, type Booking, type Leg } from './booking';
import { DEUTSCH_WAGRAM, districtName } from './districts';
import { homePrice } from './prices';
import { formatTime, isToday, type Ride } from './ride';

/** Nachrichten an Papa sind immer auf Deutsch, egal welche Sprache der Gast eingestellt hat. */

const phoneDigits = site.phone.replace(/\D/g, '');

/** Ohne Nummer öffnet WhatsApp die Kontaktauswahl. Praktisch zum Testen. */
export const whatsappUrl = (text: string) =>
  `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;

export const shareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export const smsUrl = (text: string) => `sms:+${phoneDigits}?&body=${encodeURIComponent(text)}`;

export const mailUrl = (subject: string, text: string) =>
  `mailto:${site.legal.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

export const telUrl = () => `tel:+${phoneDigits}`;

const postcode = (district: number) => `1${String(district).padStart(2, '0')}0`;

const address = (place: { street: string; district: number }) =>
  place.district === DEUTSCH_WAGRAM
    ? `${place.street.trim()}, 2232 Deutsch-Wagram`
    : `${place.street.trim()}, ${postcode(place.district)} Wien`;

function legLines(leg: Leg): string[] {
  const [year, month, day] = leg.date.split('-');
  const from = leg.direction === 'from';
  return [
    `Wann: ${day}.${month}.${year}, ${leg.time} Uhr${from ? ' (Landung)' : ''}`,
    `Von: ${from ? 'Flughafen Wien' : address(leg)}`,
    ...leg.stops.map((stop, i) => `Stopp ${i + 1}: ${address(stop)}`),
    `Nach: ${from ? address(leg) : 'Flughafen Wien'}`,
    ...(leg.flight.trim() ? [`Flug: ${leg.flight.trim().toUpperCase()}`] : leg.flightLater ? ['Flug: Nummer kommt noch'] : []),
    ...(leg.takeoff ? [`Abflug: ${leg.takeoff} Uhr`] : []),
    `Preis: ${leg.price} €`,
  ];
}

export function airportMessage(b: Booking, english: boolean): string {
  const [out, back] = legsOf(b);
  return [
    out.direction === 'to' ? 'FLUGHAFEN: hinbringen' : 'FLUGHAFEN: abholen',
    ...legLines(out),
    '',
    ...(back ? [out.direction === 'to' ? 'RÜCKFAHRT: abholen' : 'RÜCKFAHRT: hinbringen', ...legLines(back), ''] : []),
    `Personen: ${b.people}, Koffer: ${b.cases}`,
    `Zahlung: ${b.payment === 'card' ? 'Karte' : 'bar'}`,
    `Gesamt: ${totalOf(b)} €`,
    ...(b.note.trim() ? [`Notiz: ${b.note.trim()}`] : []),
    '',
    `Vorname: ${b.firstName.trim()}`,
    `Nachname: ${b.lastName.trim()}`,
    `Telefon: ${b.phone.trim()}`,
    ...(b.email.trim() ? [`E-Mail: ${b.email.trim()}`] : []),
    ...(english ? ['Bitte auf Englisch antworten'] : []),
  ].join('\n');
}

export interface SeatRequest {
  pickupDistrict: number;
  pickup: string;
  people: number;
  name: string;
  english: boolean;
}

export function seatMessage(ride: Ride, r: SeatRequest): string {
  const price = homePrice(r.pickupDistrict);
  return [
    `HEIMFAHRT: ${r.people === 1 ? '1 Platz' : `${r.people} Plätze`} bitte`,
    '',
    `Abfahrt: ${formatTime(ride.departsAt)} ab ${ride.district}. Bezirk`,
    `Einstieg: ${r.pickup.trim()}, ${postcode(r.pickupDistrict)} Wien`,
    'Ziel: Deutsch-Wagram',
    `Preis: ${price} € pro Person${r.people > 1 ? `, zusammen ${price * r.people} €` : ''}`,
    'Andere dürfen mitfahren, ein kleiner Umweg ist ok.',
    '',
    `Name: ${r.name.trim()}`,
    ...(r.english ? ['Bitte auf Englisch antworten'] : []),
  ].join('\n');
}

export function announcement(ride: Ride, link: string, now = new Date()): string {
  const day = isToday(ride.departsAt, now) ? 'heute' : 'morgen';
  const { near, far } = site.homePricePerSeat;
  return [
    `Ich fahr heim nach Deutsch-Wagram, ${day} um ${formatTime(ride.departsAt)}.`,
    '',
    `Start: ${ride.district}. Bezirk, ${districtName(ride.district)}`,
    `Bei Ankündigung frei: ${ride.seats === 1 ? '1 Platz' : `${ride.seats} Plätze`}`,
    `Preis pro Person: ${far} €, ab dem 21. und 22. Bezirk ${near} €`,
    '',
    `Platz anfragen: ${link}`,
  ].join('\n');
}
