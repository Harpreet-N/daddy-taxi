import { districtName } from '../lib/districts';

/** Linienplan wie in der S-Bahn: Start, Strecke, Ziel. */
export function RouteLine({ district, dark = false }: { district: number; dark?: boolean }) {
  const stops = [
    districtName(district),
    ...(district === 21 || district === 22 ? [] : ['Donaustadt']),
    'Süßenbrunn',
    'Deutsch-Wagram',
  ];
  return (
    <ol className="relative flex flex-col gap-4 sm:flex-row sm:gap-0">
      {stops.map((stop, i) => {
        const last = i === stops.length - 1;
        return (
          <li key={stop} className={`relative flex items-center gap-4 sm:block sm:pt-9 ${last ? '' : 'sm:flex-1'}`}>
            {!last && (
              <span className="absolute left-[9px] top-1/2 h-[calc(100%+1rem)] w-[5px] bg-carrot sm:left-3 sm:top-[9px] sm:h-[5px] sm:w-full" />
            )}
            <span
              className={`relative z-[1] h-[23px] w-[23px] shrink-0 rounded-full border-[5px] border-carrot sm:absolute sm:left-0 sm:top-0 ${
                last ? 'bg-carrot' : dark ? 'bg-field' : 'bg-white'
              }`}
            />
            <span className={`block font-sign text-lg leading-tight sm:pr-3 ${i === 0 || last ? 'font-bold' : 'font-semibold opacity-80'}`}>
              {stop}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
