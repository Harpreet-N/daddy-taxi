import { MessageCircle } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Choice, DistrictField, TextField } from '../components/Fields';
import { DepartureBoard } from '../components/DepartureBoard';
import { FollowChannel } from '../components/FollowChannel';
import { RouteLine } from '../components/RouteLine';
import { SendFallback } from '../components/SendFallback';
import { site } from '../config/site';
import { districtName, isDistrict } from '../lib/districts';
import { focusFirstError } from '../lib/forms';
import { TrainClosure } from '../components/TrainClosure';
import { useLanguage } from '../lib/language';
import { configured, useDeparture } from '../lib/live';
import { trackRequest } from '../lib/ads';
import { rideMessage, whatsappUrl } from '../lib/messages';
import { homePrice, offerHours, offerTimes } from '../lib/prices';
import { formatTime, isToday, rideFromQuery, rideStatus, viennaDate, viennaDay, type Ride, type RideStatus } from '../lib/ride';
import { forget, load, save } from '../lib/storage';

const RIDER_KEY = 'papataxi-rider';

interface Rider {
  district: number;
  pickup: string;
  name: string;
}

/** So viel Vorlauf braucht er mindestens, um zum Treffpunkt zu kommen. */
const LEAD = 30 * 60_000;
type FieldName = 'date' | 'time' | 'district' | 'pickup' | 'name';

