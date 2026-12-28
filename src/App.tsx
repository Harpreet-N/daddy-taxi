import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { site } from './config/site';
import { LanguageProvider } from './lib/language';
import { DRIVER_PATH, ROUTES, type Language } from './lib/routes';
import { pageMeta } from './lib/seo';
import Airport from './pages/Airport';
import Compare from './pages/Compare';
import Town from './pages/Town';
import DeutschWagram from './pages/DeutschWagram';
import District from './pages/District';
import Districts from './pages/Districts';
import Driver from './pages/Driver';
import Faq from './pages/Faq';
import Home from './pages/Home';
import HomeRide from './pages/HomeRide';
import Imprint from './pages/Imprint';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';

function RouteEffects() {
  const { pathname } = useLocation();
  const first = useRef(pathname);
  useEffect(() => {
    document.title = pageMeta(pathname)?.title ?? site.brand;
    if (first.current === pathname) return;
    first.current = '';
    window.scrollTo(0, 0);
    // Screenreader und Tastatur starten nach einem Seitenwechsel beim neuen Inhalt.
    document.getElementById('inhalt')?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}

const languages: Language[] = ['de', 'en'];

export const AppRoutes = () => (
  <LanguageProvider>
    <RouteEffects />
    <Layout>
      <Routes>
        {languages.flatMap((l) => [
          <Route key={`home-${l}`} path={ROUTES.home[l]} element={<Home />} />,
          <Route key={`airport-${l}`} path={ROUTES.airport[l]} element={<Airport />} />,
          <Route key={`ride-${l}`} path={ROUTES.ride[l]} element={<HomeRide />} />,
          <Route key={`faq-${l}`} path={ROUTES.faq[l]} element={<Faq />} />,
          <Route key={`deutsch-wagram-${l}`} path={ROUTES.deutschWagram[l]} element={<DeutschWagram />} />,
          <Route key={`strasshof-${l}`} path={ROUTES.strasshof[l]} element={<Town key="strasshof" town="strasshof" />} />,
          <Route key={`gross-enzersdorf-${l}`} path={ROUTES.grossEnzersdorf[l]} element={<Town key="grossEnzersdorf" town="grossEnzersdorf" />} />,
          <Route key={`compare-${l}`} path={ROUTES.compare[l]} element={<Compare />} />,
          <Route key={`districts-${l}`} path={ROUTES.districts[l]} element={<Districts />} />,
          <Route key={`district-${l}`} path={`${ROUTES.districts[l]}/:slug`} element={<District />} />,
          <Route key={`imprint-${l}`} path={ROUTES.imprint[l]} element={<Imprint />} />,
          <Route key={`privacy-${l}`} path={ROUTES.privacy[l]} element={<Privacy />} />,
        ])}
        <Route path={DRIVER_PATH} element={<Driver />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  </LanguageProvider>
);
