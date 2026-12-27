import { Plus, Trash2 } from 'lucide-react';
import { site } from '../config/site';
import { MAX_STOPS, type Errors, type Place } from '../lib/booking';
import { useLanguage } from '../lib/language';
import { DistrictField, TextField } from './Fields';

interface StopsFieldProps {
  /** Kennung für die Fehler, z. B. "stop" für stop0.street */
  id: string;
  stops: Place[];
  onChange: (stops: Place[]) => void;
  errors: Errors;
}

export function StopsField({ id, stops, onChange, errors }: StopsFieldProps) {
  const { t } = useLanguage();
  const patch = (index: number, change: Partial<Place>) =>
    onChange(stops.map((stop, i) => (i === index ? { ...stop, ...change } : stop)));
  return (
    <div className="grid gap-4">
      {stops.map((stop, i) => (
        <fieldset key={i} className="min-w-0 rounded-lg border-2 border-line p-4">
          <legend className="px-2 font-semibold">{t(`Stopp ${i + 1}`, `Stop ${i + 1}`)}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <DistrictField
              label={t('Bezirk', 'District')}
              placeholder={t('Bezirk wählen', 'Choose a district')}
              value={stop.district || ''}
              onChange={(e) => patch(i, { district: Number(e.target.value) })}
              error={errors[`${id}${i}.district`]}
            />
            <TextField
              label={t('Straße und Hausnummer', 'Street and number')}
              value={stop.street}
              onChange={(e) => patch(i, { street: e.target.value })}
              error={errors[`${id}${i}.street`]}
            />
          </div>
          <button
            type="button"
            onClick={() => onChange(stops.filter((_, index) => index !== i))}
            className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-semibold underline underline-offset-4"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
            {t(`Stopp ${i + 1} entfernen`, `Remove stop ${i + 1}`)}
          </button>
        </fieldset>
      ))}
      {stops.length < MAX_STOPS && (
        <button type="button" onClick={() => onChange([...stops, { district: 0, street: '' }])} className="btn btn-line w-full">
          <Plus className="h-5 w-5" aria-hidden="true" />
          {t(`Zwischenstopp hinzufügen, +${site.stopPrice} €`, `Add a stop, +€${site.stopPrice}`)}
        </button>
      )}
      {stops.length > 0 && (
        <p>{t('Ist ein Stopp ein großer Umweg, nennt er dir den Preis, bevor er zusagt.', 'If a stop is a big detour, he tells you the price before he confirms.')}</p>
      )}
    </div>
  );
}
