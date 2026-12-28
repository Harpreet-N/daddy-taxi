import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { missingSetup, site } from '../config/site';
import { adsEnabled, reopenConsent, trackCall } from '../lib/ads';
import { useLanguage } from '../lib/language';
import { telUrl } from '../lib/messages';
import { ConsentBanner } from './ConsentBanner';
import { DRIVER_PATH, otherLanguagePath } from '../lib/routes';

function Header() {
  const { language, t, path } = useLanguage();
  const { pathname, search } = useLocation();
  const other = otherLanguagePath(pathname);
  const links = [
    { to: path('airport'), label: t('Flughafen', 'Airport') },
    { to: path('ride'), label: t('Heimfahrt', 'Ride home') },
    // Auf schmalen Handys ist oben kein Platz für drei Punkte, dort steht er in der Fußzeile.
    { to: path('faq'), label: t('Fragen', 'Questions'), className: 'max-sm:hidden' },
  ];
  return (
    <header className="bg-spargel">
      <div className="wrap flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-3">
        <Link to={path('home')} className="flex min-h-[44px] items-center gap-2.5 font-sign text-xl font-bold leading-none tracking-tight sm:text-2xl">
          <svg viewBox="0 0 400 400" className="h-9 w-9 shrink-0" aria-hidden="true">
            <path d="M176 0h48v400h-48z" fill="#12261C" />
            <path d="M20 40h280l90 73-90 73H20z" fill="#FF7A33" />
            <path d="M380 212H100l-90 73 90 73h280z" fill="#1D4B35" />
          </svg>
          <span className="max-sm:w-min max-[389px]:sr-only">{site.brand}</span>
        </Link>
        <nav aria-label={t('Hauptmenü', 'Main menu')} className="flex flex-wrap items-center gap-x-3 sm:gap-x-7">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center font-semibold underline-offset-8 hover:underline ${link.className ?? ''} ${isActive ? 'underline decoration-carrot-dark decoration-[3px]' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {other && (
            <Link
              to={other + search}
              hrefLang={language === 'de' ? 'en' : 'de'}
              lang={language === 'de' ? 'en' : 'de'}
              aria-label={language === 'de' ? 'EN: English version' : 'DE: Deutsche Version'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md font-semibold text-moss hover:text-ink"
            >
              {language === 'de' ? 'EN' : 'DE'}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { t, path } = useLanguage();
  const link = 'inline-flex min-h-[44px] items-center underline-offset-4 hover:underline';
  return (
    <footer className="on-dark bg-ink text-spargel">
      <div className="wrap flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-sign text-2xl font-bold text-spargel-light">{site.brand}</p>
          <p className="mt-1">{t('Ein Auto zwischen Wien und Deutsch-Wagram.', 'One car between Vienna and Deutsch-Wagram.')}</p>
          {site.phone && (
            <a href={telUrl()} onClick={trackCall} className={link}>
              {site.phone}
            </a>
          )}
        </div>
        <nav aria-label={t('Fußzeile', 'Footer')} className="flex flex-wrap gap-x-6">
          <Link to={path('faq')} className={link}>{t('Fragen', 'Questions')}</Link>
          <Link to={path('districts')} className={link}>{t('Bezirke und Preise', 'Districts and prices')}</Link>
          <Link to={path('deutschWagram')} className={link}>{t('Flughafentaxi Deutsch-Wagram', 'Airport taxi Deutsch-Wagram')}</Link>
          <Link to={path('strasshof')} className={link}>{t('Flughafentaxi Strasshof', 'Airport taxi Strasshof')}</Link>
          <Link to={path('grossEnzersdorf')} className={link}>{t('Flughafentaxi Groß-Enzersdorf', 'Airport taxi Groß-Enzersdorf')}</Link>
          <Link to={path('compare')} className={link}>{t('Taxi, Zug oder Bus?', 'Taxi, train or bus?')}</Link>
          <Link to={path('imprint')} className={link}>{t('Impressum', 'Legal notice')}</Link>
          <Link to={path('privacy')} className={link}>{t('Datenschutz', 'Privacy')}</Link>
          {adsEnabled() && (
            <button type="button" onClick={reopenConsent} className={link}>{t('Cookie-Einstellungen', 'Cookie settings')}</button>
          )}
          <Link to={DRIVER_PATH} className={link}>{t('Für Papa', 'For Dad')}</Link>
        </nav>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#inhalt" className="btn btn-dark fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
        {t('Zum Inhalt springen', 'Skip to content')}
      </a>
      {import.meta.env.DEV && missingSetup.length > 0 && (
        <p className="bg-ink px-5 py-2 text-center text-sm text-spargel">
          Nur beim Entwickeln sichtbar. In src/config/site.json fehlt noch: {missingSetup.join(', ')}
        </p>
      )}
      <ConsentBanner />
      <Header />
      <main id="inhalt" tabIndex={-1} className="flex-1 !outline-none">{children}</main>
      <Footer />
    </div>
  );
}
