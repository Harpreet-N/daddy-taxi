import { ArrowRight, Home as HomeIcon, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AirportSteps } from '../components/AirportSteps';
import { FaqList } from '../components/FaqList';
import { FollowChannel } from '../components/FollowChannel';
import { Landscape } from '../components/Landscape';
import { RouteLine } from '../components/RouteLine';
import { site } from '../config/site';
import { topQuestions } from '../lib/faq';
import { useLanguage } from '../lib/language';

export default function Home() {
  const { t, language, path, euro } = useLanguage();
  const { airportPrice, homePricePerSeat: seat, car } = site;
  return (
    <>
      <section className="hero overflow-hidden bg-spargel">
        <div className="wrap grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-16">
          <div className="lg:pb-10 lg:pt-6">
            <h1>{t('Mein Papa fährt dich.', 'My dad will drive you.')}</h1>
            <p className="mt-5 max-w-[34rem] text-xl leading-normal">
              {t(
                'Zum Flughafen, wann du ihn brauchst. Oder mit ihm heim Richtung Deutsch-Wagram, wenn seine Schicht in Wien vorbei ist.',
                'To the airport whenever you need him. Or home with him towards Deutsch-Wagram, once his shift in Vienna is over.',
              )}
            </p>
          </div>

          <div className="relative">
            {/* Mast */}
            <span className="absolute -bottom-[13rem] left-1/2 top-[-0.75rem] w-4 -translate-x-1/2 bg-ink sm:-bottom-[15rem] lg:-bottom-[18rem]" aria-hidden="true" />
            <Link to={path('airport')} className="sign sign-left lg:mr-20">
              <span className="gap-4 bg-field text-spargel-light">
                <Plane className="h-9 w-9 shrink-0 -rotate-90 max-[359px]:hidden sm:h-11 sm:w-11" aria-hidden="true" />
                <span>
                  <span className="block font-sign text-[1.7rem] font-bold leading-none sm:text-4xl">
                    {t('Flughafen Wien', 'Vienna Airport')}
                  </span>
                  <span className="mt-1.5 block font-medium leading-snug sm:text-lg">
                    {t(`Ganzes Auto ab ${airportPrice.inner} €`, `Whole car from €${airportPrice.inner}`)}
                  </span>
                  <span className="sign-btn bg-carrot text-ink [--lip:#B03F06]">
                    {t('Fahrt anfragen', 'Request a ride')}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
              </span>
            </Link>
            <Link to={path('ride')} className="sign sign-right mt-4 lg:ml-20">
              <span className="justify-between gap-4 bg-carrot text-ink">
                <span>
                  <span className="block font-sign text-[1.7rem] font-bold leading-none sm:text-4xl">Deutsch-Wagram</span>
                  <span className="mt-1.5 block font-medium leading-snug sm:text-lg">
                    {t(`Dein Sitz ab ${seat.near} €`, `Your seat from €${seat.near}`)}
                  </span>
                  <span className="sign-btn bg-ink text-spargel-light [--lip:#7A2C04]">
                    {t('Mitfahren', 'Join the ride')}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <HomeIcon className="h-9 w-9 shrink-0 max-[359px]:hidden sm:h-11 sm:w-11" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
        <Landscape />
      </section>

      <section className="on-dark bg-ink pb-20 pt-14 text-spargel-light sm:pb-24 sm:pt-20">
        <div className="wrap">
          <div className="grid gap-x-14 gap-y-6 lg:grid-cols-2">
            <h2>{t('Heim fährt er sowieso. Meistens leer.', 'He drives home anyway. Usually empty.')}</h2>
            <p className="max-w-[36rem] text-lg text-spargel">
              {t(
                'Die letzte Fahrt endet in Meidling, in Fünfhaus, irgendwo. Dann geht es quer durch die Stadt zurück nach Deutsch-Wagram, mit freien Sitzen. Wer in dieselbe Richtung muss, steigt ein und zahlt nur den eigenen Platz.',
                'His last fare ends in Meidling, in Fünfhaus, wherever. Then he crosses the city back to Deutsch-Wagram with empty seats. If you are heading the same way, hop in and pay for your seat only.',
              )}
            </p>
          </div>

          <div className="mt-12 rounded-lg bg-field p-6 sm:p-9">
            <p className="mb-6 text-spargel">{t('So kann eine Heimfahrt aussehen:', 'What a ride home can look like:')}</p>
            <RouteLine district={12} dark />
          </div>

          <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
            {[
              [
                t('Papa sagt Bescheid', 'Dad gives a shout'),
                t(
                  'Vor der Abfahrt schickt er Bezirk, Uhrzeit und freie Plätze über WhatsApp.',
                  'Before he sets off, he sends the district, time and free seats on WhatsApp.',
                ),
              ],
              [
                t('Du fragst einen Platz an', 'You ask for a seat'),
                t(
                  'Link antippen, Treffpunkt eintragen, abschicken. Den Preis siehst du vorher.',
                  'Tap the link, enter your meeting point, send. You see the price first.',
                ),
              ],
              [
                t('Er holt dich am Weg ab', 'He picks you up on the way'),
                t(
                  'Wenn es passt, schreibt er zurück und schickt dir seinen Live-Standort.',
                  'If it works out, he replies and sends you his live location.',
                ),
              ],
            ].map(([title, text], i) => (
              <li key={i} className="border-t-[5px] border-carrot pt-4">
                <h3 className="text-2xl">
                  {i + 1}. {title}
                </h3>
                <p className="mt-2 text-spargel">{text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <FollowChannel />
            <Link to={path('ride')} className="btn border-2 border-spargel text-spargel-light hover:bg-spargel hover:text-ink">
              {t('Mehr zur Heimfahrt', 'More about the ride home')}
            </Link>
          </div>
        </div>
      </section>

            <section className="py-16 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <h2>{t('Zum Flughafen: ein Preis, fix ausgemacht', 'To the airport: one price, agreed upfront')}</h2>
            <p className="mt-4 max-w-[34rem] text-lg">
              {t(
                'Hin oder zurück, aus ganz Wien und aus Deutsch-Wagram. Der Preis gilt fürs ganze Auto, egal ob du allein fährst oder zu viert.',
                'There or back, from anywhere in Vienna and from Deutsch-Wagram. The price covers the whole car, whether you travel alone or as four.',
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
