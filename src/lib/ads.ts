import { site } from '../config/site';
import { forget, load, save } from './storage';

/**
 * Messung für Google Ads. Ausgeschaltet, solange `ads.id` in site.json leer ist: Dann gibt es weder Banner noch Cookies.
 * Ist sie gesetzt, lädt Google erst, nachdem der Gast zugestimmt hat (§ 165 Abs. 3 TKG 2021).
 */
const KEY = 'papataxi-consent';
const EVENT = 'papataxi-consent-open';
let started = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const adsEnabled = () => Boolean(site.ads.id);

export const consent = () => load<{ ads: boolean }>(KEY)?.ads;

export function startAds() {
  if (started || !adsEnabled() || consent() !== true) return;
  started = true;
  const queue: unknown[] = (window.dataLayer = window.dataLayer ?? []);
  // Google wertet nur echte arguments-Objekte aus, keine Arrays.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    queue.push(arguments);
  };
  window.gtag('consent', 'default', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', site.ads.id);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${site.ads.id}`;
  document.head.append(script);
}

export function decide(ads: boolean) {
  save(KEY, { ads });
  if (ads) return startAds();
  // Schon gesetzte Werbe-Cookies löschen. Das Script selbst ist erst nach dem Neuladen weg.
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0]).filter((c) => c.startsWith('_gcl')))
    for (const domain of ['', `; domain=.${location.hostname.replace(/^www\./, '')}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  if (started) location.reload();
}

/** Über die Fußzeile: Auswahl vergessen und neu fragen. */
export function reopenConsent() {
  forget(KEY);
  window.dispatchEvent(new Event(EVENT));
}
export function onReopen(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

function send(label: string, value?: number) {
  if (!started || !label || consent() !== true) return;
  window.gtag?.('event', 'conversion', { send_to: `${site.ads.id}/${label}`, ...(value && { value, currency: 'EUR' }) });
}

/** Anfrage abgeschickt, mit dem Preis der Fahrt. Anrufe zählen getrennt, sonst weiß man nicht, was wirkt. */
export const trackRequest = (value: number) => send(site.ads.requestLabel, value);
export const trackCall = () => send(site.ads.callLabel);
