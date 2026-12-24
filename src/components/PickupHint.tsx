import { Clock } from 'lucide-react';
import { suggestPickup } from '../lib/booking';
import { useLanguage } from '../lib/language';
import { TextField } from './Fields';

interface PickupHintProps {
  label: string;
  takeoff: string;
  district: number;
  stops: number;
  current: string;
  onTakeoff: (value: string) => void;
  onAccept: (time: string) => void;
}

/** Rechnet aus der Abflugzeit einen Vorschlag für die Abholung. */
export function PickupHint({ label, takeoff, district, stops, current, onTakeoff, onAccept }: PickupHintProps) {
  const { t } = useLanguage();
  const hint = suggestPickup(takeoff, district, stops);
  return (
    <div className="grid gap-3">
      <TextField
        label={label}
        type="time"
        value={takeoff}
        onChange={(e) => onTakeoff(e.target.value)}
        hint={t('Dann schlagen wir dir eine Abholzeit vor.', 'We will suggest a pickup time.')}
      />
      <div role="status">
        {hint && (
          <div className="rounded-md bg-spargel p-4">
            <p>
              <strong>{t(`Abholung um ${hint.time}`, `Pickup at ${hint.time}`)}</strong>
              {hint.dayBefore && <strong>{t(' am Tag davor', ' the day before')}</strong>}
              {t(
                ', dann bist du zwei Stunden vor Abflug dort. Bei Fernflügen lieber eine Stunde früher.',
                ' gets you there two hours before take-off. For long-haul flights, allow an extra hour.',
              )}
            </p>
            {hint.dayBefore ? (
              <p className="mt-1">{t('Trag oben bitte Tag und Zeit selbst ein.', 'Please enter the day and time above yourself.')}</p>
            ) : (
              current !== hint.time && (
                <button type="button" onClick={() => onAccept(hint.time)} className="btn btn-line mt-3 w-full">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                  {t(`${hint.time} übernehmen`, `Use ${hint.time}`)}
                </button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