/** Mit ride: Anfrage zu einer angesagten Fahrt. Ohne: Feierabend-Angebot mit Tag und Uhrzeit zum Aussuchen. */
function RideForm({ ride, late = false }: { ride?: Ride; late?: boolean }) {
  const { t, language, euro } = useLanguage();
  const [pickupDistrict, setPickupDistrict] = useState<number>(ride?.district ?? 0);
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState<string | null>(null);
  const [destination, setDestination] = useState('');
  const headingId = useId();
  const [pickup, setPickup] = useState('');
  const [people, setPeople] = useState(1);
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldName, [de: string, en: string]>>>({});
  const [sent, setSent] = useState<{ text: string; url: string } | null>(null);
  const [remember, setRemember] = useState(false);
  const seats = ride?.seats ?? site.car.seats;
  const tooMany = people > seats;
  const total = pickupDistrict ? homePrice(pickupDistrict) : null;

  // Erst im Browser: das vorgerenderte HTML kennt das heutige Datum nicht. Ist es heute schon zu spät, steht morgen da.
  useEffect(() => {
    const now = Date.now();
    const day = viennaDay();
    const lastToday = viennaDate(day, offerTimes[offerTimes.length - 1]).getTime();
    setToday(day);
    setDate(lastToday >= now + LEAD ? day : viennaDay(new Date(now + 24 * 60 * 60_000)));
  }, []);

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
    if (!ride) {
      if (!date || date < viennaDay()) e.date = ['Welcher Tag?', 'Which day?'];
      if (!time) e.time = ['Wann soll er dich abholen?', 'When should he pick you up?'];
      else if (!e.date && viennaDate(date, time).getTime() < Date.now() + LEAD)
        e.time = ['Das geht sich nicht mehr aus. Nimm eine spätere Zeit oder einen anderen Tag.', 'That is too soon. Pick a later time or another day.'];
    }
    if (!pickupDistrict) e.district = ['Bitte den Bezirk wählen.', 'Please choose the district.'];
    if (!pickup.trim()) e.pickup = ['Wo sollst du einsteigen?', 'Where will you get in?'];
    if (!name.trim()) e.name = ['Nach wem soll er Ausschau halten?', 'Who should he look out for?'];
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(event.currentTarget);
    if (remember) save(RIDER_KEY, { district: pickupDistrict, pickup, name } satisfies Rider);
    const text = rideMessage(ride ?? { date, time: time! }, { pickupDistrict, pickup, destination, people, name, english: language === 'en' });
    const url = whatsappUrl(text);
    window.open(url, '_blank', 'noopener');
    trackRequest(homePrice(pickupDistrict));
    setSent({ text, url });
  }

  return (
    <form noValidate onSubmit={submit} onChange={() => setSent(null)} aria-labelledby={headingId} className="grid gap-6">
      <h2 id={headingId}>{ride ? t('Fahrt anfragen', 'Request this ride') : t('Wann magst du heim?', 'When do you want to go home?')}</h2>
      {!ride && (
        <div className="grid gap-5 sm:grid-cols-[1fr_1.6fr]">
          <TextField
            label={t('Tag', 'Day')}
            type="date"
            min={today}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clear('date');
              clear('time');
            }}
            error={errors.date && t(...errors.date)}
          />
          <Choice
            label={t('Abholung um', 'Pickup at')}
            columns="grid-cols-3 sm:grid-cols-5"
            value={time}
            onChange={(value) => {
              setTime(value);
              clear('time');
            }}
            options={offerTimes.map((value) => ({ value, label: value }))}
            error={errors.time && t(...errors.time)}
          />
        </div>
      )}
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
          placeholder={t('Adresse oder z. B. U1 Kagran', 'Address or e.g. U1 Kagran')}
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
          options={Array.from({ length: seats }, (_, i) => ({ value: i + 1, label: String(i + 1) }))}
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
      <TextField
        label={t('Wohin in Deutsch-Wagram? (freiwillig)', 'Where in Deutsch-Wagram? (optional)')}
        placeholder={t('Adresse oder Bahnhof', 'Address or station')}
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
      />
      {tooMany && <p role="alert">{t('So viele passen nicht hinein. Bitte die Anzahl neu wählen.', 'That is too many for the car. Choose your group size again.')}</p>}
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
            {total === null ? t('Bezirk wählen, dann siehst du den Preis', 'Choose a district to see the price') : t('fürs ganze Auto', 'for the whole car')}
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
            'Es gibt nur ein Auto. Fix ist die Fahrt erst, wenn er dir zusagt.',
            'There is only one car. Your ride is confirmed once he accepts.',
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
                  `Ab ${districtName(ride.district)}. Das Auto ist noch frei.`,
                  `From ${districtName(ride.district)}. The car is still free.`,
                ) : t(
                  `Ab ${districtName(ride.district)}. Beim Losschicken war das Auto frei.`,
                  `From ${districtName(ride.district)}. The car was free when this was sent.`,
                )}
          </p>
          <p className="mt-3 font-semibold">
            {t(
              `${euro(homePrice(ride.district))} fürs ganze Auto ab dem ${ride.district}. Bezirk`,
              `${euro(homePrice(ride.district))} for the whole car from district ${ride.district}`,
            )}
          </p>
        </div>
        <div className="bg-field-deep p-6 sm:p-9">
          <p className="mb-3 text-spargel">{t('Mögliche Strecke, Treffpunkt nach Absprache', 'Possible route, pickup by arrangement')}</p>
          <RouteLine district={ride.district} dark />
        </div>
      </div>
      <div className="mt-12 max-w-[46rem]">
        <RideForm ride={ride} late={status === 'over'} />
      </div>
    </div>
  );
}

