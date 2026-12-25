import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { districtName } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { useDeparture } from '../lib/live';
import { formatTime, isToday } from '../lib/ride';

export function DepartureBoard() {
  const { ride } = useDeparture();
  const { t, path } = useLanguage();
  if (!ride) return null;
  const minutes = Math.ceil((ride.departsAt.getTime() - Date.now()) / 60000);
  const day = isToday(ride.departsAt) ? t('Heute', 'Today') : t('Morgen', 'Tomorrow');
  return (
    <section className="on-dark mt-5 rounded-lg bg-field p-5 text-spargel-light">
      <h2 className="text-2xl">{day} · {formatTime(ride.departsAt)} · {districtName(ride.district)} → Deutsch-Wagram</h2>
      <p className="mt-1" role="status">
        {minutes > 0 ? t(`Abfahrt in ${minutes} Min.`, `Leaves in ${minutes} min`) : t('Fährt gerade los', 'Leaving now')}
        {' · '}
        {ride.seats === 0 ? t('Schon vergeben', 'Already taken') : t('Auto ist frei', 'Car is free')}
      </p>
      {ride.seats > 0 && (
        <Link className="btn btn-main mt-3" to={path('ride') + '?fahrt=' + ride.id}>
          {t('Fahrt anfragen', 'Request this ride')} <ArrowRight aria-hidden="true" size={20} />
        </Link>
      )}
    </section>
  );
}
