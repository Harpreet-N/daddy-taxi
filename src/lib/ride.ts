import { isDistrict } from './districts';

/**
 * Eine Heimfahrt steckt komplett im Link (?von=12&t=...&p=3).
 * Dadurch braucht die Seite keine Datenbank und kein Login: Papa teilt den Link,
 * jede Anfrage landet trotzdem nur auf seiner Nummer.
 */
export interface Ride {
  district: number;
  departsAt: Date;
  seats: number;
}

export type RideStatus = 'upcoming' | 'departing' | 'over';

const MINUTE = 60_000;
/** Ab der Abfahrtszeit kann man noch kurz anfragen, falls er gerade erst losfährt. */
const GRACE = 20 * MINUTE;
const MAX_AHEAD = 48 * 60 * MINUTE;

export function rideToQuery(ride: Ride): string {
  return new URLSearchParams({
    von: String(ride.district),
    t: String(Math.round(ride.departsAt.getTime() / MINUTE)),
    p: String(ride.seats),
  }).toString();
}

export function rideFromQuery(query: string, now = new Date()): Ride | null {
  const params = new URLSearchParams(query);
  const district = Number(params.get('von'));
  const minutes = Number(params.get('t'));
  const seats = Number(params.get('p'));
  if (!isDistrict(district)) return null;
  if (!Number.isInteger(seats) || seats < 1 || seats > 4) return null;
  if (!Number.isInteger(minutes) || minutes <= 0) return null;
  if (minutes * MINUTE > now.getTime() + MAX_AHEAD) return null;
  return { district, departsAt: new Date(minutes * MINUTE), seats };
}

export function rideStatus(ride: Ride, now = new Date()): RideStatus {
  const diff = ride.departsAt.getTime() - now.getTime();
  if (diff > 0) return 'upcoming';
  return -diff <= GRACE ? 'departing' : 'over';
}

export const formatTime = (date: Date) =>
  date.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vienna' });

const dayKey = (date: Date) => date.toLocaleDateString('de-AT', { timeZone: 'Europe/Vienna' });

export const isToday = (date: Date, now = new Date()) => dayKey(date) === dayKey(now);

/** Nächster Zeitpunkt mit dieser Uhrzeit: 00:30 um 23 Uhr eingegeben meint morgen. */
export function nextTime(hhmm: string, now = new Date()): Date | null {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const date = viennaDate(viennaDay(now), hhmm);
  if (date.getTime() < now.getTime() - 5 * MINUTE)
    return viennaDate(viennaDay(new Date(now.getTime() + 24 * 60 * MINUTE)), hhmm);
  return date;
}

/** Datum und Uhrzeit immer als Wiener Zeit lesen, auch wenn das Handy des Gasts woanders steht. */
export function viennaDate(date: string, time: string): Date {
  const asUtc = new Date(`${date}T${time}:00Z`);
  // sv-SE liefert "2026-12-24 18:00:00", also fast schon ISO.
  const shown = new Date(`${asUtc.toLocaleString('sv-SE', { timeZone: 'Europe/Vienna' }).replace(' ', 'T')}Z`);
  return new Date(asUtc.getTime() - (shown.getTime() - asUtc.getTime()));
}

export const viennaDay = (date = new Date()) => date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Vienna' });
