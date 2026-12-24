import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { districtName } from '../lib/districts';
import { useLanguage } from '../lib/language';
import { useDeparture } from '../lib/live';
import { formatTime, isToday } from '../lib/ride';
import { FollowChannel } from './FollowChannel';

export function DepartureBoard() {
  const { ride } = useDeparture();
  const { t, path } = useLanguage();
  if (!ride) return <FollowChannel className="btn-dark mt-5" />;
  const minutes = Math.ceil((ride.departsAt.getTime() - Date.now()) / 60000);
  const day = isToday(ride.departsAt) ? t('Heute', 'Today') : t('Morgen', 'Tomorrow');
  return (
    <section className="on-dark mt-5 rounded-lg bg-field p-5 text-spargel-light">
      <h2 className="text-2xl">{day} · {formatTime(ride.departsAt)} · {districtName(ride.district)}</h2>
      <p className="mt-1" role="status">
        {minutes > 0 ? t(`Abfahrt in ${minutes} Min.`, `Leaves in ${minutes} min`) : t('Fährt gerade los', 'Leaving now')}
        {' · '}
        {ride.seats === 0 ? t('Ausgebucht', 'Full') : ride.seats === 1 ? t('1 Platz frei', '1 seat left') :
          t(`${ride.seats} Plätze frei`, `${ride.seats} seats left`)}
      </p>
      {ride.seats > 0 && (
        <Link className="btn btn-main mt-3" to={path('ride') + '?fahrt=' + ride.id}>
          {t('Platz anfragen', 'Request a seat')} <ArrowRight aria-hidden="true" size={20} />
        </Link>
      )}
    </section>
  );
}
