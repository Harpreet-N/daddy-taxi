import { useEffect, useState } from 'react';
import { rideStatus, type Ride } from './ride';
import { isDistrict } from './districts';

export const project = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
export const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(project && key);
export type Departure = Ride & { id: string };
export type Row = { id: string; district: number; departure: string; seats: number };

export function parseDeparture(row?: Row): Departure | null {
  if (!row) return null;
  const { district, seats, id } = row;
  const departsAt = new Date(row.departure);
  if (!id || !isDistrict(district) || !Number.isInteger(seats) || seats < 0 || seats > 4 ||
      !Number.isFinite(departsAt.getTime())) throw new Error('Invalid departure');
  const ride = { district, seats, id, departsAt };
  return rideStatus(ride) === 'over' ? null : ride;
}

// Anonymous reads never need the driver's sign-in session or the Auth SDK.
export function useDeparture() {
  const [state, set] = useState<{ ride: Departure | null; pending: boolean; failed: boolean }>({
    ride: null, pending: configured, failed: false,
  });
  useEffect(() => {
    if (!configured) return;
    let active: AbortController | undefined;
    async function refresh() {
      if (document.hidden || active) return;
      const request = new AbortController();
      active = request;
      const timeout = setTimeout(() => request.abort(), 10000);
      try {
        const response = await fetch(project + '/rest/v1/taxi_departure?select=id,district,departure,seats', {
          headers: { apikey: key }, cache: 'no-store', signal: request.signal,
        });
        if (!response.ok) throw new Error();
        const rows: Row[] = await response.json();
        if (active) set({ ride: parseDeparture(rows[0]), pending: false, failed: false });
      } catch {
        if (active) set({ ride: null, pending: false, failed: true });
      } finally {
        clearTimeout(timeout);
        active = undefined;
      }
    }
    void refresh();
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      active?.abort();
      active = undefined;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, []);
  return state;
}
