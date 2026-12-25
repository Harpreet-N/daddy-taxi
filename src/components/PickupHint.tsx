import { Clock } from 'lucide-react';
import { FIRST_PICKUP, LAST_PICKUP, suggestPickup } from '../lib/booking';
import { useLanguage } from '../lib/language';
import { airportHours } from '../lib/prices';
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
  const tooEarly = hint && (hint.dayBefore || hint.time < FIRST_PICKUP);
  // Späte Flüge: er fährt bis zum Ende seiner Zeit, man ist dann eben früher dort.
  const late = hint && !tooEarly && hint.time > LAST_PICKUP;
  const time = late ? LAST_PICKUP : hint?.time;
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
        {tooEarly && (
          <p className="rounded-md bg-spargel p-4">
            {t(
              `Für diesen Flug müsste er dich schon um ${hint.time} abholen. Er fährt aber nur von ${airportHours.de}.`,
              `For this flight he would have to pick you up at ${hint.time}. He only drives from ${airportHours.en}.`,
            )}
          </p>
        )}
        {hint && !tooEarly && time && (
          <div className="rounded-md bg-spargel p-4">
            <p>
              <strong>{t(`Abholung um ${time}`, `Pickup at ${time}`)}</strong>
              {late
                ? t(
                    `, später fährt er nicht. Du bist dann früher am Flughafen als nötig.`,
                    `, he does not drive later than that. You will be at the airport earlier than needed.`,
                  )
                : t(
                    ', dann bist du zwei Stunden vor Abflug dort. Bei Fernflügen lieber eine Stunde früher.',
                    ' gets you there two hours before take-off. For long-haul flights, allow an extra hour.',
                  )}
            </p>
            {current !== time && (
              <button type="button" onClick={() => onAccept(time)} className="btn btn-line mt-3 w-full">
                <Clock className="h-5 w-5" aria-hidden="true" />
                {t(`${time} übernehmen`, `Use ${time}`)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
