import { MessageCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Choice, DistrictField, TextField } from '../components/Fields';
import { FollowChannel } from '../components/FollowChannel';
import { RideInterest } from '../components/RideInterest';
import { RouteLine } from '../components/RouteLine';
import { SendFallback } from '../components/SendFallback';
import { site } from '../config/site';
import { districtName, isDistrict } from '../lib/districts';
import { focusFirstError } from '../lib/forms';
import { TrainClosure } from '../components/TrainClosure';
import { useLanguage } from '../lib/language';
import { configured, useDeparture } from '../lib/live';
import { seatMessage, whatsappUrl } from '../lib/messages';
import { homePrice } from '../lib/prices';
import { formatTime, isToday, rideFromQuery, rideStatus, type Ride, type RideStatus } from '../lib/ride';
import { forget, load, save } from '../lib/storage';

const RIDER_KEY = 'daddytaxi-rider';

interface Rider {
  district: number;
  pickup: string;
  name: string;
}

function SeatForm({ ride, late }: { ride: Ride; late: boolean }) {
  const { t, language, euro } = useLanguage();
  const [pickupDistrict, setPickupDistrict] = useState<number>(ride.district);
  const [pickup, setPickup] = useState('');
  const [people, setPeople] = useState(1);
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'district' | 'pickup' | 'name', [de: string, en: string]>>>({});
  const [sent, setSent] = useState<{ text: string; url: string } | null>(null);
  const [remember, setRemember] = useState(false);
  const tooMany = people > ride.seats;
  const total = pickupDistrict ? homePrice(pickupDistrict) * people : null;

  useEffect(() => {
    const saved = load<Rider>(RIDER_KEY);
    if (!saved) return;
    if (isDistrict(Number(saved.district))) setPickupDistrict(Number(saved.district));
    if (typeof saved.pickup === 'string') setPickup(saved.pickup);
    if (typeof saved.name === 'string') setName(saved.name);
    setRemember(true);
  }, []);

  const clear = (key: keyof typeof errors) => setErrors((old) => ({ ...old, [key]: undefined }));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tooMany) return;
    const e: typeof errors = {};
    if (!pickupDistrict) e.district = ['Bitte den Bezirk wählen.', 'Please choose the district.'];
    if (!pickup.trim()) e.pickup = ['Wo sollst du einsteigen?', 'Where will you get in?'];
    if (!name.trim()) e.name = ['Nach wem soll er Ausschau halten?', 'Who should he look out for?'];
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(event.currentTarget);
    if (remember) save(RIDER_KEY, { district: pickupDistrict, pickup, name } satisfies Rider);
    const text = seatMessage(ride, { pickupDistrict, pickup, people, name, english: language === 'en' });
    const url = whatsappUrl(text);
    window.open(url, '_blank', 'noopener');
    setSent({ text, url });
  }

  return (
    <form noValidate onSubmit={submit} onChange={() => setSent(null)} className="grid gap-6">
      <h2>{t('Platz anfragen', 'Ask for a seat')}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <DistrictField
          label={t('Einstieg im Bezirk', 'Pickup district')}
          placeholder={t('Bezirk wählen', 'Choose a district')}
          value={pickupDistrict || ''}
          onChange={(e) => {
            setPickupDistrict(Number(e.target.value));
            clear('district');
          }}
          error={errors.district && t(...errors.district)}
        />
        <TextField
          label={t('Treffpunkt', 'Meeting point')}
          placeholder={t('z. B. U1 Kagran, Ausgang Bus', 'e.g. U1 Kagran, bus exit')}
          value={pickup}
          onChange={(e) => {
            setPickup(e.target.value);
            clear('pickup');
          }}
          error={errors.pickup && t(...errors.pickup)}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Choice
          label={t('Wie viele seid ihr?', 'How many of you?')}
          columns="grid-cols-4"
          value={people}
          onChange={setPeople}
          options={Array.from({ length: ride.seats }, (_, i) => ({ value: i + 1, label: String(i + 1) }))}
        />
        <TextField
          label={t('Dein Name', 'Your name')}
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clear('name');
          }}
          error={errors.name && t(...errors.name)}
        />
      </div>
      {tooMany && <p role="alert">{t('Weniger Plätze frei. Bitte die Anzahl neu wählen.', 'Fewer seats are available. Choose your group size again.')}</p>}
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 font-semibold">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => {
            setRemember(e.target.checked);
            if (!e.target.checked) forget(RIDER_KEY);
          }}
          className="h-6 w-6 shrink-0 accent-[#1D4B35]"
        />
        {t('Name und Treffpunkt auf diesem Gerät merken', 'Remember my name and meeting point on this device')}
      </label>
      <div className="flex flex-col gap-4 border-t-2 border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite">
          <span className="block font-sign text-5xl font-bold leading-none tabular-nums">{total === null ? '–' : euro(total)}</span>
          <span className="mt-1 block text-moss">
            {people > 1 ? t('für alle zusammen', 'for all of you') : t('für deinen Platz', 'for your seat')}
          </span>
        </p>
        <button type="submit" disabled={tooMany} className="btn btn-main disabled:opacity-50">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {late ? t('Trotzdem nachfragen', 'Ask him anyway') : t('Per WhatsApp anfragen', 'Ask on WhatsApp')}
        </button>
      </div>
      {sent && !tooMany ? (
        <SendFallback {...sent}>
          {site.whatsappChannelUrl && (
            <div className="mt-8 rounded-lg bg-spargel p-5">
              <p className="mb-4 font-semibold">
                {t('Willst du die nächste Heimfahrt gleich mitbekommen?', 'Want to hear about the next ride home?')}
              </p>
              <FollowChannel className="btn-dark w-full" />
            </div>
          )}
        </SendFallback>
      ) : (
        <p className="text-moss">
          {t(
            'Es können andere mitfahren, dadurch dauert es manchmal ein paar Minuten länger. Fix ist dein Platz erst, wenn er zusagt.',
            'Others may share the car, so it can take a few minutes longer. Your seat is booked once he confirms.',
          )}
        </p>
      )}
    </form>
  );
}

