import { Plane, PlaneLanding } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FaqList } from '../components/FaqList';
import { site } from '../config/site';
import { useLanguage } from '../lib/language';
import { airportHours, airportMinutes, airportPrice } from '../lib/prices';
import { TOWN_PAGES, townFaq, type TownKey } from '../lib/towns';

/** Eigene Seite für einen Ort außerhalb von Wien. Texte stehen in lib/towns.ts. */
export default function Town({ town }: { town: TownKey }) {
  const { t, language, path, euro } = useLanguage();
  const { nr, name, text } = TOWN_PAGES[town];
  const copy = text[language];
  const [from, to] = airportMinutes(nr);
  const facts = [
    [t('Fixpreis', 'Fixed price'), euro(airportPrice(nr)), t('fürs ganze Auto, pro Strecke', 'for the whole car, each way')],
    [t('Fahrzeit', 'Travel time'), t(`${from} bis ${to} Min.`, `${from} to ${to} min`), t('je nach Verkehr', 'depending on traffic')],
    [t('Platz für', 'Room for'), t(`${site.car.seats} Personen`, `${site.car.seats} people`), t(`und ${site.car.cases} Koffer`, `and ${site.car.cases} suitcases`)],
  ];
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-12 pt-8 sm:pb-16 sm:pt-12">
          <h1>{t(`Flughafentaxi ${name}`, `Airport taxi ${name}`)}</h1>
          <p className="mt-4 max-w-[40rem] text-xl leading-normal">
            {copy.intro} {t(`Er fährt täglich von ${airportHours.de}.`, `He drives every day from ${airportHours.en}.`)}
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
        <section className="grid gap-x-14 gap-y-4 lg:grid-cols-2">
          <h2>{copy.heading}</h2>
          <div className="grid gap-4 text-lg">
            {copy.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <h2 className="text-3xl">{t(`Fragen aus ${name}`, `Questions from ${name}`)}</h2>
          <FaqList items={townFaq(town, language)} />
        </section>
        <p>
          <Link to={path('districts')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t('Alle Preise zum Flughafen', 'All airport prices')}
          </Link>
        </p>
      </div>
    </>
  );
}
