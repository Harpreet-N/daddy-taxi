import { site } from '../config/site';
import { legsOf, totalOf, type Booking, type Leg } from './booking';
import { districtName, isDistrict } from './districts';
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
  isDistrict(place.district)
    ? `${place.street.trim()}, ${postcode(place.district)} Wien`
    : `${place.street.trim()}, ${place.district} ${districtName(place.district)}`;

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

export interface RideRequest {
  pickupDistrict: number;
  pickup: string;
  destination: string;
  people: number;
  name: string;
  english: boolean;
}

/** Mit angesagter Fahrt oder, im Feierabend-Angebot, mit selbst gewähltem Tag und Uhrzeit. */
export function rideMessage(trip: Ride | { date: string; time: string }, r: RideRequest): string {
  const when =
    'departsAt' in trip
      ? `Abfahrt ${formatTime(trip.departsAt)} ab ${trip.district}. Bezirk`
      : `${trip.date.split('-').reverse().join('.')}, ${trip.time} Uhr (Feierabend-Angebot)`;
  return [
    'HEIMFAHRT nach Deutsch-Wagram',
    '',
    `Wann: ${when}`,
    `Einstieg: ${r.pickup.trim()}, ${postcode(r.pickupDistrict)} Wien`,
    `Ziel: ${r.destination.trim() ? `${r.destination.trim()}, 2232 ` : ''}Deutsch-Wagram`,
    `Personen: ${r.people}`,
    `Preis: ${homePrice(r.pickupDistrict)} € fürs ganze Auto`,
    '',
    `Name: ${r.name.trim()}`,
    ...(r.english ? ['Bitte auf Englisch antworten'] : []),
  ].join('\n');
}

export function announcement(ride: Ride, link: string, now = new Date()): string {
  const day = isToday(ride.departsAt, now) ? 'heute' : 'morgen';
  const { near, far } = site.eveningOffer;
  return [
    `Ich fahr heim nach Deutsch-Wagram, ${day} um ${formatTime(ride.departsAt)}.`,
    '',
    `Start: ${ride.district}. Bezirk, ${districtName(ride.district)}`,
    `Preis fürs ganze Auto: ${far} €, ab dem 20., 21. und 22. Bezirk ${near} €`,
    `Platz für bis zu ${ride.seats} Personen`,
    '',
    `Fahrt anfragen: ${link}`,
  ].join('\n');
}