function RideCard({ ride, status, live = false }: { ride: Ride; status: RideStatus; live?: boolean }) {
  const { t, euro } = useLanguage();
  const day = isToday(ride.departsAt) ? t('Heute', 'Today') : t('Morgen', 'Tomorrow');
  return (
    <div className="wrap pb-16 pt-8 sm:pt-12">
      <div className="on-dark overflow-hidden rounded-lg bg-field text-spargel-light">
        <div className="p-6 sm:p-9">
          <h1>
            {status === 'over'
              ? t('Er ist schon unterwegs', 'He is already on his way')
              : status === 'departing'
                ? t('Er fährt gerade los', 'He is just setting off')
                : t(`${day} um ${formatTime(ride.departsAt)} geht’s heim`, `${day} at ${formatTime(ride.departsAt)}, heading home`)}
          </h1>
          <p className="mt-4 text-xl" role="status">
            {status === 'over'
              ? t(
                  `Abfahrt war um ${formatTime(ride.departsAt)}. Wenn du am Weg stehst, geht es sich vielleicht noch aus. Sonst frag ihn beim nächsten Mal.`,
                  `He left at ${formatTime(ride.departsAt)}. If you are along his way it may still work out. Otherwise catch the next one.`,
                )
              : live ? t(
                  `Ab ${districtName(ride.district)} · ${ride.seats === 1 ? '1 Platz' : ride.seats + ' Plätze'} frei`,
                  `From ${districtName(ride.district)} · ${ride.seats === 1 ? '1 seat' : ride.seats + ' seats'} left`,
                ) : t(
                  `Ab ${districtName(ride.district)}, ${ride.seats === 1 ? '1 Platz war' : `${ride.seats} Plätze waren`} beim Losschicken frei.`,
                  `From ${districtName(ride.district)}, ${ride.seats === 1 ? '1 seat' : `${ride.seats} seats`} free when this was sent.`,
                )}
          </p>
          <p className="mt-3 font-semibold">
            {t(
              `${euro(homePrice(ride.district))} pro Person ab dem ${ride.district}. Bezirk`,
              `${euro(homePrice(ride.district))} per seat from district ${ride.district}`,
            )}
          </p>
        </div>
        <div className="bg-field-deep p-6 sm:p-9">
          <p className="mb-3 text-spargel">{t('Mögliche Strecke, Treffpunkt nach Absprache', 'Possible route, pickup by arrangement')}</p>
          <RouteLine district={ride.district} dark />
        </div>
      </div>
      <div className="mt-12 max-w-[46rem]">
        <SeatForm ride={ride} late={status === 'over'} />
      </div>
    </div>
  );
}

