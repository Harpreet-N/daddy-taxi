import { Bell } from 'lucide-react';
import { site } from '../config/site';
import { useLanguage } from '../lib/language';
import { whatsappUrl } from '../lib/messages';

/** Mit Kanal: abonnieren. Ohne Kanal: Papa direkt fragen. */
export function FollowChannel({ className = 'btn-main' }: { className?: string }) {
  const { t } = useLanguage();
  const channel = site.whatsappChannelUrl;
  return (
    <a
      className={`btn ${className}`}
      href={channel || whatsappUrl('Hallo! Fährst du heute heim nach Deutsch-Wagram? Ich würde gern mitfahren.')}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Bell className="h-5 w-5 shrink-0" aria-hidden="true" />
      {channel
        ? t('WhatsApp-Kanal abonnieren', 'Follow the WhatsApp channel')
        : t('Fragen, wann er heimfährt', 'Ask when he drives home')}
    </a>
  );
}
