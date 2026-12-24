import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { rideToQuery } from '../lib/ride';
import { PAGES } from '../lib/seo';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );

const sentText = (spy: { mock: { calls: unknown[][] } }) =>
  new URL(String(spy.mock.calls[0][0])).searchParams.get('text');

const spyOnOpen = () => vi.spyOn(window, 'open').mockReturnValue(null);
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const pick = (name: string | RegExp) => fireEvent.click(screen.getByRole('radio', { name }));
function contact() {
  type('Vorname', 'Eva');
  type('Nachname', 'Muster');
  type('Telefonnummer', '0660 1234567');
  type('E-Mail (freiwillig)', 'eva@beispiel.at');
  pick('Bar');
}

let windowOpen: ReturnType<typeof spyOnOpen>;
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  windowOpen = spyOnOpen();
});
afterEach(() => vi.restoreAllMocks());

it('Flughafen: prüft Pflichtfelder und schickt dann nach WhatsApp', () => {
  open('/flughafen');
  const submit = screen.getByRole('button', { name: 'Per WhatsApp anfragen' });
  fireEvent.click(submit);
  expect(windowOpen).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Vorname')).toBeInvalid();
  expect(screen.getByRole('radio', { name: 'Bar' })).toBeInvalid();

  fireEvent.change(screen.getByLabelText('Tag'), { target: { value: '2099-01-05' } });
  fireEvent.change(screen.getByLabelText('Abholzeit'), { target: { value: '06:15' } });
  fireEvent.change(screen.getByLabelText('Abholung in'), { target: { value: '15' } });
  fireEvent.change(screen.getByLabelText('Straße und Hausnummer'), { target: { value: 'Testgasse 1' } });
  contact();
  fireEvent.click(submit);
  expect(sentText(windowOpen)).toContain('Testgasse 1, 1150 Wien');
  expect(sentText(windowOpen)).toContain('Zahlung: bar');
});

it('Heimfahrt: gültiger Link zeigt die Fahrt, höchstens so viele Personen wie Plätze', () => {
  open(`/heimfahrt?${rideToQuery({ district: 15, departsAt: new Date(Date.now() + 3_600_000), seats: 2 })}`);
  expect(screen.getByText('Rudolfsheim-Fünfhaus')).toBeInTheDocument();
  expect(screen.getAllByRole('radio')).toHaveLength(2);
  fireEvent.change(screen.getByLabelText('Treffpunkt'), { target: { value: 'Westbahnhof' } });
  fireEvent.change(screen.getByLabelText('Dein Name'), { target: { value: 'Eva' } });
  fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  expect(sentText(windowOpen)).toContain('Einstieg: Westbahnhof, 1150 Wien');
});

it('Heimfahrt: alter Link sagt, dass die Fahrt vorbei ist', () => {
  open(`/heimfahrt?${rideToQuery({ district: 15, departsAt: new Date(Date.now() - 3_600_000), seats: 2 })}`);
  expect(screen.getByText(/schon vorbei/)).toBeInTheDocument();
});

