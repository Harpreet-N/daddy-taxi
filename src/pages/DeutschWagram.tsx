import { Plane, PlaneLanding } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FaqList } from '../components/FaqList';
import { site } from '../config/site';
import { DEUTSCH_WAGRAM } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { airportHours, airportMinutes, airportPrice, offerHours } from '../lib/prices';
import { deutschWagramFaq } from '../lib/seo';

export default function DeutschWagram() {
  const { t, language, path, euro } = useLanguage();
  const price = airportPrice(DEUTSCH_WAGRAM);
  const [from, to] = airportMinutes(DEUTSCH_WAGRAM);
  const facts = [
    [t('Fixpreis', 'Fixed price'), euro(price), t('fürs ganze Auto, pro Strecke', 'for the whole car, each way')],
    [t('Fahrzeit', 'Travel time'), t(`${from} bis ${to} Min.`, `${from} to ${to} min`), t('je nach Verkehr', 'depending on traffic')],
    [t('Platz für', 'Room for'), t(`${site.car.seats} Personen`, `${site.car.seats} people`), t(`und ${site.car.cases} Koffer`, `and ${site.car.cases} suitcases`)],
  ];
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-12 pt-8 sm:pb-16 sm:pt-12">
          <h1>{t('Flughafentaxi Deutsch-Wagram', 'Airport taxi Deutsch-Wagram')}</h1>
          <p className="mt-4 max-w-[40rem] text-xl leading-normal">
            {t(
              `Dein Fahrer wohnt selbst in Deutsch-Wagram. Von ${airportHours.de} holt er dich zu Hause ab und bringt dich nach dem Urlaub wieder heim.`,
              `Your driver lives in Deutsch-Wagram himself. From ${airportHours.en} he picks you up at home and brings you back after your holiday.`,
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
            <Link to={`${path('airport')}?bezirk=${DEUTSCH_WAGRAM}`} className="btn btn-main">
              <Plane className="h-5 w-5" aria-hidden="true" />
              {t('Zum Flughafen', 'To the airport')}
            </Link>
            <Link to={`${path('airport')}?bezirk=${DEUTSCH_WAGRAM}&richtung=from`} className="btn btn-dark">
              <PlaneLanding className="h-5 w-5" aria-hidden="true" />
              {t('Vom Flughafen abholen', 'Pickup from the airport')}
            </Link>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-14 py-12 sm:py-16">
        <section className="grid gap-x-14 gap-y-4 lg:grid-cols-2">
          <h2>{t('Kein Anfahrtsweg, kein Parkplatz', 'No distance to cover, no parking')}</h2>
          <div className="grid gap-4 text-lg">
            <p>
              {t(
                'Er muss nicht erst aus Wien herausfahren. Vom Zentrum, aus Helmahof oder vom Stallingerfeld geht es direkt zum Flughafen, und dein Auto bleibt daheim stehen.',
                'He does not have to come out from Vienna first. From the centre, Helmahof or Stallingerfeld you go straight to the airport, and your own car stays at home.',
              )}
            </p>
            <p>
              {t(
                'Mit dem Zug musst du in Wien umsteigen. Bis Ende Oktober 2027 ist zusätzlich die Stammstrecke zwischen Praterstern und Hauptbahnhof gesperrt.',
                'By train you have to change in Vienna. On top of that, the main line between Praterstern and Hauptbahnhof is closed until the end of October 2027.',
              )}
            </p>
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <h2 className="text-3xl">{t('Fragen aus Deutsch-Wagram', 'Questions from Deutsch-Wagram')}</h2>
          <FaqList items={deutschWagramFaq(language)} />
        </section>
        <section className="on-dark rounded-lg bg-field p-6 text-spargel-light sm:p-9">
          <h2>{t('Du arbeitest in Wien?', 'Do you work in Vienna?')}</h2>
          <p className="mb-6 mt-3 max-w-[40rem] text-lg text-spargel">
            {t(
              `Von ${offerHours.de} gibt es das Feierabend-Angebot: das ganze Auto ab ${site.eveningOffer.near} €.`,
              `From ${offerHours.en} there is the after-work offer: the whole car from €${site.eveningOffer.near}.`,
            )}
          </p>
          <Link to={path('ride')} className="btn border-2 border-spargel hover:bg-spargel hover:text-ink">
            {t('Zur Heimfahrt', 'See the ride home')}
          </Link>
        </section>
      </div>
    </>
  );
}
