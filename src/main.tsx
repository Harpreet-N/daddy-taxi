import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './index.css';
import { inject } from '@vercel/analytics';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { withoutPrivateParts } from './lib/visits';

// Besucherzahlen ohne Cookies. Zu sehen in Vercel unter „Analytics“.
if (import.meta.env.PROD) inject({ beforeSend: withoutPrivateParts });

const root = document.getElementById('root')!;
const app = (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

// 404.html ist immer deutsch vorgerendert und passt daher nicht zu jeder Adresse: neu aufbauen statt übernehmen.
if (root.hasChildNodes() && !root.dataset.fallback) hydrateRoot(root, app);
else createRoot(root).render(app);
