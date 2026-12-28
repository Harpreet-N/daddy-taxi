import type { BeforeSendEvent } from '@vercel/analytics';
import { DRIVER_PATH } from './routes';

/** Die Fahrerseite wird nicht gezählt, und von der Adresse bleiben nur Kampagnen-Angaben (utm_…). */
export function withoutPrivateParts(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith(DRIVER_PATH)) return null;
  for (const name of [...url.searchParams.keys()]) if (!name.startsWith('utm_')) url.searchParams.delete(name);
  url.hash = '';
  return { ...event, url: url.toString() };
}
