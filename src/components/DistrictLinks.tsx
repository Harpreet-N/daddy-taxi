import { Link } from 'react-router-dom';
import { DISTRICTS, districtName } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { airportPrice } from '../lib/prices';
import { districtPath } from '../lib/routes';

export function DistrictLinks({ numbers = DISTRICTS.map((d) => d.nr) }: { numbers?: number[] }) {
  const { language, euro } = useLanguage();
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {numbers.map((nr) => (
        <li key={nr} className="border-b-2 border-line">
          <Link to={districtPath(nr, language)} className="group flex min-h-[3.25rem] items-center justify-between gap-4 py-2">
            <span className="font-semibold underline-offset-4 group-hover:underline">
              {nr}. {districtName(nr)}
            </span>
            <span className="shrink-0 font-sign text-xl font-bold tabular-nums">{euro(airportPrice(nr))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
