import { Link } from 'react-router-dom';
import { site } from '../config/site';
import { useLanguage } from '../lib/language';

/** Hinweis zur Stammstreckensperre. Verschwindet von selbst nach dem Datum in site.json. */
export function TrainClosure() {
  const { t, path } = useLanguage();
  if (Date.now() > new Date(`${site.trainClosureUntil}T23:59:59`).getTime()) return null;
  return (
    <section className="on-dark bg-ink text-spargel-light">
      <div className="wrap grid gap-x-14 gap-y-4 py-12 sm:py-16 lg:grid-cols-2">
        <h2>{t('Die S-Bahn fährt gerade nicht durch', 'The S-Bahn is interrupted right now')}</h2>
        <div className="max-w-[38rem] text-lg text-spargel">
          <p>
            {t(
              'Bis Ende Oktober 2027 ist die Stammstrecke zwischen Hauptbahnhof und Praterstern gesperrt. Von Meidling oder Favoriten kommst du deshalb nicht ohne Umsteigen nach Deutsch-Wagram. Im Auto bleibst du einfach sitzen.',
              'The main line between Hauptbahnhof and Praterstern is closed until the end of October 2027. From Meidling or Favoriten you cannot reach Deutsch-Wagram without changing. In the car you just stay seated.',
            )}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6">
            <a
              href="https://www.oebb.at/de/fahrplan/baustelleninformation/bauarbeiten-stammstrecke"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4"
            >
              {t('Infos der ÖBB zur Sperre', 'ÖBB information (in German)')}
            </a>
            <Link to={path('deutschWagram')} className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
              {t('Von Deutsch-Wagram zum Flughafen', 'From Deutsch-Wagram to the airport')}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
