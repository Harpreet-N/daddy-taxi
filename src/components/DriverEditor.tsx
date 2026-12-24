import { LocateFixed, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Choice, DistrictField, TextField } from './Fields';
import { useCopy } from '../lib/clipboard';
import { isDistrict, nearestDistrict } from '../lib/districts';
import { announcement, shareUrl } from '../lib/messages';
import { formatTime, nextTime, rideStatus, rideToQuery, type Ride } from '../lib/ride';
import { forget, load, save } from '../lib/storage';

const LAST_RIDE_KEY = 'daddytaxi-last-ride';
const MINUTE = 60_000;

/** Papas Seite. Bewusst nur auf Deutsch, mit großen Flächen und drei Schritten. */
export default function DriverEditor({ publishLive, busy = false }: {
  publishLive?: (ride: Ride) => void;
  busy?: boolean;
}) {
  const [district, setDistrict] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState('');
  const [wait, setWait] = useState<number | null>(20);
  const [clock, setClock] = useState('');
  const [seats, setSeats] = useState(3);
  const [restored, setRestored] = useState(false);
  const { copied, copy } = useCopy();
  // Hält die Vorschau aktuell. Beim Teilen wird trotzdem frisch gerechnet.
  const [now, setNow] = useState<Date | null>(null);

  const live = Boolean(publishLive);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 15_000);

    const last = load<{ district: number; departsAt: number; seats: number }>(LAST_RIDE_KEY);
    if (!live && last && isDistrict(Number(last.district)) && Number(last.departsAt) && [1, 2, 3, 4].includes(Number(last.seats))) {
      const ride: Ride = { district: Number(last.district), departsAt: new Date(Number(last.departsAt)), seats: Number(last.seats) };
      if (rideStatus(ride) === 'upcoming') {
        setDistrict(ride.district);
        setSeats(ride.seats);
        setWait(null);
        setClock(formatTime(ride.departsAt));
        setRestored(true);
      }
    }
    return () => clearInterval(timer);
  }, [live]);

  function startOver() {
    forget(LAST_RIDE_KEY);
    setDistrict(0);
    setWait(20);
    setClock('');
    setSeats(3);
    setRestored(false);
  }

  function locate() {
    if (!navigator.geolocation) return setLocationNote('Dieses Handy gibt keinen Standort her. Bitte Bezirk wählen.');
    setLocating(true);
    setLocationNote('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const found = nearestDistrict(coords.latitude, coords.longitude);
        if (found) {
          setDistrict(found);
          setLocationNote('Bitte kurz prüfen, an Bezirksgrenzen kann er danebenliegen.');
        } else setLocationNote('Du bist gerade nicht in Wien. Bitte Bezirk wählen.');
      },
      () => {
        setLocating(false);
        setLocationNote('Standort nicht gefunden. Bitte Bezirk wählen.');
      },
      { timeout: 10_000, maximumAge: 60_000 },
    );
  }

  const ready = Boolean(district && (wait !== null || nextTime(clock)));

  function build(at: Date): { ride: Ride; text: string } {
    // Auf ganze Minuten, damit Text und Link dieselbe Uhrzeit nennen.
    const departsAt = wait === null ? nextTime(clock, at)! : new Date(Math.ceil((at.getTime() + wait * MINUTE) / MINUTE) * MINUTE);
    const ride: Ride = { district, departsAt, seats };
    return { ride, text: announcement(ride, `${window.location.origin}/heimfahrt?${rideToQuery(ride)}`, at) };
  }

  /** Ab dem ersten Teilen steht die Uhrzeit fest. Nochmal teilen verschiebt die Abfahrt nicht. */
  function publish(): string {
    const { ride, text } = build(new Date());
    save(LAST_RIDE_KEY, { ...ride, departsAt: ride.departsAt.getTime() });
    setWait(null);
    setClock(formatTime(ride.departsAt));
    setRestored(true);
    return text;
  }

  const preview = ready && now ? build(now).text : '';

  return (
    <div className="wrap max-w-[44rem] py-8 sm:py-12">
      <h1>Heimfahrt ansagen</h1>
      {!live && <p className="mt-3 font-semibold">Nur WhatsApp · Die Live-Anzeige ist noch nicht eingerichtet.</p>}
      <p className="mt-4 text-lg">Bitte im Stehen ausfüllen, nicht beim Fahren.</p>

      {restored && (
        <div role="status" className="mt-6 rounded-lg bg-spargel p-5">
          <p>
            <strong>Deine Heimfahrt ist gespeichert.</strong> Hat sich etwas geändert, zum Beispiel die freien Plätze? Unten anpassen und nochmal teilen.
          </p>
          <button type="button" onClick={startOver} className="mt-2 min-h-[44px] font-semibold underline underline-offset-4">
            Neue Fahrt eintragen
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8">
        <div className="grid gap-3">
          <DistrictField
            label="Wo fährst du weg?"
            placeholder="Bezirk wählen"
            value={district || ''}
            onChange={(e) => setDistrict(Number(e.target.value))}
            hint={locationNote}
          />
          <button type="button" onClick={locate} disabled={locating} className="btn btn-line w-full">
            <LocateFixed className="h-5 w-5" aria-hidden="true" />
            {locating ? 'Wird gesucht …' : 'Meinen Standort nehmen'}
          </button>
        </div>

        <div className="grid gap-3">
          <Choice
            label="Wann fährst du los?"
            columns="grid-cols-2 sm:grid-cols-4"
            value={wait}
            onChange={(value) => {
              setWait(value);
              setClock('');
            }}
            options={[
              { value: 10, label: 'in 10 Min.' },
              { value: 20, label: 'in 20 Min.' },
              { value: 30, label: 'in 30 Min.' },
              { value: 60, label: 'in 1 Stunde' },
            ]}
          />
          <TextField
            label="Oder genaue Uhrzeit"
            type="time"
            value={clock}
            onChange={(e) => {
              setClock(e.target.value);
              setWait(e.target.value ? null : 20);
            }}
          />
        </div>

        <Choice
          label="Freie Plätze"
          columns="grid-cols-4"
          value={seats}
          onChange={setSeats}
          options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
        />

        <div className="grid gap-3">
          {publishLive ? (
            <>
              {ready && now && <p>Abfahrt um <strong>{formatTime(build(now).ride.departsAt)} Uhr</strong> · {seats === 1 ? '1 Platz' : `${seats} Plätze`}</p>}
              <button type="button" className="btn btn-main min-h-[4.5rem] w-full text-xl disabled:opacity-50"
                disabled={!ready || busy || locating} onClick={() => publishLive(build(new Date()).ride)}>
                {busy ? 'Wird veröffentlicht …' : 'Ankündigen & WhatsApp öffnen'}
              </button>
              <p>Danach in WhatsApp die Gruppe wählen und auf Senden tippen.</p>
            </>
          ) : <>
            {preview && (
              <div>
                <p className="label">So sieht deine Nachricht aus</p>
                <p className="whitespace-pre-line rounded-lg bg-spargel p-4 leading-snug [overflow-wrap:anywhere]">{preview}</p>
              </div>
            )}
            <button
              type="button"
              disabled={!ready}
              onClick={() => window.open(shareUrl(publish()), '_blank', 'noopener')}
              className="btn btn-main min-h-[4.5rem] w-full text-2xl disabled:cursor-not-allowed disabled:bg-line disabled:text-moss"
            >
              <MessageCircle className="h-7 w-7" aria-hidden="true" />
              In WhatsApp teilen
            </button>
            <button
              type="button"
              disabled={!ready}
              onClick={() => copy(publish())}
              className="btn btn-line w-full disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-moss"
            >
              {copied && copied === preview ? 'Kopiert' : 'Text kopieren'}
            </button>
          </>}
          {!ready && <p className="text-moss">Zuerst den Bezirk wählen.</p>}
        </div>
      </div>

      <Replies />
    </div>
  );
}

export function Replies() {
  const { copied, copy } = useCopy();
  const replies = [
    ['Ja, passt', 'Passt, du bist dabei. Treffpunkt, Ziel und Preis gelten wie in deiner Nachricht. Ich schick dir gleich meinen Live-Standort.'],
    ['Anderer Treffpunkt', 'Dein Treffpunkt liegt leider nicht am Weg. Kannst du zu einer U-Bahn-Station in der Nähe kommen? Schreib mir, zu welcher.'],
    ['Auto ist voll', 'Das Auto ist leider schon voll. Nächstes Mal gern!'],
    ['Fahrt abgesagt', 'Ich hab noch eine Fahrt bekommen, die Heimfahrt von vorhin fällt leider aus. Ich melde mich, wenn es wieder losgeht.'],
  ];

  return (
      <section className="mt-14 border-t-2 border-line pt-8">
        <h2>Schnelle Antworten</h2>
        <p className="mt-2 text-moss">Antippen kopiert den Text, dann im Chat einfügen.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {replies.map(([label, value]) => (
            <button key={label} type="button" className="btn btn-dark" onClick={() => copy(value)}>
              {copied === value ? 'Kopiert' : label}
            </button>
          ))}
        </div>
      </section>
  );
}
