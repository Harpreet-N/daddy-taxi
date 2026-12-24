import { lazy, Suspense, useEffect, useState } from 'react';
import DriverEditor from '../components/DriverEditor';
import { configured } from '../lib/live';

const LiveDriver = lazy(() => import('../components/LiveDriver'));

export default function Driver() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    setEnabled(configured);
    const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifest) manifest.href = '/fahrer.webmanifest';
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/fahrer-sw.js', { scope: '/fahrer' }).catch(() => {});
    }
    return () => { if (manifest) manifest.href = '/site.webmanifest'; };
  }, []);
  const loading = <h1 className="wrap py-8">Fahrerbereich</h1>;
  return (
    <>
      {enabled ? <Suspense fallback={loading}><LiveDriver /></Suspense> : configured ? loading : <DriverEditor />}
      <details className="wrap mb-10 max-w-[44rem]">
        <summary className="cursor-pointer py-3 font-semibold">Als App aufs Handy holen</summary>
        <p>Diese Seite im Browser öffnen. Auf dem iPhone in Safari „Teilen“ und „Zum Home-Bildschirm“ wählen. Auf Android im Chrome-Menü „Zum Startbildschirm hinzufügen“ wählen. Danach die App öffnen und dort anmelden.</p>
      </details>
    </>
  );
}
