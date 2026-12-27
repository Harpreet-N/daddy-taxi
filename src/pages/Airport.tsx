import { Mail, MessageCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AirportSteps } from '../components/AirportSteps';
import { DistrictLinks } from '../components/DistrictLinks';
import { Choice, DistrictField, TextArea, TextField } from '../components/Fields';
import { PickupHint } from '../components/PickupHint';
import { SendFallback } from '../components/SendFallback';
import { StopsField } from '../components/StopsField';
import { site } from '../config/site';
import { emptyBooking, legsOf, stopsAllowed, totalOf, validateBooking, type Booking, type Errors } from '../lib/booking';
import { TOWNS, districtName, isAirportPlace } from '../lib/districts';
import { focusFirstError } from '../lib/forms';
import { airportHours } from '../lib/prices';
import { outside } from '../lib/faq';
import { useLanguage } from '../lib/language';
import { trackCall, trackRequest } from '../lib/ads';
import { airportMessage, mailUrl, smsUrl, telUrl, whatsappUrl } from '../lib/messages';
import { viennaDay } from '../lib/ride';
import { forget, load, save } from '../lib/storage';

const DRAFT_KEY = 'papataxi-airport';

const count = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 gap-5">
      <h2 className="text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default function Airport() {
  const { t, language, euro, path } = useLanguage();
  const { search } = useLocation();
  const [form, setForm] = useState<Booking>(emptyBooking);
  // Nur die Namen der Felder merken. Der Text entsteht beim Anzeigen, immer in der aktuellen Sprache.
  const [flagged, setFlagged] = useState<string[]>([]);
  const [restored, setRestored] = useState(false);
  const [sent, setSent] = useState<{ text: string; url: string } | null>(null);
  // Erst im Browser setzen, sonst stünde der Tag des Builds im HTML.
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(viennaDay());
    const draft = load<Booking>(DRAFT_KEY, 'tab');
    // Von einer Bezirksseite kommen Bezirk und Richtung schon mit.
    const params = new URLSearchParams(search);
    const district = Number(params.get('bezirk'));
    setForm((old) => ({
      ...old,
      ...draft,
      ...(isAirportPlace(district) && { district, direction: params.get('richtung') === 'from' ? 'from' : 'to' }),
    }));
    if (draft) setRestored(true);
  }, [search]);

  function startOver() {
    forget(DRAFT_KEY, 'tab');
    setForm(emptyBooking);
    setFlagged([]);
    setSent(null);
    setRestored(false);
  }

  /** Ändert Felder und nimmt deren Fehler gleich weg. Zusammengehörige Fehler kommen über `also` mit. */
  function set(change: Partial<Booking>, ...also: string[]) {
    const next = { ...form, ...change };
    setForm(next);
    // Damit nichts verloren geht, wenn jemand kurz auf eine andere Seite schaut.
    save(DRAFT_KEY, next, 'tab');
    const gone = [...Object.keys(change), ...also];
    setFlagged((old) => old.filter((key) => !gone.includes(key)));
    setSent(null);
  }
  const stopErrors = (id: string) => flagged.filter((key) => key.startsWith(id));

  const current = flagged.length ? validateBooking(form, t) : {};
  const errors: Errors = Object.fromEntries(flagged.map((key) => [key, current[key]]));

  const to = form.direction === 'to';
  const legs = legsOf(form);
  const complete = legs.every((leg) => leg.price > 0);
  const total = totalOf(form);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateBooking(form, t);
    setFlagged(Object.keys(found));
    if (Object.keys(found).length) return focusFirstError(event.currentTarget);
    const via = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
    const text = airportMessage(form, language === 'en');
    const url = via === 'sms' ? smsUrl(text) : via === 'mail' ? mailUrl('Flughafenfahrt', text) : whatsappUrl(text);
    if (via === 'sms' || via === 'mail') window.location.href = url;
    else window.open(url, '_blank', 'noopener');
    trackRequest(total);
    setSent({ text, url });
  }

  const legName = (direction: 'to' | 'from', district: number) => {
    const place = district ? districtName(district) : t('Wien', 'Vienna');
    const airport = t('Flughafen', 'Airport');
    return direction === 'to' ? `${place} → ${airport}` : `${airport} → ${place}`;
  };

  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-10 pt-8 sm:pb-14 sm:pt-12">
          <h1>{t('Zum Flughafen und zurück', 'To the airport and back')}</h1>
          <p className="mt-4 max-w-[38rem] text-xl leading-normal">
            {t(
              `Von ${airportHours.de}, ab Wien, ${outside('oder')}. Zum Fixpreis und immer mit demselben Fahrer.`,
              `From ${airportHours.en}, from Vienna, ${outside('or')}. At a fixed price and always with the same driver.`,
            )}
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={submit}
        onFocus={(e) => {
          // Die Preisleiste am Handy darf das Feld mit Fokus nicht verdecken.
          const field = (e.target.closest('.choice') ?? e.target).getBoundingClientRect();
          const bar = document.getElementById('preisleiste')?.getBoundingClientRect();
          if (bar?.height && field.bottom > bar.top - 8 && field.top < window.innerHeight)
            window.scrollBy({ top: field.bottom - bar.top + 16 });
        }}
        className="wrap grid items-start gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_22rem] lg:gap-14"
      >
        <div className="grid min-w-0 gap-12">
          {restored && (
            <p role="status" className="flex flex-wrap items-center justify-between gap-x-6 rounded-lg bg-spargel px-5 py-3">
              {t('Deine Angaben von vorhin sind noch da.', 'Your earlier entries are still here.')}
              <button type="button" onClick={startOver} className="min-h-[44px] font-semibold underline underline-offset-4">
                {t('Alles löschen', 'Clear everything')}
              </button>
            </p>
          )}
          <Section title={t('Deine Fahrt', 'Your ride')}>
            <Choice
              label={t('Richtung', 'Direction')}
              columns="grid-cols-2"
              value={form.direction}
              onChange={(direction) => set({ direction }, 'flight', 'backFlight')}
              options={[
                { value: 'to', label: t('Zum Flughafen', 'To the airport') },
                { value: 'from', label: t('Vom Flughafen', 'From the airport') },
              ]}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <DistrictField
                withDeutschWagram
                label={to ? t('Abholung in', 'Pickup in') : t('Ziel in', 'Destination in')}
                placeholder={t('Bezirk oder Ort wählen', 'Choose a district or town')}
                value={form.district || ''}
                onChange={(e) => set({ district: Number(e.target.value) })}
                error={errors.district}
              />
              <TextField
                label={t('Straße und Hausnummer', 'Street and number')}
                autoComplete="street-address"
                value={form.street}
                onChange={(e) => set({ street: e.target.value })}
                error={errors.street}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label={to ? t('Tag', 'Day') : t('Tag der Landung', 'Day of landing')}
                type="date"
                min={today || undefined}
                value={form.date}
                onChange={(e) => set({ date: e.target.value }, 'time', 'backDate')}
                error={errors.date}
              />
              <TextField
                label={to ? t('Abholzeit', 'Pickup time') : t('Landezeit', 'Landing time')}
                type="time"
                value={form.time}
                onChange={(e) => set({ time: e.target.value }, 'backDate')}
                hint={t(`Von ${airportHours.de}`, `From ${airportHours.en}`)}
                error={errors.time}
              />
            </div>
            {to && (
              <PickupHint
                label={t('Abflugzeit (wenn du sie weißt)', 'Take-off time (if you know it)')}
                takeoff={form.takeoff}
                district={form.district}
                stops={legs[0].stops.length}
                current={form.time}
                onTakeoff={(takeoff) => set({ takeoff })}
                onAccept={(time) => set({ time }, 'backDate')}
              />
            )}
            <TextField
              label={to ? t('Flugnummer (wenn du sie weißt)', 'Flight number (if you know it)') : t('Flugnummer', 'Flight number')}
              placeholder="OS 882"
              value={form.flight}
              onChange={(e) => set({ flight: e.target.value })}
              error={errors.flight}
            />
          </Section>

          <Section title={t('Rückfahrt', 'Return trip')}>
            <Choice
              label={t('Gleich mitbuchen?', 'Book it now as well?')}
              columns="sm:grid-cols-2"
              value={form.back ? 'yes' : 'no'}
              onChange={(value) => set({ back: value === 'yes' })}
              options={[
                { value: 'no', label: t('Nur eine Strecke', 'One way only') },
                {
                  value: 'yes',
                  label: t(
                    `Hin und zurück, ${site.returnDiscountPerRide * 2} € sparen`,
                    `Return trip, save €${site.returnDiscountPerRide * 2}`,
                  ),
                },
              ]}
            />
            {form.back && (
              <div className="grid min-w-0 gap-5 rounded-lg bg-spargel p-5 sm:p-6">
                <p className="font-sign text-xl font-bold">{legName(legs[1].direction, legs[1].district)}</p>
                <Choice
                  label={to ? t('Wohin danach?', 'Where to afterwards?') : t('Abholung wo?', 'Pickup where?')}
                  columns="sm:grid-cols-2"
                  value={form.backSame ? 'same' : 'other'}
                  onChange={(value) => set({ backSame: value === 'same' }, 'backDistrict', 'backStreet')}
                  options={[
                    { value: 'same', label: t('Gleiche Adresse', 'Same address') },
                    { value: 'other', label: t('Andere Adresse', 'Different address') },
                  ]}
                />
                {!form.backSame && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <DistrictField
                      withDeutschWagram
                      label={t('Ort der Rückfahrt', 'Return district or town')}
                      placeholder={t('Bezirk oder Ort wählen', 'Choose a district or town')}
                      value={form.backDistrict || ''}
                      onChange={(e) => set({ backDistrict: Number(e.target.value) })}
                      error={errors.backDistrict}
                    />
                    <TextField
                      label={t('Straße der Rückfahrt', 'Return street and number')}
                      value={form.backStreet}
                      onChange={(e) => set({ backStreet: e.target.value })}
                      error={errors.backStreet}
                    />
                  </div>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    label={t('Tag der Rückfahrt', 'Return day')}
                    type="date"
                    min={form.date || today || undefined}
                    value={form.backDate}
                    onChange={(e) => set({ backDate: e.target.value })}
                    error={errors.backDate}
                  />
                  <TextField
                    label={to ? t('Landezeit der Rückfahrt', 'Return landing time') : t('Abholzeit der Rückfahrt', 'Return pickup time')}
                    type="time"
                    value={form.backTime}
                    onChange={(e) => set({ backTime: e.target.value }, 'backDate')}
                    hint={t(`Von ${airportHours.de}`, `From ${airportHours.en}`)}
                    error={errors.backTime}
                  />
                </div>
                {!to && (
                  <PickupHint
                    label={t('Abflugzeit Rückflug (wenn du sie weißt)', 'Return take-off time (if you know it)')}
                    takeoff={form.backTakeoff}
                    district={legs[1].district}
                    stops={legs[1].stops.length}
                    current={form.backTime}
                    onTakeoff={(backTakeoff) => set({ backTakeoff })}
                    onAccept={(backTime) => set({ backTime }, 'backDate')}
                  />
                )}
                {!(to && form.backFlightLater) && (
                  <TextField
                    label={
                      to
                        ? t('Flugnummer Rückflug', 'Return flight number')
                        : t('Flugnummer Rückflug (wenn du sie weißt)', 'Return flight number (if you know it)')
                    }
                    placeholder="OS 881"
                    value={form.backFlight}
                    onChange={(e) => set({ backFlight: e.target.value })}
                    error={errors.backFlight}
                  />
                )}
                {to && (
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 font-semibold">
                    <input
                      type="checkbox"
                      checked={form.backFlightLater}
                      onChange={(e) => set({ backFlightLater: e.target.checked, ...(e.target.checked && { backFlight: '' }) }, 'backFlight')}
                      className="h-6 w-6 shrink-0 accent-[#1D4B35]"
                    />
                    {t('Flugnummer weiß ich noch nicht, ich schicke sie nach', 'I don’t know the flight number yet, I will send it later')}
                  </label>
                )}
              </div>
            )}
          </Section>

          <Section title={t('Wer und was fährt mit?', 'Who and what is coming?')}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Choice label={t('Personen', 'People')} columns="grid-cols-4" value={form.people} onChange={(people) => set({ people })} options={count(1, site.car.seats)} />
              <Choice label={t('Koffer', 'Suitcases')} columns="grid-cols-5" value={form.cases} onChange={(cases) => set({ cases })} options={count(0, site.car.cases)} />
            </div>
            <p className="text-moss">{t('Einen Kindersitz gibt es im Auto nicht. Du kannst deinen eigenen mitbringen.', 'There is no child seat in the car. You are welcome to bring your own.')}</p>
          </Section>

          {stopsAllowed(form) && (
          <Section title={t('Zwischenstopps', 'Stops on the way')}>
            <StopsField id="stop" stops={form.stops} onChange={(stops) => set({ stops }, ...stopErrors('stop'))} errors={errors} />
            {form.back && form.stops.length > 0 && (
              <>
                <Choice
                  label={t('Und auf der Rückfahrt?', 'And on the way back?')}
                  columns="sm:grid-cols-3"
                  value={form.backStopsMode}
                  onChange={(backStopsMode) =>
                    set(
                      {
                        backStopsMode,
                        ...(backStopsMode === 'different' && !form.backStops.length && { backStops: [{ district: 0, street: '' }] }),
                      },
                      ...stopErrors('backStop'),
                    )
                  }
                  options={[
                    { value: 'same', label: t('Gleiche Stopps', 'Same stops') },
                    { value: 'different', label: t('Andere Stopps', 'Different stops') },
                    { value: 'none', label: t('Kein Stopp', 'No stop') },
                  ]}
                />
                {form.backStopsMode === 'different' && (
                  <StopsField id="backStop" stops={form.backStops} onChange={(backStops) => set({ backStops }, ...stopErrors('backStop'))} errors={errors} />
                )}
              </>
            )}
          </Section>
          )}

          <Section title={t('Deine Kontaktdaten', 'Your contact details')}>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label={t('Vorname', 'First name')} autoComplete="given-name" value={form.firstName} onChange={(e) => set({ firstName: e.target.value })} error={errors.firstName} />
              <TextField label={t('Nachname', 'Last name')} autoComplete="family-name" value={form.lastName} onChange={(e) => set({ lastName: e.target.value })} error={errors.lastName} />
              <TextField label={t('Telefonnummer', 'Phone number')} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} error={errors.phone} />
              <TextField label={t('E-Mail (freiwillig)', 'Email (optional)')} type="email" autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} error={errors.email} />
            </div>
          </Section>

          <Section title={t('Bezahlung', 'Payment')}>
            <Choice
              label={t('Du zahlst nach der Fahrt beim Fahrer', 'You pay the driver after the ride')}
              columns="grid-cols-2"
              value={form.payment}
              onChange={(payment) => set({ payment })}
              options={[
                { value: 'cash', label: t('Bar', 'Cash') },
                { value: 'card', label: t('Karte', 'Card') },
              ]}
              error={errors.payment}
            />
            <TextArea
              label={t('Notiz für den Fahrer (wenn nötig)', 'Note for the driver (if needed)')}
              placeholder={t('Stiege, Kinderwagen, Hund …', 'Staircase, pushchair, dog …')}
              value={form.note}
              onChange={(e) => set({ note: e.target.value })}
            />
          </Section>
        </div>

        <aside
          aria-label={t('Preis und Abschicken', 'Price and sending')}
          className="on-dark rounded-lg bg-field p-6 text-spargel-light lg:sticky lg:top-6"
        >
          <p className="font-semibold">{form.back ? t('Fixpreis für beide Fahrten', 'Fixed price for both rides') : t('Fixpreis fürs ganze Auto', 'Fixed price for the whole car')}</p>
          <p className="mt-2 font-sign text-6xl font-bold leading-none tabular-nums" aria-live="polite">
            {!complete && <span className="mr-2 text-3xl font-semibold">{t('ab', 'from')}</span>}
            {euro(complete ? total : legs.length * (site.airportPrice.inner - (form.back ? site.returnDiscountPerRide : 0)))}
          </p>
          <dl className="mt-5 grid gap-3 border-t border-spargel/40 pt-4 text-spargel">
            {legs.map((leg, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4">
                <dt className="leading-snug">
                  {legName(leg.direction, leg.district)}
                  {leg.stops.length > 0 && (
                    <span className="block text-base">
                      {leg.stops.length === 1 ? t('mit 1 Stopp', 'with 1 stop') : t(`mit ${leg.stops.length} Stopps`, `with ${leg.stops.length} stops`)}
                    </span>
                  )}
                </dt>
                <dd className="shrink-0 font-semibold tabular-nums">{leg.price ? euro(leg.price) : '–'}</dd>
              </div>
            ))}
          </dl>
          {form.back && (
            <p className="mt-3 text-base text-spargel">
              {t(`${site.returnDiscountPerRide * 2} € Rückfahrt-Rabatt schon abgezogen.`, `€${site.returnDiscountPerRide * 2} return discount already included.`)}
            </p>
          )}
          <div className="mt-6 grid gap-3">
            <button type="submit" value="whatsapp" className="btn btn-main w-full">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {t('Per WhatsApp anfragen', 'Request on WhatsApp')}
            </button>
            {site.phone && (
              <button type="submit" value="sms" className="btn w-full border-2 border-spargel hover:bg-spargel hover:text-ink">
                {t('Lieber per SMS', 'Text message instead')}
              </button>
            )}
            {site.legal.email && (
              <button type="submit" value="mail" className="btn w-full border-2 border-spargel hover:bg-spargel hover:text-ink">
                <Mail className="h-5 w-5" aria-hidden="true" />
                {t('Lieber per E-Mail', 'Email instead')}
              </button>
            )}
            {site.phone && (
              <a href={telUrl()} onClick={trackCall} className="inline-flex min-h-[44px] items-center justify-center font-semibold underline underline-offset-4">
                {t('Anrufen:', 'Call:')} {site.phone}
              </a>
            )}
          </div>
          {sent ? (
            <div className="mt-6">
              <SendFallback {...sent} dark />
            </div>
          ) : (
            <PrivacyNote />
          )}
        </aside>
      </form>

      {/* Am Handy liegt die Preisbox ganz unten. Damit der Preis nie verschwindet, bleibt er am Rand stehen. */}
      <div id="preisleiste" className="on-dark sticky bottom-0 z-10 flex items-center justify-between gap-4 bg-ink px-5 py-3 text-spargel-light lg:hidden" aria-hidden="true">
        <span className="leading-tight">{form.back ? t('Hin und zurück', 'Return trip') : t('Fixpreis, ganzes Auto', 'Fixed price, whole car')}</span>
        <strong className="shrink-0 font-sign text-2xl tabular-nums">
          {complete ? euro(total) : t(`ab ${site.airportPrice.inner} €`, `from €${site.airportPrice.inner}`)}
        </strong>
      </div>

      <section className="bg-spargel py-14 sm:py-20">
        <div className="wrap">
          <h2 className="mb-8">{t('So läuft es ab', 'How it works')}</h2>
          <AirportSteps />
        </div>
      </section>
      <section className="wrap py-14 sm:py-20">
        <h2 className="mb-6">{t('Preis nach Bezirk', 'Price by district')}</h2>
        <DistrictLinks />
        <p className="mt-6 flex flex-wrap gap-x-8">
          <Link to={path('deutschWagram')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t(`Ab Deutsch-Wagram: ${site.airportPrice.deutschWagram} €`, `From Deutsch-Wagram: €${site.airportPrice.deutschWagram}`)}
          </Link>
          {TOWNS.map((town) => (
            <Link key={town.nr} to={`?bezirk=${town.nr}`} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t(`Ab ${town.name}: ${town.price} €`, `From ${town.name}: €${town.price}`)}
            </Link>
          ))}
        </p>
      </section>
    </>
  );
}

function PrivacyNote() {
  const { t, path } = useLanguage();
  return (
    <p className="mt-5 text-base leading-snug text-spargel">
      {t('Deine Angaben gehen nur an den Fahrer.', 'Your details go to the driver only.')}{' '}
      <Link to={path('privacy')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
        {t('Mehr zum Datenschutz', 'More on privacy')}
      </Link>
    </p>
  );
}