it('Fahrer: Ansage enthält einen Link, der wieder eine gültige Fahrt ergibt', () => {
  const { unmount } = open('/fahrer');
  const share = screen.getByRole('button', { name: 'In WhatsApp teilen' });
  expect(share).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Wo fährst du weg?'), { target: { value: '12' } });
  fireEvent.click(share);
  const link = /\/heimfahrt\?\S+/.exec(sentText(windowOpen)!)![0];
  unmount();
  open(link);
  expect(screen.getByText('Meidling')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Platz anfragen' })).toBeInTheDocument();
});

it('Englisch hat eigene Adressen, und der Link einer Fahrt bleibt beim Umschalten erhalten', () => {
  const query = rideToQuery({ district: 12, departsAt: new Date(Date.now() + 3_600_000), seats: 2 });
  open(`/heimfahrt?${query}`);
  const toEnglish = screen.getByRole('link', { name: 'EN: English version' });
  expect(toEnglish).toHaveAttribute('href', `/en/ride-home?${query}`);
  fireEvent.click(toEnglish);
  expect(document.documentElement.lang).toBe('en');
  expect(screen.getByRole('heading', { name: 'Ask for a seat' })).toBeInTheDocument();
});

it('Flughafen: Rückfahrt, Stopp und Bezirk aus dem Link landen in Preis und Nachricht', () => {
  open('/flughafen?bezirk=3&richtung=from');
  expect(screen.getByLabelText('Ziel in')).toHaveValue('3');
  type('Straße und Hausnummer', 'Hauptstraße 1');
  type('Tag der Landung', '2099-01-05');
  type('Landezeit', '10:00');
  type('Flugnummer', 'OS 882');
  pick(/Hin und zurück/);
  type('Tag der Rückfahrt', '2099-01-09');
  type('Abholzeit der Rückfahrt', '05:00');
  fireEvent.click(screen.getByRole('button', { name: /Zwischenstopp hinzufügen/ }));
  type('Bezirk', '7');
  fireEvent.change(screen.getAllByLabelText('Straße und Hausnummer')[1], { target: { value: 'Neubaugasse 2' } });
  pick('Kein Stopp');
  contact();
  fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  const text = sentText(windowOpen)!;
  expect(text).toContain('FLUGHAFEN: abholen');
  expect(text).toContain('RÜCKFAHRT: hinbringen');
  expect(text.match(/Neubaugasse/g)).toHaveLength(1);
  expect(text).toContain('Gesamt: 108 €');
});

it('zeigt jede Seite mit genau einer Hauptüberschrift', () => {
  for (const { path } of PAGES) {
    const { unmount } = open(path);
    expect(screen.getAllByRole('heading', { level: 1 }), path).toHaveLength(1);
    expect(screen.queryByText(/nicht gefunden|does not exist/), path).toBeNull();
    unmount();
  }
});

it('Flughafen: unter zwei Stunden Vorlauf geht nichts raus, und behobene Fehler verschwinden', () => {
  open('/flughafen');
  const soon = new Date(Date.now() + 30 * 60_000).toLocaleString('sv-SE', { timeZone: 'Europe/Vienna' });
  fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  contact();
  expect(screen.getByLabelText('Vorname')).toBeValid();
  type('Tag', soon.slice(0, 10));
  type('Abholzeit', soon.slice(11, 16));
  type('Abholung in', '1');
  type('Straße und Hausnummer', 'Graben 1');
  fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  expect(windowOpen).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Abholzeit')).toBeInvalid();
});

it('Heimfahrt: läuft die Fahrt beim Tippen ab, bleibt das Formular', () => {
  vi.useFakeTimers({ now: new Date('2026-12-24T17:00:00Z') });
  try {
    open(`/heimfahrt?${rideToQuery({ district: 12, departsAt: new Date(Date.now() + 60_000), seats: 2 })}`);
    type('Treffpunkt', 'U1 Kagran');
    act(() => vi.advanceTimersByTime(25 * 60_000));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('schon unterwegs');
    expect(screen.getByLabelText('Treffpunkt')).toHaveValue('U1 Kagran');
  } finally {
    vi.useRealTimers();
  }
});

it('Heimfahrt: merkt sich den Treffpunkt nur mit Häkchen und bietet einen Ausweg an', () => {
  const link = `/heimfahrt?${rideToQuery({ district: 12, departsAt: new Date(Date.now() + 3_600_000), seats: 2 })}`;
  const box = () => screen.getByRole('checkbox');
  const send = () => {
    type('Treffpunkt', 'U1 Kagran');
    type('Dein Name', 'Eva');
    fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  };
  const first = open(link);
  send();
  expect(screen.getByRole('link', { name: 'Nochmal öffnen' })).toHaveAttribute('href', expect.stringContaining('Kagran'));
  expect(localStorage.getItem('daddytaxi-rider')).toBeNull();
  fireEvent.click(box());
  send();
  first.unmount();
  open(link);
  expect(screen.getByLabelText('Treffpunkt')).toHaveValue('U1 Kagran');
  fireEvent.click(box());
  expect(localStorage.getItem('daddytaxi-rider')).toBeNull();
});

it('Fahrer: nochmal teilen behält die Abfahrtszeit, auch nach dem Neuladen', () => {
  vi.useFakeTimers({ now: new Date('2026-12-24T17:00:40Z') });
  try {
    const linkOf = (call: number) => /\/heimfahrt\?\S+/.exec(new URL(String(windowOpen.mock.calls[call][0])).searchParams.get('text')!)![0];
    const first = open('/fahrer');
    type('Wo fährst du weg?', '12');
    fireEvent.click(screen.getByRole('button', { name: 'In WhatsApp teilen' }));
    expect(sentText(windowOpen)).toContain('18:21');
    first.unmount();
    vi.advanceTimersByTime(5 * 60_000);
    open('/fahrer');
    fireEvent.click(screen.getByRole('radio', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'In WhatsApp teilen' }));
    expect(linkOf(1)).toBe(linkOf(0).replace('p=3', 'p=1'));
  } finally {
    vi.useRealTimers();
  }
});

