/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES, languageOf, type Language, type RouteKey } from './routes';

export type { Language };

interface LanguageValue {
  language: Language;
  /** Wählt den Text zur Sprache der Seite: t('Hallo', 'Hello') */
  t: <T>(de: T, en: T) => T;
  /** Adresse einer Seite in der aktuellen Sprache */
  path: (key: RouteKey) => string;
  /** 51 € auf Deutsch, €51 auf Englisch */
  euro: (amount: number) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

/** Die Sprache steckt in der Adresse: alles unter /en ist Englisch. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = languageOf(useLocation().pathname);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageValue>(
    () => ({
      language,
      t: (de, en) => (language === 'de' ? de : en),
      path: (key) => ROUTES[key][language],
      euro: (amount) => (language === 'de' ? `${amount} €` : `€${amount}`),
    }),
    [language],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage braucht den LanguageProvider');
  return value;
}
