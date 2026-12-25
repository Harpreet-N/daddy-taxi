import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { parseDeparture } from '../lib/live';

vi.hoisted(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://test.invalid');
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
});

const row = { id: 'first', district: 15, departure: new Date(Date.now() + 1200000).toISOString(), seats: 2 };
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
const response = (seats: number) => ({ ok: true, json: async () => [{ ...row, seats }] });
afterEach(() => vi.unstubAllGlobals());

it('shows only a current departure and keeps zero seats distinct from a missing ride', () => {
  expect(parseDeparture({ ...row, seats: 0 })?.seats).toBe(0);
  expect(parseDeparture({ ...row, departure: new Date(Date.now() - 21 * 60000).toISOString() })).toBeNull();
  expect(() => parseDeparture({ ...row, seats: 5 })).toThrow();
});

it('links to the announced ride and stops requests when the car fills up', async () => {
  const request = vi.fn().mockResolvedValue(response(2));
  vi.stubGlobal('fetch', request);
  open('/');
  const link = await screen.findByRole('link', { name: 'Fahrt anfragen' });
  expect(link).toHaveAttribute('href', '/heimfahrt?fahrt=first');
  fireEvent.click(link);
  await screen.findByRole('heading', { name: 'Fahrt anfragen' });
  fireEvent.click(screen.getByRole('radio', { name: '2' }));
  const refresh = async (seats: number) => {
    request.mockResolvedValue(response(seats));
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  };
  await refresh(1);
  expect(screen.getByRole('button', { name: 'Per WhatsApp anfragen' })).toBeDisabled();
  await refresh(0);
  expect(screen.getByText('Diese Fahrt ist schon vergeben.')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Fahrt anfragen' })).not.toBeInTheDocument();
});

it('never silently switches an old WhatsApp link to a replacement departure', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(3)));
  open('/en/ride-home?fahrt=old');
  expect(await screen.findByText('This ride is no longer available.')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Request this ride' })).not.toBeInTheDocument();
});