function Intro({ missed }: { missed: boolean }) {
  const { t, path, euro } = useLanguage();
  const { near, far } = site.eveningOffer;
  const questions = [
    [
      t('Warum ist das günstiger?', 'Why is it cheaper?'),
      t(
        'Er wohnt in Deutsch-Wagram und fährt nach der Schicht ohnehin heim. Mit dir im Auto fährt er nicht leer.',
        'He lives in Deutsch-Wagram and drives home after his shift anyway. With you on board, he is not driving empty.',
      ),
    ],
    [
      t('Zahlt jeder extra?', 'Does everyone pay separately?'),
      t(
        'Nein, der Preis gilt fürs ganze Auto. Zu viert teilt ihr ihn euch.',
        'No, the price covers the whole car. If there are four of you, you share it.',
      ),
    ],
    [
      t('Wo steige ich aus?', 'Where do I get out?'),
      t('In Deutsch-Wagram, vor deiner Tür oder am Bahnhof.', 'In Deutsch-Wagram, at your door or at the station.'),
    ],
  ];
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap grid gap-x-14 gap-y-8 pb-10 pt-8 sm:pb-16 sm:pt-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            {missed && (
              <p role="status" className="mb-8 rounded-md bg-ink px-5 py-4 text-lg text-spargel-light">
                {t('Diese Fahrt ist schon vorbei. Frag gleich die nächste an.', 'This ride has already left. Request the next one.')}
              </p>
            )}
            <h1 className="max-w-[22ch] text-[clamp(2rem,10vw,2.6rem)] sm:text-[clamp(3rem,5.4vw,4.5rem)]">
              {t('Von Wien nach ', 'From Vienna to ')}
              <span className="whitespace-nowrap">Deutsch-Wagram</span>
            </h1>
            <p className="mt-5 max-w-[34rem] text-xl leading-normal">
              {t(
                `Feierabend-Angebot, jeden Tag von ${offerHours.de}: Papa holt dich ab und bringt dich heim.`,
                `After-work offer, every day from ${offerHours.en}: Dad picks you up and takes you home.`,
              )}
            </p>
            <DepartureBoard />
          </div>
          <div>
            <dl className="border-t-2 border-ink">
              {[
                [t('Ab dem 20., 21. und 22. Bezirk', 'From districts 20, 21 and 22'), near],
                [t('Ab allen anderen Bezirken', 'From all other districts'), far],
              ].map(([label, price]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b-2 border-ink/25 py-4">
                  <dt className="text-lg leading-snug">{label}</dt>
                  <dd className="shrink-0 font-sign text-4xl font-bold tabular-nums">{euro(Number(price))}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3">{t('Fürs ganze Auto, bis zu vier Personen.', 'For the whole car, up to four people.')}</p>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-14 py-10 sm:py-16 lg:grid-cols-[1.5fr_1fr]">
        <RideForm />
        <section>
          <h2 className="text-3xl">{t('Gut zu wissen', 'Good to know')}</h2>
          <dl className="mt-6 grid gap-6">
            {questions.map(([q, a]) => (
              <div key={q}>
                <dt className="font-sign text-xl font-bold">{q}</dt>
                <dd className="mt-1">{a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 rounded-lg bg-spargel p-6">
            <h3>{t('Du willst zu einer anderen Zeit heim?', 'Need another time?')}</h3>
            <p className="mb-5 mt-2">
              {t(
                'Manchmal fährt er früher oder später. Auf WhatsApp erfährst du, wann.',
                'Sometimes he leaves earlier or later. WhatsApp is where you find out.',
              )}
            </p>
            <FollowChannel className="btn-dark w-full" />
          </div>
          <Link to={path('faq')} className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t('Alle Fragen und Antworten', 'All questions and answers')}
          </Link>
        </section>
      </div>
      <TrainClosure />
    </>
  );
}

/** Link aus der Fahrer-App: zeigt genau diese Fahrt oder sagt, dass es sie nicht mehr gibt. */
function LiveRide({ id }: { id: string }) {
  const { ride, pending, failed } = useDeparture();
  const { t } = useLanguage();
  if (pending) return <h1 className="wrap py-12">{t('Heimfahrt wird geladen …', 'Loading the ride …')}</h1>;
  if (ride && ride.id === id && ride.seats > 0) return <RideCard ride={ride} status={rideStatus(ride)} live />;
  const message = failed
    ? t('Live-Anzeige nicht erreichbar. Bitte per WhatsApp nachfragen.', 'Live updates unavailable. Please ask on WhatsApp.')
    : ride?.id === id
      ? t('Diese Fahrt ist schon vergeben.', 'This ride is already taken.')
      : t('Diese Fahrt ist nicht mehr verfügbar.', 'This ride is no longer available.');
  return <><p className="bg-ink p-4 text-center text-spargel-light" role="status">{message}</p><Intro missed={false} /></>;
}

export default function HomeRide() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const id = params.get('fahrt');
  if (configured && id && !params.has('von')) return <LiveRide id={id} />;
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