function Intro({ missed }: { missed: boolean }) {
  const { t, path, euro } = useLanguage();
  const seat = site.homePricePerSeat;
  const { from, to } = site.usualHomeTime;
  const usual = from && to ? t(`Meistens zwischen ${from} und ${to} Uhr. `, `Usually between ${from} and ${to}. `) : '';
  const questions = [
    [
      t('Wann fährt er?', 'When does he drive?'),
      usual +
        t(
        'Wenn die Schicht aus ist. Das steht vorher nie genau fest, deshalb sagt er es kurz vor der Abfahrt an.',
        'When his shift ends. That is never certain in advance, so he announces it shortly before leaving.',
      ),
    ],
    [
      t('Wo steige ich ein?', 'Where do I get in?'),
      t(
        'An einem Punkt, der auf seinem Weg liegt. Du schlägst einen vor, er sagt ja oder nennt dir eine Ecke in der Nähe.',
        'Somewhere along his way. You suggest a spot, and he says yes or names a corner nearby.',
      ),
    ],
    [
      t('Wo steige ich aus?', 'Where do I get out?'),
      t(
        'In Deutsch-Wagram, am Bahnhof oder vor deiner Tür.',
        'In Deutsch-Wagram, at the station or at your door.',
      ),
    ],
    [
      t('Sitzen da noch andere im Auto?', 'Will others be in the car?'),
      t(
        'Vielleicht. Deshalb ist es billiger als ein Taxi für dich allein.',
        'Maybe. That is why it costs less than a taxi to yourself.',
      ),
    ],
  ];
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-6 pt-8 sm:pb-16 sm:pt-12">
          {missed && (
            <p role="status" className="mb-8 rounded-md bg-ink px-5 py-4 text-lg text-spargel-light">
              {t('Diese Fahrt ist schon vorbei. Beim nächsten Mal klappt’s.', 'This ride has already left. Catch the next one.')}
            </p>
          )}
          <h1 className="max-w-[22ch] text-[clamp(2rem,10vw,2.6rem)] sm:text-[clamp(3rem,6vw,4.75rem)]">
            {t('Mitfahren von Wien nach ', 'Share a ride from Vienna to ')}
            <span className="whitespace-nowrap">Deutsch-Wagram</span>
          </h1>
          <p className="mt-5 max-w-[38rem] text-xl leading-normal">
            {t(
              'Wann fährt Papa heute heim? Kurz vor der Abfahrt teilt er Startbezirk, Uhrzeit und freie Plätze auf WhatsApp. Über den Link fragst du deinen Platz direkt bei ihm an.',
              'When is Dad driving home today? Just before he leaves, he shares the starting district, time and available seats on WhatsApp. Use the link to ask him for a seat privately.',
            )}
          </p>
          <p className="mt-4 font-semibold">
            {t(
              `${euro(seat.near)} pro Person ab dem 21. oder 22. Bezirk, sonst ${euro(seat.far)}.`,
              `${euro(seat.near)} per seat from districts 21 and 22, ${euro(seat.far)} from all other districts.`,
            )}
          </p>
          <FollowChannel className="btn-dark mt-6" />
          <RideInterest />
        </div>
      </div>

      <div className="wrap grid gap-14 py-8 sm:py-20 lg:grid-cols-2">
        <section>
          <h2>{t('Was dein Platz kostet', 'What your seat costs')}</h2>
          <dl className="mt-6 border-t-2 border-ink">
            {[
              [t('Einstieg im 21. oder 22. Bezirk', 'Getting in in district 21 or 22'), seat.near],
              [t('Einstieg in allen anderen Bezirken', 'Getting in in any other district'), seat.far],
            ].map(([label, price]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 border-b-2 border-line py-5">
                <dt className="text-lg leading-snug">{label}</dt>
                <dd className="shrink-0 font-sign text-4xl font-bold tabular-nums">{euro(Number(price))}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-moss">{t('Pro Person, bis Deutsch-Wagram.', 'Per person, to Deutsch-Wagram.')}</p>
        </section>
        <section>
          <h2>{t('Gut zu wissen', 'Good to know')}</h2>
          <dl className="mt-6 grid gap-6">
            {questions.map(([q, a]) => (
              <div key={q}>
                <dt className="font-sign text-xl font-bold">{q}</dt>
                <dd className="mt-1">{a}</dd>
              </div>
            ))}
          </dl>
          <Link to={path('faq')} className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t('Alle Fragen und Antworten', 'All questions and answers')}
          </Link>
        </section>
      </div>
      <TrainClosure />
    </>
  );
}

function LiveRide({ id }: { id: string | null }) {
  const { ride, pending, failed } = useDeparture();
  const { t } = useLanguage();
  if (pending) return <Intro missed={false} />;
  if (failed || (id && (!ride || ride.id !== id)) || ride?.seats === 0) {
    const message = failed
      ? t('Live-Anzeige nicht erreichbar. Bitte per WhatsApp nachfragen.', 'Live updates unavailable. Please ask on WhatsApp.')
      : ride?.seats === 0 && (!id || id === ride.id)
        ? t('Diese Fahrt ist ausgebucht.', 'This ride is full.')
        : t('Diese Fahrt ist nicht mehr verfügbar.', 'This ride is no longer available.');
    return <><p className="bg-ink p-4 text-center text-spargel-light" role="status">{message}</p><Intro missed={false} /></>;
  }
  if (!ride) return <Intro missed={false} />;
  return <RideCard key={ride.id} ride={ride} status={rideStatus(ride)} live />;
}

export default function HomeRide() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  if (configured && !params.has('von')) return <LiveRide id={params.get('fahrt')} />;
  return <SharedRide />;
}

function SharedRide() {
  const { search } = useLocation();
  // Erst im Browser auswerten: das vorgerenderte HTML kennt weder Link noch Uhrzeit.
  const [opened, setOpened] = useState<{ search: string; at: Date } | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const at = new Date();
    setOpened({ search, at });
    setNow(at);
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, [search]);

  if (!opened || !now || opened.search !== search) return <Intro missed={false} />;
  const ride = rideFromQuery(search, opened.at);
  // Es zählt der Moment des Öffnens: wer schon tippt, verliert sein Formular nicht, wenn die Fahrt abläuft.
  if (ride && rideStatus(ride, opened.at) !== 'over')
    return <RideCard key={search} ride={ride} status={rideStatus(ride, now)} />;
  return <Intro missed={Boolean(ride)} />;
}
