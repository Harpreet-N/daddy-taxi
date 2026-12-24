import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../lib/language';
import { whatsappUrl } from '../lib/messages';
import { homePrice } from '../lib/prices';
import { DistrictField, TextField } from './Fields';
import { SendFallback } from './SendFallback';

export function RideInterest() {
  const { t, euro, language } = useLanguage();
  const [district, setDistrict] = useState('');
  const [when, setWhen] = useState('');
  const [opened, setOpened] = useState(false);
  const text = [
    `Hallo! Ich möchte heute vom ${district}. Bezirk nach Deutsch-Wagram mitfahren.`,
    `Zeitfenster: ${when.trim()}. Passt das für dich?`,
    ...(language === 'en' ? ['Bitte auf Englisch antworten.'] : []),
  ].join('\n');
  const url = whatsappUrl(text);

  return (
    <details className="mt-4 max-w-xl">
      <summary className="cursor-pointer py-3 font-semibold underline underline-offset-4">
        {t('Du weißt schon, wann du heute heimwillst?', 'Already know when you want to head home today?')}
      </summary>
      <form
        className="grid gap-4 py-3"
        onChange={() => setOpened(false)}
        onSubmit={(event) => {
          event.preventDefault();
          window.open(url, '_blank', 'noopener');
          setOpened(true);
        }}
      >
        <DistrictField
          label={t('Einstieg im Bezirk', 'Pickup district')}
          placeholder={t('Bezirk wählen', 'Choose a district')}
          required
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />
        <TextField
          label={t('Wann könntest du heute einsteigen?', 'When could you get in today?')}
          placeholder={t('z. B. zwischen 17 und 19 Uhr', 'e.g. between 5 and 7 pm')}
          required
          pattern=".*\S.*"
          maxLength={100}
          value={when}
          onChange={(e) => setWhen(e.target.value)}
        />
        <p aria-live="polite">
          {district && <strong>{euro(homePrice(Number(district)))} {t('pro Person.', 'per person.')} </strong>}
          {t('Dein Platz ist erst nach seiner Zusage fix.', 'Your seat is only booked once he confirms.')}
        </p>
        <button className="btn btn-dark" type="submit">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {t('Zeitfenster per WhatsApp schicken', 'Share your time window on WhatsApp')}
        </button>
        {opened && <SendFallback text={text} url={url} />}
      </form>
    </details>
  );
}
