import { createClient } from '@supabase/supabase-js';
import { useEffect, useState, type FormEvent } from 'react';
import { useCopy } from '../lib/clipboard';
import { districtName } from '../lib/districts';
import { key, parseDeparture, project, type Departure } from '../lib/live';
import { announcement, shareUrl } from '../lib/messages';
import { formatTime, isToday, rideStatus, type Ride } from '../lib/ride';
import DriverEditor, { Replies } from './DriverEditor';
import { TextField } from './Fields';

const db = createClient(project, key, { auth: { detectSessionInUrl: false } });
const shareText = (ride: Departure) =>
  announcement(ride, `${window.location.origin}/heimfahrt?fahrt=${ride.id}`);

export default function LiveDriver() {
  const [user, setUser] = useState<string | null>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, session) => setUser(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const result = await db.auth.signInWithPassword({
        email: String(form.get('email')).trim(), password: String(form.get('password')),
      });
      if (result.error) setError('Anmeldung fehlgeschlagen. Bitte Zugangsdaten und Verbindung prüfen.');
    } catch {
      setError('Keine Verbindung. Bitte erneut versuchen.');
    } finally {
      setBusy(false);
    }
  }

  if (user === undefined) return <h1 className="wrap py-8">Fahrerbereich</h1>;
  if (!user) return (
    <form className="wrap grid max-w-lg gap-5 py-10" onSubmit={login}>
      <h1>Fahrer anmelden</h1>
      <TextField name="email" type="email" label="E-Mail" autoComplete="username" required />
      <TextField name="password" type="password" label="Passwort" autoComplete="current-password" required />
      <button disabled={busy} className="btn btn-main">{busy ? 'Anmeldung …' : 'Anmelden'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
  return (
    <>
      <Dashboard key={user} />
      <div className="wrap max-w-[44rem]">
        <button className="min-h-[44px] underline" onClick={() => db.auth.signOut({ scope: 'local' })}>Abmelden</button>
      </div>
    </>
  );
}

function Dashboard() {
  const [ride, setRide] = useState<Departure | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const { copy, copied } = useCopy();

  useEffect(() => {
    let current = true;
    async function read() {
      try {
        const driver = await db.from('taxi_drivers').select('user_id').maybeSingle().throwOnError();
        if (!driver.data) {
          if (current) setError('Dieses Konto ist nicht als Fahrer freigeschaltet.');
          return;
        }
        const { data } = await db.from('taxi_departure').select().maybeSingle().throwOnError();
        if (current) setRide(parseDeparture(data ?? undefined));
      } catch {
        if (current) setError('Fahrt konnte nicht geladen werden. Verbindung prüfen.');
      }
    }
    void read();
    return () => { current = false; };
  }, [retry]);

  useEffect(() => {
    if (!ride) return;
    const expire = () => { if (rideStatus(ride) === 'over') setRide(null); };
    const timer = setInterval(expire, 10000);
    document.addEventListener('visibilitychange', expire);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', expire);
    };
  }, [ride]);

  async function update(change: Ride | number | 'cancel') {
    if (busy) return;
    setBusy(true);
    setError('');
    const table = db.from('taxi_departure');
    try {
      if (typeof change === 'object') {
        const { data } = await table.upsert({
          slot: 1, id: crypto.randomUUID(), district: change.district,
          departure: change.departsAt.toISOString(), seats: change.seats,
        }).select().single().throwOnError();
        const saved = parseDeparture(data);
        if (!saved) throw new Error();
        setRide(saved);
        // Same tab works after an async save even when pop-ups are blocked.
        window.location.assign(shareUrl(shareText(saved)));
      } else if (ride) {
        const query = change === 'cancel' ? table.delete() : table.update({ seats: change });
        const { data } = await query.eq('id', ride.id).eq('seats', ride.seats).select().single().throwOnError();
        setRide(change === 'cancel' ? null : parseDeparture(data));
      }
    } catch {
      setError('Änderung nicht bestätigt. Bitte den aktuellen Stand neu laden.');
    } finally {
      setBusy(false);
    }
  }

  if (error) return (
    <div className="wrap py-10">
      <h1>Fahrerbereich</h1>
      <p className="my-5" role="alert">{error}</p>
      <button className="btn btn-dark" onClick={() => { setError(''); setRide(undefined); setRetry(retry + 1); }}>Neu laden</button>
    </div>
  );
  if (ride === undefined) return <h1 className="wrap py-8">Lade Heimfahrt …</h1>;
  if (!ride) return <DriverEditor publishLive={update} busy={busy} />;
  const text = shareText(ride);
  return (
    <div className="wrap max-w-[44rem] py-8">
      <h1>Heimfahrt ist online</h1>
      <p className="mt-4 text-xl">{isToday(ride.departsAt) ? 'Heute' : 'Morgen'} um {formatTime(ride.departsAt)} Uhr · {districtName(ride.district)}</p>
      <p>Nur im Stehen bedienen.</p>
      <fieldset disabled={busy} className="mt-6 grid gap-4 disabled:opacity-60">
        <div className="flex items-center justify-between gap-2 rounded-lg bg-spargel p-4">
          <button className="btn btn-dark text-2xl" aria-label="Ein Platz weniger" disabled={!ride.seats} onClick={() => update(ride.seats - 1)}>−</button>
          <strong role="status">{ride.seats === 0 ? 'Ausgebucht' : ride.seats === 1 ? '1 Platz frei' : `${ride.seats} Plätze frei`}</strong>
          <button className="btn btn-dark text-2xl" aria-label="Ein Platz mehr" disabled={ride.seats >= 4} onClick={() => update(ride.seats + 1)}>+</button>
        </div>
        {ride.seats > 0 && <>
          <button className="btn btn-main" onClick={() => window.location.assign(shareUrl(text))}>In WhatsApp teilen</button>
          <button className="btn btn-line" onClick={() => copy(text)}>{copied === text ? 'Kopiert' : 'Text kopieren'}</button>
          <button className="btn btn-line" onClick={() => update(0)}>Ausgebucht</button>
        </>}
        <button className="btn underline" onClick={() => {
          if (window.confirm('Fahrt von der Website entfernen? Bitte Fahrgästen auch in WhatsApp absagen.')) void update('cancel');
        }}>Fahrt absagen</button>
      </fieldset>
      <p>Die Website aktualisiert sich automatisch. Änderungen bitte auch in WhatsApp mitteilen.</p>
      <Replies />
    </div>
  );
}
