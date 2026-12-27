import { Link } from 'react-router-dom';
import { DistrictLinks } from '../components/DistrictLinks';
import { site } from '../config/site';
import { TOWNS } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { airportHours } from '../lib/prices';

export default function Districts() {
  const { t, path } = useLanguage();
  const { inner, outer } = site.airportPrice;
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-10 pt-8 sm:pb-14 sm:pt-12">
          <h1>{t('Was kostet das Taxi zum Flughafen Wien?', 'How much is a taxi to Vienna Airport?')}</h1>
          <p className="mt-4 max-w-[40rem] text-xl leading-normal">
            {t(
              `${inner} € oder ${outer} € fürs ganze Auto, je nachdem, wo in Wien du wohnst. Zum Flughafen und zurück kostet jeweils gleich viel. Er fährt von ${airportHours.de}.`,
              `€${inner} or €${outer} for the whole car, depending on where in Vienna you are. The price is the same in both directions. He drives from ${airportHours.en}.`,
            )}
          </p>
        </div>
      </div>
      <div className="wrap py-12 sm:py-16">
        <h2 className="mb-6">{t('Wähl deinen Bezirk', 'Choose your district')}</h2>
        <DistrictLinks />
        <p className="mt-6 flex flex-wrap gap-x-8">
          <Link to={path('deutschWagram')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t(`Ab Deutsch-Wagram: ${site.airportPrice.deutschWagram} €`, `From Deutsch-Wagram: €${site.airportPrice.deutschWagram}`)}
          </Link>
          {TOWNS.map((town) => (
            <Link key={town.nr} to={`${path('airport')}?bezirk=${town.nr}`} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t(`Ab ${town.name}: ${town.price} €`, `From ${town.name}: €${town.price}`)}
            </Link>
          ))}
          <Link to={path('compare')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            {t('Vergleich mit Zug, CAT und Bus', 'Compare with train, CAT and bus')}
          </Link>
        </p>
        <Link to={path('airport')} className="btn btn-main mt-10">
          {t('Flughafenfahrt anfragen', 'Request an airport ride')}
        </Link>
      </div>
    </>
  );
}
