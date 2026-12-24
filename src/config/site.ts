import raw from './site.json';

/** Alles, was sich ändern kann (Nummer, Preise, Impressum), steht in site.json. */
export const site = raw;

/** Was vor dem Online-Gehen noch in site.json fehlt. Solange etwas fehlt, setzt der Build noindex. */
export const missingSetup: string[] = [
  !site.phone && 'phone',
  !site.siteUrl && 'siteUrl',
  !site.legal.name && 'legal.name',
  !site.legal.address && 'legal.address',
  !site.legal.email && 'legal.email',
].filter((v): v is string => Boolean(v));
