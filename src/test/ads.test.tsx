import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { site } from '../config/site';

const googleScript = () => document.querySelector('script[src*="googletagmanager"]');
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);

afterEach(() => {
  Object.assign(site.ads, { id: '', requestLabel: '', callLabel: '' });
  localStorage.clear();
});

it('fragt ohne Google Ads nicht nach Cookies und lädt nichts von Google', () => {
  open('/datenschutz');
  expect(screen.queryByRole('region', { name: 'Cookies' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Cookie-Einstellungen' })).toBeNull();
  expect(screen.getByRole('heading', { name: 'Keine Cookies, keine Statistik' })).toBeInTheDocument();
  expect(googleScript()).toBeNull();
});

it('lädt Google erst nach dem Ja und zählt Anfragen und Anrufe getrennt', () => {
  Object.assign(site.ads, { id: 'AW-1', requestLabel: 'req', callLabel: 'call' });
  const { unmount } = open('/');
  expect(googleScript()).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Nein' }));
  expect(googleScript()).toBeNull();
  expect(screen.queryByRole('region', { name: 'Cookies' })).toBeNull();
  unmount();

  open('/');
  expect(screen.queryByRole('region', { name: 'Cookies' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Cookie-Einstellungen' }));
  fireEvent.click(screen.getByRole('button', { name: 'Ja, gern' }));
  expect(googleScript()).not.toBeNull();
  fireEvent.click(screen.getByRole('link', { name: site.phone }));
  const events = (window.dataLayer ?? []).map((entry) => [...(entry as IArguments)]);
  expect(events.at(-1)).toEqual(['event', 'conversion', { send_to: 'AW-1/call' }]);
});
