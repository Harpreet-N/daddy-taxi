import { ArrowRight, Home as HomeIcon, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AirportSteps } from '../components/AirportSteps';
import { FaqList } from '../components/FaqList';
import { DepartureBoard } from '../components/DepartureBoard';
import { Landscape } from '../components/Landscape';
import { site } from '../config/site';
import { topQuestions } from '../lib/faq';
import { TOWNS } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { airportHours, offerHours } from '../lib/prices';

export default function Home() {
  const { t, language, path, euro } = useLanguage();
  const { airportPrice, eveningOffer: offer, car } = site;
  return (
    <>
      <section className="hero overflow-hidden bg-spargel">
        <div className="wrap grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-16">
          <div className="lg:pb-10 lg:pt-6">
            <h1>{t('Mein Papa fährt dich zum Flughafen.', 'My dad will drive you to the airport.')}</h1>
            <p className="mt-5 max-w-[34rem] text-xl leading-normal">
              {t(
                `Von ${airportHours.de} aus ganz Wien, das ganze Auto ab ${airportPrice.inner}\u00a0€. Von ${offerHours.de} bringt er dich auch günstig nach Deutsch-Wagram.`,
                `From ${airportHours.en}, from anywhere in Vienna, the whole car from €${airportPrice.inner}. From ${offerHours.en} he also takes you to Deutsch-Wagram for less.`,
              )}
            </p>
            <DepartureBoard />
          </div>

          <div className="relative">
            {/* Mast */}
            <span className="absolute -bottom-[13rem] left-1/2 top-[-0.75rem] w-4 -translate-x-1/2 bg-ink sm:-bottom-[15rem] lg:-bottom-[18rem]" aria-hidden="true" />
            <Link to={path('airport')} className="sign sign-left lg:mr-10 xl:mr-20">
              <span className="gap-4 bg-field text-spargel-light">
                <Plane className="h-9 w-9 shrink-0 -rotate-90 max-[374px]:hidden sm:h-11 sm:w-11" aria-hidden="true" />
                <span>
                  <span className="block font-sign text-[1.7rem] font-bold leading-none sm:text-4xl">
                    {t('Flughafen Wien', 'Vienna Airport')}
                  </span>
                  <span className="mt-1.5 block font-medium leading-snug sm:text-lg">
                    {t(`${airportHours.de}, ab ${airportPrice.inner} €`, `${airportHours.en}, from €${airportPrice.inner}`)}
                  </span>
                  <span className="sign-btn bg-carrot text-ink [--lip:#B03F06]">
                    {t('Fahrt anfragen', 'Request a ride')}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
              </span>
            </Link>
            <Link to={path('ride')} className="sign sign-right mt-4 lg:ml-10 xl:ml-20">
              <span className="justify-between gap-4 bg-carrot text-ink">
                <span>
                  <span className="block font-sign text-[1.7rem] font-bold leading-none sm:text-4xl">Deutsch-Wagram</span>
                  <span className="mt-1.5 block font-medium leading-snug sm:text-lg">
                    {t(`${offerHours.de}, ab ${offer.near} €`, `${offerHours.en}, from €${offer.near}`)}
                  </span>
                  <span className="sign-btn bg-ink text-spargel-light [--lip:#7A2C04]">
                    {t('Heimfahrt anfragen', 'Request a ride home')}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <HomeIcon className="h-9 w-9 shrink-0 max-[374px]:hidden sm:h-11 sm:w-11" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
        <Landscape />
      </section>

      <section className="py-16 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <h2>{t('Zum Flughafen: ein Preis, fix ausgemacht', 'To the airport: one price, agreed upfront')}</h2>
            <p className="mt-4 max-w-[34rem] text-lg">
              {t(
                `Von ${airportHours.de}, hin oder zurück, aus ganz Wien und aus Deutsch-Wagram. Der Preis gilt fürs ganze Auto, egal ob du allein fährst oder zu viert.`,
                `From ${airportHours.en}, there or back, from anywhere in Vienna and from Deutsch-Wagram. The price covers the whole car, whether you travel alone or as four.`,
              )}
            </p>
            <Link to={path('airport')} className="btn btn-dark mt-8">
              {t('Flughafenfahrt anfragen', 'Request an airport ride')}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <dl className="border-t-2 border-ink">
              {[
                [t('1. bis 11. und 20. Bezirk', 'Districts 1 to 11 and 20'), airportPrice.inner],
                [t('12. bis 19. und 21. bis 23. Bezirk', 'Districts 12 to 19 and 21 to 23'), airportPrice.outer],
                ['Deutsch-Wagram', airportPrice.deutschWagram],
                ...TOWNS.map((town) => [town.name, town.price]),
              ].map(([label, price]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b-2 border-line py-5">
                  <dt className="text-lg leading-snug">{label}</dt>
                  <dd className="shrink-0 font-sign text-4xl font-bold tabular-nums">{euro(Number(price))}</dd>
                </div>
              ))}
            </dl>
            <Link to={path('districts')} className="mt-3 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t('Preis und Fahrzeit für deinen Bezirk', 'Price and travel time for your district')}
            </Link>
            <Link to={path('deutschWagram')} className="flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t('Flughafentaxi ab Deutsch-Wagram', 'Airport taxi from Deutsch-Wagram')}
            </Link>
            <p className="mt-3 text-moss">
              {t(
                `Das Auto: ein ${car.name}, Platz für ${car.seats} Personen und ${car.cases} Koffer. Es gibt nur dieses eine, also frag lieber früh an.`,
                `The car: a ${car.name} with room for ${car.seats} people and ${car.cases} suitcases. There is only this one, so ask early.`,
              )}
            </p>
          </div>
        </div>
        <div className="wrap mt-16">
          <h2 className="mb-8 text-3xl">{t('So läuft die Flughafenfahrt', 'How the airport ride works')}</h2>
          <AirportSteps />
        </div>
      </section>

      <section className="on-dark bg-ink py-16 text-spargel-light sm:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <h2>{t(`Feierabend-Angebot: von ${offerHours.de} nach Deutsch-Wagram`, `After-work offer: ${offerHours.en} to Deutsch-Wagram`)}</h2>
            <p className="mt-4 max-w-[34rem] text-lg text-spargel">
              {t(
                'Papa wohnt dort und fährt nach der Schicht sowieso heim. Statt leer zu fahren, holt er dich ab und bringt dich bis vor die Tür.',
                'Dad lives there and drives home after his shift anyway. Instead of driving empty, he picks you up and takes you to your door.',
              )}
            </p>
            <Link to={path('ride')} className="btn btn-main mt-8">
              {t('Heimfahrt anfragen', 'Request a ride home')}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <dl className="border-t-2 border-spargel">
              {[
                [t('Ab dem 20., 21. und 22. Bezirk', 'From districts 20, 21 and 22'), offer.near],
                [t('Ab allen anderen Bezirken', 'From all other districts'), offer.far],
              ].map(([label, price]) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b-2 border-spargel/30 py-5">
                  <dt className="text-lg leading-snug">{label}</dt>
                  <dd className="shrink-0 font-sign text-4xl font-bold tabular-nums">{euro(Number(price))}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-spargel">{t('Fürs ganze Auto, bis zu vier Personen.', 'For the whole car, up to four people.')}</p>
          </div>
        </div>
      </section>

      <section className="bg-spargel py-16 sm:py-20">
        <div className="wrap grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <div>
            <h2>{t('Gut zu wissen', 'Good to know')}</h2>
            <Link to={path('faq')} className="mt-3 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t('Alle Fragen und Antworten', 'All questions and answers')}
            </Link>
          </div>
          <FaqList items={topQuestions(language)} />
        </div>
      </section>
    </>
  );
}
