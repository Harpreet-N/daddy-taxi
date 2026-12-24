import type { Language } from './routes';

interface Guide {
  /** Gegenden mit einem Tipp zur Abholung */
  areas: [name: string, tip: string][];
  /** Ehrlicher Vergleich mit den Öffis */
  transit: string;
}

/**
 * Ausführliche Texte. Nur Bezirke mit einem Eintrag hier kommen in den Google-Index,
 * die übrigen Seiten ähneln einander zu sehr. Für einen weiteren Bezirk einfach einen Eintrag ergänzen.
 */
export const DISTRICT_GUIDE: Partial<Record<number, Record<Language, Guide>>> = {
  10: {
    de: {
      areas: [
        ['Hauptbahnhof und Sonnwendviertel', 'Rund um den Bahnhof ist Halten schwierig. Einfacher ist eine Adresse im Sonnwendviertel, ein paar Schritte vom Ausgang entfernt.'],
        ['Keplerplatz und Reumannplatz', 'Die Favoritenstraße ist hier Fußgängerzone. Nenn ihm eine Seitengasse, dann steht er näher bei dir.'],
        ['Wienerberg und Triester Straße', 'Von den Türmen und der Klinik Favoriten bist du schnell auf der Stadtautobahn. Schreib den Eingang dazu, die Gebäude sind groß.'],
        ['Oberlaa', 'Ganz im Süden bei der Therme Wien. Vor der Haustür ist hier meistens Platz.'],
      ],
      transit: 'Vom Hauptbahnhof fahren Züge direkt zum Flughafen. Wohnst du gleich daneben und reist mit wenig Gepäck, ist das günstiger. Das Auto zahlt sich aus, wenn du von Oberlaa oder vom Wienerberg startest, Koffer hast oder zu dritt unterwegs bist.',
    },
    en: {
      areas: [
        ['Hauptbahnhof and Sonnwendviertel', 'Stopping right by the station is difficult. An address in the Sonnwendviertel, a few steps from the exit, is easier.'],
        ['Keplerplatz and Reumannplatz', 'Favoritenstraße is a pedestrian zone here. Give him a side street and he can park closer to you.'],
        ['Wienerberg and Triester Straße', 'The towers and Klinik Favoriten are close to the city motorway. The buildings are large, so tell him which entrance.'],
        ['Oberlaa', 'In the far south near Therme Wien. There is usually space right outside your door.'],
      ],
      transit: 'Direct trains run from Hauptbahnhof to the airport. If you live next to it and travel light, that is cheaper. The car pays off if you start in Oberlaa or Wienerberg, have suitcases or travel as three.',
    },
  },
  12: {
    de: {
      areas: [
        ['Bahnhof Meidling und Schedifkaplatz', 'Der Schedifkaplatz ist ein guter Treffpunkt für die Heimfahrt: U6 und Züge sind gleich da, und man findet sich schnell.'],
        ['Meidlinger Hauptstraße und Markt', 'Ein Teil der Straße ist Fußgängerzone. Gib am besten eine Seitengasse an.'],
        ['Gaudenzdorf', 'Zwischen Gürtel und Wienfluss. Am Gürtel selbst kann er schlecht stehen bleiben, in den Gassen dahinter schon.'],
        ['Hetzendorf und Altmannsdorf', 'Rund um das Schloss Hetzendorf und Am Schöpfwerk ist es ruhiger. Er kommt direkt vor die Tür.'],
      ],
      transit: 'Mit dem Zug geht es ab Meidling meist über den Hauptbahnhof zum Flughafen. Allein mit Handgepäck ist das günstiger. Mit Koffern, zu dritt oder ganz früh am Morgen ist das Auto angenehmer.',
    },
    en: {
      areas: [
        ['Meidling station and Schedifkaplatz', 'Schedifkaplatz is a good meeting point for the ride home: the U6 and trains are right there, and it is easy to find each other.'],
        ['Meidlinger Hauptstraße and market', 'Part of the street is a pedestrian zone. A side street works best.'],
        ['Gaudenzdorf', 'Between the Gürtel and the Wien river. He can hardly stop on the Gürtel itself, but the streets behind it are fine.'],
        ['Hetzendorf and Altmannsdorf', 'It is quieter around Schloss Hetzendorf and Am Schöpfwerk. He comes right to your door.'],
      ],
      transit: 'By train you usually go from Meidling via Hauptbahnhof to the airport. Alone with hand luggage, that is cheaper. With suitcases, as three or very early in the morning, the car is more comfortable.',
    },
  },
  15: {
    de: {
      areas: [
        ['Westbahnhof', 'Vor dem Bahnhof ist viel los. Schreib ihm, auf welcher Seite du stehst, Gürtel oder Felberstraße.'],
        ['Wiener Stadthalle', 'Nach Konzerten staut es sich. Geh ein, zwei Gassen weiter, dann kommt ihr schneller weg.'],
        ['Schwendermarkt und Mariahilfer Straße', 'Die äußere Mariahilfer Straße ist befahrbar. Eine Hausnummer reicht als Treffpunkt.'],
        ['Reindorfgasse und Sechshaus', 'Enge Gassen zwischen Mariahilfer Straße und Wienfluss. Eine Ecke ist oft besser als die Haustür.'],
      ],
      transit: 'Vom Westbahnhof fährt kein Zug direkt zum Flughafen, du musst umsteigen. Mit großem Koffer ist das mühsam. Genau hier spart dir das Auto am meisten Schlepperei.',
    },
    en: {
      areas: [
        ['Westbahnhof', 'It is busy in front of the station. Tell him which side you are on, Gürtel or Felberstraße.'],
        ['Wiener Stadthalle', 'Traffic builds up after concerts. Walk a street or two further and you will get away faster.'],
        ['Schwendermarkt and Mariahilfer Straße', 'Cars can use the outer Mariahilfer Straße. A house number is all he needs.'],
        ['Reindorfgasse and Sechshaus', 'Narrow streets between Mariahilfer Straße and the Wien river. A corner is often better than the front door.'],
      ],
      transit: 'No train runs directly from Westbahnhof to the airport, so you have to change. That is tiring with a big suitcase, and it is where the car helps most.',
    },
  },
  21: {
    de: {
      areas: [
        ['Bahnhof Floridsdorf und Am Spitz', 'Hier treffen sich U6, S-Bahn und viele Straßenbahnen. Für die Heimfahrt ist das einer der einfachsten Punkte zum Einsteigen.'],
        ['Leopoldau und Großfeldsiedlung', 'Die U1 endet in Leopoldau. Von dort ist es nicht mehr weit nach Deutsch-Wagram.'],
        ['Brünner Straße und Klinik Floridsdorf', 'Bei der Klinik bitte den Eingang dazuschreiben. Nach einem Besuch oder Dienst holt er dich auch dort.'],
        ['Stammersdorf', 'Nach dem Heurigen musst du nicht mehr fahren. In den schmalen Gassen trefft ihr euch am besten an einer Ecke.'],
      ],
      transit: 'Normalerweise fährt die S7 von Floridsdorf direkt zum Flughafen. Bis Ende Oktober 2027 tut sie das wegen der Stammstreckensperre nicht. Mit Öffis musst du also umsteigen, mit dem Auto nicht.',
    },
    en: {
      areas: [
        ['Floridsdorf station and Am Spitz', 'The U6, S-Bahn and many trams meet here. It is one of the easiest places to get in for the ride home.'],
        ['Leopoldau and Großfeldsiedlung', 'The U1 ends at Leopoldau. From there it is not far to Deutsch-Wagram.'],
        ['Brünner Straße and Klinik Floridsdorf', 'Please tell him which entrance of the hospital. He can pick you up there after a visit or a shift.'],
        ['Stammersdorf', 'After an evening at the wine taverns you do not have to drive. The lanes are narrow, so a corner is the best place to meet.'],
      ],
      transit: 'The S7 normally runs from Floridsdorf straight to the airport. Because of the main line closure it does not until the end of October 2027. By public transport you have to change, by car you do not.',
    },
  },
  22: {
    de: {
      areas: [
        ['Kagran und Donau Zentrum', 'Direkt an der U1 und an seinem Heimweg. Wer hier einsteigt, macht ihm keinen Umweg.'],
        ['UNO-City und Kaisermühlen', 'Rund um das Vienna International Centre gibt es Sperren und Kontrollen. Trefft euch lieber bei der U1.'],
        ['Seestadt Aspern', 'Teile der Seestadt sind autofrei. Nenn ihm eine Straße am Rand oder die U2-Station.'],
        ['Süßenbrunn', 'Das letzte Stück Wien vor Deutsch-Wagram. Hier fährt er auf dem Heimweg praktisch vorbei.'],
      ],
      transit: 'Mit Öffis fährst du von der Donaustadt meist zuerst in die Stadt hinein und dann wieder hinaus zum Flughafen. Mit dem Auto geht es ohne den Umweg durchs Zentrum.',
    },
    en: {
      areas: [
        ['Kagran and Donau Zentrum', 'Right on the U1 and on his way home. If you get in here, he makes no detour.'],
        ['UNO-City and Kaisermühlen', 'There are barriers and checks around the Vienna International Centre. Meeting at the U1 is easier.'],
        ['Seestadt Aspern', 'Parts of Seestadt are car-free. Give him a street on the edge or the U2 station.'],
        ['Süßenbrunn', 'The last bit of Vienna before Deutsch-Wagram. He practically drives past on his way home.'],
      ],
      transit: 'By public transport you usually travel from Donaustadt into the city first and then out again to the airport. By car you skip the detour through the centre.',
    },
  },
};
