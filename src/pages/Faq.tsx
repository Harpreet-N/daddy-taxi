import { Link } from 'react-router-dom';
import { FaqList } from '../components/FaqList';
import { FAQ } from '../lib/faq';
import { useLanguage } from '../lib/language';

export default function Faq() {
  const { t, language, path } = useLanguage();
  return (
    <>
      <div className="bg-spargel">
        <div className="wrap pb-10 pt-8 sm:pb-14 sm:pt-12">
          <h1>{t('Fragen und Antworten', 'Questions and answers')}</h1>
          <p className="mt-4 max-w-[38rem] text-xl leading-normal">
            {t('Alles zu Flughafenfahrt und Heimfahrt, kurz beantwortet.', 'Everything about the airport ride and the ride home, answered briefly.')}
          </p>
        </div>
      </div>
      <div className="wrap grid gap-12 py-12 sm:py-16">
        {FAQ[language].map((group) => (
          <section key={group.title} className="grid gap-4 lg:grid-cols-[18rem_1fr] lg:gap-14">
            <h2 className="text-3xl">{group.title}</h2>
            <FaqList items={group.items} />
          </section>
        ))}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to={path('airport')} className="btn btn-main">
            {t('Flughafenfahrt anfragen', 'Request an airport ride')}
          </Link>
          <Link to={path('ride')} className="btn btn-line">
            {t('Zur Heimfahrt', 'See the ride home')}
          </Link>
        </div>
      </div>
    </>
  );
}
