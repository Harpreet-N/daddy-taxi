import type { ReactNode } from 'react';
import { useLanguage } from '../lib/language';
import { useCopy } from '../lib/clipboard';

/** Ob WhatsApp wirklich aufgegangen ist, kann die Seite nicht wissen. Deshalb gibt es hier zwei Auswege. */
export function SendFallback({ text, url, dark = false, children }: { text: string; url: string; dark?: boolean; children?: ReactNode }) {
  const { t } = useLanguage();
  const { copied, copy } = useCopy();
  const button = dark ? 'border-2 border-spargel hover:bg-spargel hover:text-ink' : 'btn-line';
  return (
    <div className={`border-t-2 pt-5 ${dark ? 'border-spargel/40' : 'border-line'}`}>
      <p role="status">
        <strong className="block font-sign text-xl">{t('Jetzt noch abschicken', 'Now press send')}</strong>
        {t(
          'Deine Nachricht muss im Chat noch abgeschickt werden. Fix ist die Fahrt, wenn er zurückschreibt.',
          'You still need to send the message in the chat. Your ride is confirmed once he writes back.',
        )}
      </p>
      <p className="mt-4 font-semibold">{t('Hat sich nichts geöffnet?', 'Did nothing open?')}</p>
      <div className="mt-2 grid gap-3">
        <a className={`btn ${button}`} href={url} target="_blank" rel="noopener noreferrer">
          {t('Nochmal öffnen', 'Open it again')}
        </a>
        <button type="button" className={`btn ${button}`} onClick={() => copy(text)}>
          {copied === text ? t('Kopiert', 'Copied') : t('Text kopieren', 'Copy text')}
        </button>
      </div>
      {children}
    </div>
  );
}