it('Flughafen: Eingaben überstehen einen Seitenwechsel, Fehler erscheinen in der neuen Sprache', () => {
  open('/flughafen');
  type('Vorname', 'Eva');
  fireEvent.click(screen.getByRole('button', { name: 'Per WhatsApp anfragen' }));
  expect(screen.getByText('Welcher Tag?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'EN: English version' }));
  expect(screen.getByText('Which day?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'More on privacy' }));
  fireEvent.click(screen.getByRole('link', { name: 'Airport' }));
  expect(screen.getByLabelText('First name')).toHaveValue('Eva');
  fireEvent.click(screen.getByRole('button', { name: 'Clear everything' }));
  expect(screen.getByLabelText('First name')).toHaveValue('');
  expect(sessionStorage.length).toBe(0);
});

it('Flughafen: Vorschlag aus der Abflugzeit wird übernommen, Deutsch-Wagram hat keine Stopps', () => {
  open('/flughafen?bezirk=2232');
  expect(screen.queryByRole('button', { name: /Zwischenstopp/ })).toBeNull();
  type('Abflugzeit (wenn du sie weißt)', '09:00');
  fireEvent.click(screen.getByRole('button', { name: '06:15 übernehmen' }));
  expect(screen.getByLabelText('Abholzeit')).toHaveValue('06:15');
});

it.each(['/', '/en'])('Startseite %s zeigt die Heimfahrt vor dem Flughafen', (path) => {
  const { container } = open(path);
  const signs = container.querySelectorAll('main .sign');
  expect(signs[0]).toHaveAttribute('href', path === '/' ? '/heimfahrt' : '/en/ride-home');
  expect(signs[1]).toHaveAttribute('href', path === '/' ? '/flughafen' : '/en/airport');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Deutsch-Wagram');
});

it('Heimfahrt ohne Link: schickt Bezirk und Zeitfenster erst nach Eingabe', () => {
  open('/heimfahrt');
  fireEvent.click(screen.getByText(/Du weißt schon/));
  const submit = screen.getByRole('button', { name: /Zeitfenster per WhatsApp/ });
  fireEvent.click(submit);
  expect(windowOpen).not.toHaveBeenCalled();
  type('Einstieg im Bezirk', '22');
  expect(screen.getByText('10 € pro Person.')).toBeInTheDocument();
  type('Einstieg im Bezirk', '14');
  expect(screen.getByText('15 € pro Person.')).toBeInTheDocument();
  type('Wann könntest du heute einsteigen?', '17 bis 19 Uhr');
  fireEvent.click(submit);
  expect(sentText(windowOpen)).toContain('14. Bezirk nach Deutsch-Wagram');
  expect(sentText(windowOpen)).toContain('17 bis 19 Uhr');
  expect(screen.getByText('Jetzt noch abschicken')).toBeInTheDocument();
});

it('Flughafentaxi Deutsch-Wagram nennt den Preis pro Strecke in beiden Sprachen', () => {
  expect(PAGES.find(p => p.path === '/flughafentaxi-deutsch-wagram')?.description).toContain('62 € pro Strecke');
  expect(PAGES.find(p => p.path === '/en/airport-taxi-deutsch-wagram')?.description).toContain('€62 one way');
});
