import { site } from '../config/site';
import { useLanguage } from '../lib/language';

export default function Imprint() {
  const { t } = useLanguage();
  const { brand, legal, phone } = site;
  const open = t('[wird noch ergänzt]', '[to be added]');
  const rows = [
    [t('Unternehmer', 'Business owner'), legal.name ? `${legal.name} (${brand})` : open],
    [t('Anschrift', 'Address'), legal.address || open],
    [t('Telefon', 'Phone'), phone || open],
    ['E-Mail', legal.email || open],
    [t('UID-Nummer', 'VAT number'), legal.uid],
    [t('Gewerbebehörde', 'Trade authority'), legal.authority],
    [t('GISA-Zahl', 'Trade register (GISA) number'), legal.gisa],
    [t('Unternehmensgegenstand', 'Line of business'), t('Personenbeförderung mit Pkw (Taxi)', 'Passenger transport by car (taxi)')],
    [
      t('Kammer', 'Chamber'),
      t(
        'Mitglied der Wirtschaftskammer Wien, Fachgruppe Beförderungsgewerbe mit Personenkraftwagen',
        'Member of the Vienna Economic Chamber, section for passenger transport by car',
      ),
    ],
    [
      t('Rechtsvorschriften', 'Applicable law'),
      t(
        'Gewerbeordnung und Gelegenheitsverkehrs-Gesetz, abrufbar unter ris.bka.gv.at',
        'Austrian Trade Act (Gewerbeordnung) and Gelegenheitsverkehrs-Gesetz, available at ris.bka.gv.at',
      ),
    ],
    [
      t('Offenlegung nach § 25 Mediengesetz', 'Disclosure under § 25 of the Austrian Media Act'),
      t(
        `Medieninhaber ist ${legal.name}, Wien. Die Website informiert über das eigene Taxiangebot.`,
        `The media owner is ${legal.name}, Vienna. This website provides information about his own taxi service.`,
      ),
    ],
  ].filter(([, value]) => value);
  return (
    <div className="wrap max-w-[52rem] py-10 sm:py-14">
      <h1>{t('Impressum', 'Legal notice')}</h1>
      <dl className="mt-8 border-t-2 border-ink">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 border-b-2 border-line py-4 sm:grid-cols-[15rem_1fr]">
            <dt className="font-semibold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
