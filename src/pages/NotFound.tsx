import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/language';

export default function NotFound() {
  const { t, path } = useLanguage();
  return (
    <div className="wrap py-20">
      <h1>{t('Hier fährt er nicht hin', 'He does not go here')}</h1>
      <p className="mt-4 text-xl">{t('Diese Seite gibt es nicht.', 'This page does not exist.')}</p>
      <Link to={path('home')} className="btn btn-dark mt-8">
        {t('Zur Startseite', 'To the home page')}
      </Link>
    </div>
  );
}
