import { site } from '../config/site';
import { useLanguage } from '../lib/language';

export function AirportSteps() {
  const { t } = useLanguage();
  const steps = [
    [
      t('Fahrt eintragen', 'Enter your ride'),
      t('Richtung, Adresse und Zeit. Rückfahrt und Zwischenstopps kannst du gleich dazunehmen.', 'Direction, address and time. You can add a return trip and stops right away.'),
    ],
    [
      t('Preis sehen', 'See the price'),
      t('Der Fixpreis steht da, bevor du etwas abschickst. Er gilt fürs ganze Auto.', 'The fixed price is there before you send anything. It covers the whole car.'),
    ],
    [
      t('Anfrage schicken', 'Send your request'),
      t('Per WhatsApp. Sobald er dir zurückschreibt, ist die Fahrt fix.', 'On WhatsApp. Your ride is confirmed as soon as he writes back.'),
    ],
    [
      t('Einsteigen', 'Get in'),
      t(
        `Er holt dich an der Tür ab oder wartet bei der Airport Information. Nach der Landung sind ${site.airportWaitMinutes} Minuten Wartezeit dabei. Bezahlt wird am Ende.`,
        `He picks you up at your door or waits at the Airport Information desk. ${site.airportWaitMinutes} minutes of waiting after landing are included. You pay at the end.`,
      ),
    ],
  ];
  return (
    <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(([title, text], i) => (
        <li key={i} className="border-t-[5px] border-field pt-4">
          <h3 className="text-2xl">
            {i + 1}. {title}
          </h3>
          <p className="mt-2">{text}</p>
        </li>
      ))}
    </ol>
  );
}
