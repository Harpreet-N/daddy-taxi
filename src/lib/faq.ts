import { site } from '../config/site';
import { TOWNS } from './districts';
import { airportHours, offerHours } from './prices';
import type { Language, RouteKey } from './routes';

export interface FaqItem {
  q: string;
  a: string;
  link?: { to: RouteKey; label: string };
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

const { airportPrice: fare, eveningOffer: offer, car, stopPrice, returnDiscountPerRide: off, airportWaitMinutes: wait } = site;
const { airportMinNoticeHours: notice, freeCancelHours: cancel } = site;

const townPrices = TOWNS.map((town) => ({ de: ` Ab ${town.name}: ${town.price} €.`, en: ` From ${town.name}: €${town.price}.` }));
/** „Deutsch-Wagram, Strasshof oder Groß-Enzersdorf“ */
export const outside = (or: string) => ['Deutsch-Wagram', ...TOWNS.map((town) => town.name)].join(', ').replace(/, ([^,]*)$/, ` ${or} $1`);

/** Alle Fragen, einmal pro Sprache. Preise und Fristen kommen aus site.json. */
export const FAQ: Record<Language, FaqGroup[]> = {
  de: [
    {
      title: 'Preis und Bezahlung',
      items: [
        {
          q: 'Was kostet die Fahrt zum Flughafen Wien?',
          a: `${fare.inner} € aus den Bezirken 1 bis 11 und 20, ${fare.outer} € aus allen anderen. Ab Deutsch-Wagram sind es ${fare.deutschWagram} €.${townPrices.map((p) => p.de).join('')} Das gilt fürs ganze Auto und in beide Richtungen.`,
          link: { to: 'districts', label: 'Preise für alle Bezirke' },
        },
        {
          q: 'Kommt noch etwas dazu?',
          a: `Nur bei Zwischenstopps (je ${stopPrice} €, bei großen Umwegen mehr) und wenn er nach der Landung länger als ${wait} Minuten auf dich wartet. Beides sagt er dir vorher. Stau oder ein verspäteter Flug ändern den Preis nicht.`,
        },
        {
          q: 'Ist es günstiger, wenn ich die Rückfahrt gleich mitbuche?',
          a: `Ja. Du sparst ${off} € pro Strecke, also ${off * 2} € insgesamt.`,
        },
        {
          q: 'Wie bezahle ich?',
          a: 'Bar oder mit Karte, direkt beim Fahrer nach der Fahrt. Du wählst das schon bei der Anfrage aus. Eine Anzahlung gibt es nicht.',
        },
      ],
    },
    {
      title: 'Anfragen und ändern',
      items: [
        {
          q: 'Wann ist meine Fahrt fix?',
          a: 'Sobald der Fahrer dir zurückschreibt. Es gibt nur ein Auto, deshalb schaut er zuerst, ob er zu deiner Zeit frei ist.',
        },
        {
          q: 'Wie früh soll ich anfragen?',
          a: `Am besten ein bis zwei Tage vorher. Online geht es bis ${notice} Stunden vor der Fahrt, danach ruf bitte an.`,
        },
        {
          q: 'Kann ich absagen oder etwas ändern?',
          a: `Ja, bis ${cancel} Stunden vor der Fahrt kostenlos. Schreib ihm einfach im selben Chat. Wenn es kurzfristiger ist, ruf bitte an.`,
        },
        {
          q: 'Kann ich unterwegs noch jemanden abholen?',
          a: `Ja, bis zu drei Zwischenstopps in Wien, je ${stopPrice} €. Trag die Adressen gleich in der Anfrage ein. Ist ein Stopp ein großer Umweg, nennt er dir den Preis, bevor er zusagt.`,
        },
        {
          q: 'Wann fährt er zum Flughafen?',
          a: `Von ${airportHours.de}. Entscheidend ist, wann er dich abholt oder wann du landest. In der Nacht fährt er nicht.`,
        },
      ],
    },
    {
      title: 'Am Flughafen',
      items: [
        {
          q: 'Wo treffe ich den Fahrer nach der Landung?',
          a: 'In der Ankunftshalle bei der Airport Information. Findet ihr euch nicht gleich, ruft ihr euch kurz zusammen.',
        },
        {
          q: 'Was ist, wenn mein Flug Verspätung hat?',
          a: `Er schaut mit deiner Flugnummer nach, wann du wirklich landest. Ab dann sind ${wait} Minuten Wartezeit im Preis dabei. Brauchst du länger, melde dich kurz bei ihm. Weiteres Warten kostet extra, und er sagt dir vorher, wie viel.`,
        },
      ],
    },
    {
      title: 'Das Auto',
      items: [
        {
          q: 'Wie viele Leute und Koffer passen hinein?',
          a: `${car.seats} Personen und ${car.cases} Koffer. Das Auto ist ein ${car.name}. Bei Skiern, Kinderwagen oder Hund schreib es bitte in die Notiz.`,
        },
        {
          q: 'Gibt es einen Kindersitz?',
          a: 'Nein, im Auto ist keiner. Du kannst deinen eigenen mitbringen. Schreib es dazu, dann plant er Zeit für den Einbau ein.',
        },
      ],
    },
    {
      title: 'Heimfahrt nach Deutsch-Wagram',
      items: [
        {
          q: 'Was ist das Feierabend-Angebot?',
          a: `Von ${offerHours.de} fährst du von Wien nach Deutsch-Wagram zum Sonderpreis: ${offer.near} € ab dem 20., 21. und 22. Bezirk, ${offer.far} € ab allen anderen. Das gilt fürs ganze Auto, nicht pro Person.`,
          link: { to: 'ride', label: 'Feierabend-Fahrt anfragen' },
        },
        {
          q: 'Warum ist das günstiger?',
          a: 'Weil er in Deutsch-Wagram wohnt und nach der Schicht ohnehin heimfährt. Mit dir im Auto fährt er nicht leer.',
        },
        {
          q: 'Kann ich auch zu einer anderen Zeit nach Deutsch-Wagram fahren?',
          a: 'Frag ihn kurz per WhatsApp. Wenn er gerade heimfährt, nimmt er dich gern mit.',
        },
        {
          q: 'Fährt er auch andere Strecken?',
          a: `Nein. Er fährt zwischen dem Flughafen und Wien, ${outside('oder')}, und am Abend von Wien nach Deutsch-Wagram.`,
        },
      ],
    },
  ],
  en: [
    {
      title: 'Price and payment',
      items: [
        {
          q: 'How much is the ride to Vienna Airport?',
          a: `€${fare.inner} from districts 1 to 11 and 20, €${fare.outer} from all others. From Deutsch-Wagram it is €${fare.deutschWagram}.${townPrices.map((p) => p.en).join('')} That covers the whole car and applies in both directions.`,
          link: { to: 'districts', label: 'Prices for all districts' },
        },
        {
          q: 'Are there any extras?',
          a: `Only for stops on the way (€${stopPrice} each, more for a big detour) and if he waits longer than ${wait} minutes for you after landing. He tells you both beforehand. Traffic or a delayed flight do not change the price.`,
        },
        {
          q: 'Is it cheaper to book the return trip as well?',
          a: `Yes. You save €${off} each way, so €${off * 2} in total.`,
        },
        {
          q: 'How do I pay?',
          a: 'In cash or by card, directly to the driver after the ride. You choose when you send your request. There is no deposit.',
        },
      ],
    },
    {
      title: 'Requests and changes',
      items: [
        {
          q: 'When is my ride confirmed?',
          a: 'As soon as the driver writes back. There is only one car, so he first checks that he is free at your time.',
        },
        {
          q: 'How early should I ask?',
          a: `Ideally one or two days ahead. Online requests work until ${notice} hours before the ride. After that, please call.`,
        },
        {
          q: 'Can I cancel or change something?',
          a: `Yes, free of charge until ${cancel} hours before the ride. Just write to him in the same chat. If it is closer than that, please call.`,
        },
        {
          q: 'Can we pick someone up on the way?',
          a: `Yes, up to three stops within Vienna at €${stopPrice} each. Add the addresses to your request. If a stop is a big detour, he tells you the price before he confirms.`,
        },
        {
          q: 'When does he drive to the airport?',
          a: `From ${airportHours.en}. What counts is when he picks you up or when you land. He does not drive at night.`,
        },
      ],
    },
    {
      title: 'At the airport',
      items: [
        {
          q: 'Where do I meet the driver after landing?',
          a: 'In the arrivals hall at the Airport Information desk. If you do not spot each other straight away, give him a quick call.',
        },
        {
          q: 'What if my flight is delayed?',
          a: `He uses your flight number to check when you actually land. From then on, ${wait} minutes of waiting are included. If you need longer, let him know. Further waiting costs extra, and he tells you how much beforehand.`,
        },
      ],
    },
    {
      title: 'The car',
      items: [
        {
          q: 'How many people and suitcases fit?',
          a: `${car.seats} people and ${car.cases} suitcases. The car is a ${car.name}. If you are bringing skis, a pushchair or a dog, please say so in the note.`,
        },
        {
          q: 'Is there a child seat?',
          a: 'No, there is none in the car. You are welcome to bring your own. Mention it so he can allow time to fit it.',
        },
      ],
    },
    {
      title: 'Ride home to Deutsch-Wagram',
      items: [
        {
          q: 'What is the after-work offer?',
          a: `From ${offerHours.en} you travel from Vienna to Deutsch-Wagram at a special price: €${offer.near} from districts 20, 21 and 22, €${offer.far} from all others. That covers the whole car, not each person.`,
          link: { to: 'ride', label: 'Request an after-work ride' },
        },
        {
          q: 'Why is it cheaper?',
          a: 'Because he lives in Deutsch-Wagram and drives home after his shift anyway. With you on board, he is not driving empty.',
        },
        {
          q: 'Can I go to Deutsch-Wagram at another time?',
          a: 'Send him a quick WhatsApp. If he is heading home, he will gladly take you along.',
        },
        {
          q: 'Does he drive anywhere else?',
          a: `No. He drives between the airport and Vienna, ${outside('or')}, and in the evening from Vienna home to Deutsch-Wagram.`,
        },
      ],
    },
  ],
};

/** Kurzfassung für die Startseite: je eine Frage zu Preis, Buchung, Flughafen und Kindersitz. */
export const topQuestions = (language: Language): FaqItem[] => {
  const groups = FAQ[language];
  return [groups[0].items[0], groups[1].items[0], groups[2].items[1], groups[3].items[1]];
};
