import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { adsEnabled, consent, decide, onReopen, startAds } from '../lib/ads';
import { useLanguage } from '../lib/language';

/** Steht oben im Seitenfluss und verdeckt deshalb nichts. Beide Antworten sind gleich leicht. */
export function ConsentBanner() {
  const { t, path } = useLanguage();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!adsEnabled()) return;
    startAds();
    setOpen(consent() === undefined);
    return onReopen(() => {
      setOpen(true);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => box.current?.focus());
    });
  }, []);
  if (!open) return null;
  const answer = (ads: boolean) => {
    setOpen(false);
    decide(ads);
  };
  return (
    <section ref={box} tabIndex={-1} aria-label={t('Cookies', 'Cookies')} className="on-dark bg-ink text-spargel-light">
      <div className="wrap flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
        <p className="max-w-[44rem]">
          {t(
            'Dürfen wir mit Cookies von Google messen, ob unsere Werbung zu Anfragen führt? Die Seite funktioniert auch ohne.',
            'May we use Google cookies to see whether our ads lead to requests? The site works without them too.',
          )}{' '}
          <Link to={path('privacy')} className="font-semibold underline underline-offset-4">
            {t('Datenschutz', 'Privacy')}
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-3">
          <button type="button" onClick={() => answer(false)} className="btn border-2 border-spargel hover:bg-spargel hover:text-ink">
            {t('Nein', 'No')}
          </button>
          <button type="button" onClick={() => answer(true)} className="btn border-2 border-spargel hover:bg-spargel hover:text-ink">
            {t('Ja, gern', 'Yes, fine')}
          </button>
        </div>
      </div>
    </section>
  );
}
