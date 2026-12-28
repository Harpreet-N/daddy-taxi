import { withoutPrivateParts } from '../lib/visits';

const send = (url: string) => withoutPrivateParts({ type: 'pageview', url })?.url;

it('zählt die Fahrerseite nicht und schickt nur Kampagnen-Angaben mit', () => {
  expect(send('https://www.papataxi.at/fahrer')).toBeUndefined();
  expect(send('https://www.papataxi.at/flughafen?bezirk=10&utm_source=instagram#preise')).toBe('https://www.papataxi.at/flughafen?utm_source=instagram');
});
