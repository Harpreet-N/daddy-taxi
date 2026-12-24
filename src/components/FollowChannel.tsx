import { Bell, MessageCircle } from 'lucide-react';
import { site } from '../config/site';
import { useLanguage } from '../lib/language';
import { whatsappUrl } from '../lib/messages';

/** Mit Kanal: abonnieren. Ohne Kanal: Papa direkt fragen. */
export function FollowChannel({ className = 'btn-main' }: { className?: string }) {
  const { t } = useLanguage();
  const channel = site.whatsappChannelUrl;
  const group = channel.startsWith('https://chat.whatsapp.com/');
  const Icon = channel ? Bell : MessageCircle;
  return (
    <a
      className={`btn ${className}`}
      href={channel || whatsappUrl('Hallo! Fährst du heute heim nach Deutsch-Wagram? Ich würde gern mitfahren.')}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {group
        ? t('WhatsApp-Gruppe beitreten', 'Join the WhatsApp group')
        : channel
        ? t('Heimfahrten auf WhatsApp abonnieren', 'Get ride alerts on WhatsApp')
        : t('Heute per WhatsApp nachfragen', 'Ask about today’s ride on WhatsApp')}
    </a>
  );
}
