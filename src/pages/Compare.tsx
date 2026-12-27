import { Link } from 'react-router-dom';
import { FaqList } from '../components/FaqList';
import { site } from '../config/site';
import { useLanguage } from '../lib/language';
import { airportHours, airportMinutes } from '../lib/prices';
import { DISTRICTS } from '../lib/districts';
import { compareFaq } from '../lib/seo';

const minutes = DISTRICTS.flatMap(({ nr }) => airportMinutes(nr));

export default function Compare() {
  const { t, language, path } = useLanguage();
  const { inner, outer } = site.airportPrice;
  const money = (value: number) => {
    const amount = value % 1 ? value.toFixed(2) : String(value);
    return t(`${amount.replace('.', ',')} €`, `€${amount}`);
  };
  const min = t('Min.', 'min');
  const perPerson = [
    { name: t('Railjet, Intercity', 'Railjet, Intercity'), from: 'Wien Hauptbahnhof', time: `15 ${min}`, price: 5.5 },
    { name: 'REX7', from: 'Wien Hauptbahnhof', time: `20 ${min}`, price: 5.5 },
    { name: t('CAT (fährt als Bus)', 'CAT (runs as a bus)'), from: 'Wien Mitte', time: `21 ${min}`, price: 14.9 },
    { name: 'Vienna Airport Bus', from: t('Schwedenplatz (20 Min.), Westbahnhof (40 Min.) und andere', 'Schwedenplatz (20 min), Westbahnhof (40 min) and others'), time: t('20 bis 40 Min.', '20 to 40 min'), price: 11 },
  ];
  const [year, month, day] = site.transitChecked.split('-').map(Number);
  const checked = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(language === 'de' ? 'de-AT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const external = 'font-semibold underline underline-offset-4';
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-10 pt-8 sm:pb-14 sm:pt-12">
          <h1>{t('Wie komme ich zum Flughafen Wien?', 'How do I get to Vienna Airport?')}</h1>
          <p className="mt-4 max-w-[42rem] text-xl leading-normal">
            {t(
              'Allein und mit wenig Gepäck: mit dem Zug ab Hauptbahnhof um 5,50 €. Zu dritt oder viert, mit großen Koffern oder weit weg vom Hauptbahnhof: mit dem Taxi ab der Haustür.',
              'Alone with little luggage: by train from Hauptbahnhof for €5.50. With three or four people, big suitcases or a long way to Hauptbahnhof: by taxi from your door.',
            )}
          </p>
        </div>
      </div>
      <div className="wrap grid gap-14 py-12 sm:py-16">
        <section>
          <h2>{t('Alle Wege im Vergleich', 'All options compared')}</h2>
          {/* Am Handy wird aus jeder Zeile ein Block, damit nichts seitlich wegrutscht. */}
          <table className="mt-6 w-full border-t-2 border-ink text-left max-sm:block">
            <thead className="max-sm:sr-only">
              <tr className="border-b-2 border-line">
                {[t('Womit', 'Option'), t('Ab', 'From'), t('Fahrzeit', 'Travel time'), t('1 Person', '1 person'), t('4 Personen', '4 people')].map((head) => (
                  <th key={head} scope="col" className="py-3 pr-4 font-semibold">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {[
                ...perPerson.map((row) => ({ ...row, one: money(row.price), four: money(row.price * 4), own: false })),
                {
                  name: site.brand,
                  from: t('deiner Haustür', 'your door'),
                  time: t(`${Math.min(...minutes)} bis ${Math.max(...minutes)} Min.`, `${Math.min(...minutes)} to ${Math.max(...minutes)} min`),
                  one: t(`${inner} oder ${outer} €`, `€${inner} or €${outer}`),
                  four: t(`${inner} oder ${outer} €`, `€${inner} or €${outer}`),
                  own: true,
                },
              ].map((row) => (
                <tr key={row.name} className={`border-b-2 border-line max-sm:block max-sm:py-4 ${row.own ? 'bg-spargel-light' : ''}`}>
                  <th scope="row" className="pr-4 font-sign text-xl font-bold max-sm:block sm:py-4">{row.name}</th>
                  <td className="pr-4 max-sm:block sm:py-4"><span className="sm:hidden">{t('Ab ', 'From ')}</span>{row.from}</td>
                  <td className="pr-4 tabular-nums max-sm:block sm:whitespace-nowrap sm:py-4">{row.time}</td>
                  <td className="pr-4 tabular-nums max-sm:block sm:whitespace-nowrap sm:py-4"><span className="sm:hidden">{t('1 Person: ', '1 person: ')}</span>{row.one}</td>
                  <td className="font-semibold tabular-nums max-sm:block sm:whitespace-nowrap sm:py-4"><span className="sm:hidden">{t('4 Personen: ', '4 people: ')}</span>{row.four}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 max-w-[44rem]">
            {t(`Stand ${checked}, Normalpreise für Erwachsene, einfache Fahrt. Der Weg bis zum Bahnhof oder zur Haltestelle kommt noch dazu. Aktuelle Zeiten findest du bei den `, `As of ${checked}, standard adult fares, one way. Getting to the station or stop comes on top. For current times see `)}
            <a className={external} href="https://www.oebb.at/de/fahrplan/baustelleninformation/bauarbeiten-stammstrecke" target="_blank" rel="noopener noreferrer">ÖBB</a>
            {t(' und beim ', ' and ')}
            <a className={external} href="https://www.viennaairportbus.com" target="_blank" rel="noopener noreferrer">Vienna Airport Bus</a>.
          </p>
        </section>
        <section className="grid gap-x-14 gap-y-4 lg:grid-cols-2">
          <h2>{t('Was bis Oktober 2027 anders ist', 'What is different until October 2027')}</h2>
          <div className="grid gap-4 text-lg">
            <p>
              {t(
                'Seit 7. September 2026 ist die S-Bahn-Stammstrecke zwischen Hauptbahnhof und Praterstern gesperrt. Die S7 fährt deshalb nur zwischen St. Marx und dem Flughafen, und statt des CAT fährt ein Bus.',
                'Since 7 September 2026 the main S-Bahn line between Hauptbahnhof and Praterstern has been closed. The S7 therefore only runs between St. Marx and the airport, and a bus replaces the CAT train.',
              )}
            </p>
            <p>
              {t(
                'Am meisten merkst du das im Norden der Stadt: Aus Floridsdorf oder der Donaustadt gibt es keinen direkten Zug mehr zum Flughafen.',
                'You notice it most in the north of the city: there is no direct train to the airport from Floridsdorf or Donaustadt any more.',
              )}
            </p>
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <h2 className="text-3xl">{t('Kurz gefragt', 'Quick questions')}</h2>
          <FaqList items={compareFaq(language)} />
        </section>
        <section className="on-dark rounded-lg bg-field p-6 text-spargel-light sm:p-9">
          <h2>{t('Lieber direkt vor die Tür?', 'Rather be picked up at your door?')}</h2>
          <p className="mb-6 mt-3 max-w-[40rem] text-lg text-spargel">
            {t(`Papa fährt täglich von ${airportHours.de}. Den Preis siehst du, bevor du anfragst.`, `Dad drives every day from ${airportHours.en}. You see the price before you send a request.`)}
          </p>
          <Link to={path('airport')} className="btn btn-main">{t('Flughafenfahrt anfragen', 'Request an airport ride')}</Link>
        </section>
      </div>
    </>
  );
}
