import { DISTRICTS } from './districts';

export type Language = 'de' | 'en';

/** Jede Seite hat pro Sprache eine eigene Adresse, damit Google beide findet. */
export const ROUTES = {
  home: { de: '/', en: '/en' },
  airport: { de: '/flughafen', en: '/en/airport' },
  ride: { de: '/heimfahrt', en: '/en/ride-home' },
  faq: { de: '/fragen', en: '/en/faq' },
  deutschWagram: { de: '/flughafentaxi-deutsch-wagram', en: '/en/airport-taxi-deutsch-wagram' },
  strasshof: { de: '/flughafentaxi-strasshof', en: '/en/airport-taxi-strasshof' },
  grossEnzersdorf: { de: '/flughafentaxi-gross-enzersdorf', en: '/en/airport-taxi-gross-enzersdorf' },
  compare: { de: '/zum-flughafen-wien', en: '/en/getting-to-vienna-airport' },
  districts: { de: '/flughafentaxi-wien', en: '/en/vienna-airport-taxi' },
  imprint: { de: '/impressum', en: '/en/legal-notice' },
  privacy: { de: '/datenschutz', en: '/en/privacy' },
} as const;

export type RouteKey = keyof typeof ROUTES;

export const DRIVER_PATH = '/fahrer';

export const languageOf = (pathname: string): Language => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'de');

export const districtSlug = (nr: number) =>
  DISTRICTS[nr - 1].name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z]+/g, '-');

export const districtPath = (nr: number, language: Language) => `${ROUTES.districts[language]}/${districtSlug(nr)}`;

export const districtFromSlug = (slug = '') => DISTRICTS.find((d) => districtSlug(d.nr) === slug)?.nr ?? null;

/** Dieselbe Seite in der anderen Sprache, oder null, wenn es sie nur einmal gibt. */
export function otherLanguagePath(pathname: string): string | null {
  const from = languageOf(pathname);
  const to: Language = from === 'de' ? 'en' : 'de';
  const clean = pathname.replace(/(.)\/$/, '$1');
  const route = Object.values(ROUTES).find((r) => r[from] === clean);
  if (route) return route[to];
  const prefix = `${ROUTES.districts[from]}/`;
  const nr = clean.startsWith(prefix) ? districtFromSlug(clean.slice(prefix.length)) : null;
  return nr ? districtPath(nr, to) : null;
}
