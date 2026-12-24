import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FaqItem } from '../lib/faq';
import { useLanguage } from '../lib/language';

/** Aufklappbare Fragen mit <details>: funktioniert per Tastatur, mit Screenreader und ohne JavaScript. */
export function FaqList({ items }: { items: FaqItem[] }) {
  const { path } = useLanguage();
  return (
    <div className="border-t-2 border-ink">
      {items.map((item) => (
        <details key={item.q} className="group border-b-2 border-line">
          <summary className="flex min-h-[3.75rem] cursor-pointer list-none items-center justify-between gap-4 py-3 font-sign text-xl font-bold leading-snug hover:text-field [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
          </summary>
          <div className="max-w-[42rem] pb-5">
            <p>{item.a}</p>
            {item.link && (
              <Link to={path(item.link.to)} className="mt-2 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
                {item.link.label}
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
