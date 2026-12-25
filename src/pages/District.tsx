import { Plane, PlaneLanding } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { DistrictLinks } from '../components/DistrictLinks';
import { FaqList } from '../components/FaqList';
import { RouteLine } from '../components/RouteLine';
import { site } from '../config/site';
import { DISTRICT_INFO, airportKilometres, districtPlaces } from '../lib/districtInfo';
import { DISTRICT_GUIDE } from '../lib/districtGuide';
import { districtName } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { airportHours, airportMinutes, airportPrice, homePrice, offerHours } from '../lib/prices';
import { districtFromSlug } from '../lib/routes';
import { districtFaq } from '../lib/seo';
import NotFound from './NotFound';

export default function District() {
  const { t, language, path, euro } = useLanguage();
  const nr = districtFromSlug(useParams().slug);
  if (!nr) return <NotFound />;

  const name = districtName(nr);
  const price = airportPrice(nr);
  const [from, to] = airportMinutes(nr);
  const guide = DISTRICT_GUIDE[nr]?.[language];
  const facts = [
    [t('Fixpreis', 'Fixed price'), euro(price), t('fürs ganze Auto, pro Strecke', 'for the whole car, each way')],
    [t('Fahrzeit', 'Travel time'), t(`${from} bis ${to} Min.`, `${from} to ${to} min`), t(`rund ${airportKilometres(nr)} km, je nach Verkehr`, `about ${airportKilometres(nr)} km, depending on traffic`)],
    [t('Platz für', 'Room for'), t(`${site.car.seats} Personen`, `${site.car.seats} people`), t(`und ${site.car.cases} Koffer`, `and ${site.car.cases} suitcases`)],
  ];
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-12 pt-6 sm:pb-16 sm:pt-8">
          <nav aria-label={t('Du bist hier', 'You are here')}>
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link to={path('districts')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
                  {t('Alle Bezirke', 'All districts')}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{name}</li>
            </ol>
          </nav>
          <h1 className="mt-3">
            {t(`Flughafentaxi ${name}`, `Airport taxi ${name}`)}
          </h1>
          <p className="mt-4 max-w-[40rem] text-xl leading-normal">
            {t(
              `Vom ${nr}. Bezirk zum Flughafen Wien und zurück, von ${airportHours.de} und immer mit demselben Fahrer.`,
              `From Vienna’s district ${nr} to the airport and back, from ${airportHours.en} and always with the same driver.`,
            )}
          </p>
          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            {facts.map(([label, value, detail]) => (
              <div key={label} className="border-t-2 border-ink pt-3">
                <dt className="font-semibold">{label}</dt>
                <dd>
                  <span className="block font-sign text-4xl font-bold leading-tight tabular-nums">{value}</span>
                  {detail}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={`${path('airport')}?bezirk=${nr}`} className="btn btn-main">
              <Plane className="h-5 w-5" aria-hidden="true" />
              {t('Zum Flughafen', 'To the airport')}
            </Link>
            <Link to={`${path('airport')}?bezirk=${nr}&richtung=from`} className="btn btn-dark">
              <PlaneLanding className="h-5 w-5" aria-hidden="true" />
              {t('Vom Flughafen abholen', 'Pickup from the airport')}
            </Link>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-14 py-12 sm:py-16">
        {guide ? (
          <>
            <section>
              <h2>{t(`Wo er dich in ${name} abholt`, `Where he picks you up in ${name}`)}</h2>
              <dl className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
                {guide.areas.map(([area, tip]) => (
                  <div key={area} className="border-t-[5px] border-field pt-4">
                    <dt className="font-sign text-2xl font-bold leading-snug">{area}</dt>
                    <dd className="mt-2">{tip}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="grid gap-x-14 gap-y-4 rounded-lg bg-spargel p-6 sm:p-9 lg:grid-cols-[18rem_1fr]">
              <h2 className="text-3xl">{t('Zug oder Taxi?', 'Train or taxi?')}</h2>
              <p className="text-lg">{guide.transit}</p>
            </section>
          </>
        ) : (
        <section className="grid gap-4 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2>{t('Abholung vor der Tür', 'Pickup at your door')}</h2>
            <p className="mt-4 text-lg">
              {t(
                `Er kommt zu jeder Adresse in ${name}. Bei einem Hotel reicht der Name. Gute Treffpunkte sind zum Beispiel:`,
                `He comes to any address in ${name}. For a hotel, the name is enough. Good meeting points include:`,
              )}
            </p>
          </div>
          <ul className="border-t-2 border-ink">
            {districtPlaces(nr, language).map((place) => (
              <li key={place} className="border-b-2 border-line py-3 font-sign text-xl font-semibold">
                {place}
              </li>
            ))}
          </ul>
        </section>
        )}

        <section className="on-dark rounded-lg bg-field p-6 text-spargel-light sm:p-9">
          <h2>{t(`Von ${name} heim nach Deutsch-Wagram`, `From ${name} home to Deutsch-Wagram`)}</h2>
          <p className="mb-8 mt-3 max-w-[40rem] text-lg text-spargel">
            {t(
              `Feierabend-Angebot von ${offerHours.de}: ${homePrice(nr)} € ab ${name}, fürs ganze Auto.`,
              `After-work offer from ${offerHours.en}: €${homePrice(nr)} from ${name}, for the whole car.`,
            )}
          </p>
          <RouteLine district={nr} dark />
          <Link to={path('ride')} className="btn mt-8 border-2 border-spargel hover:bg-spargel hover:text-ink">
            {t('Feierabend-Fahrt anfragen', 'Request an after-work ride')}
          </Link>
        </section>

        <section className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <h2 className="text-3xl">{t(`Fragen zu ${name}`, `Questions about ${name}`)}</h2>
          <FaqList items={districtFaq(nr, language)} />
        </section>

        <section>
          <h2 className="mb-4 text-3xl">{t('Gleich daneben', 'Next door')}</h2>
          <DistrictLinks numbers={DISTRICT_INFO[nr].neighbours} />
        </section>
      </div>
    </>
  );
}
