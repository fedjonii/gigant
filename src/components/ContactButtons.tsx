import { site, whatsappMessage } from '@/lib/site';
import { Mail, Phone, Viber, WhatsApp } from './icons';

/** Direct contact row: phone, WhatsApp, Viber, e-mail. */
export default function ContactButtons({ message, dark = false }: { message?: string; dark?: boolean }) {
  const cls = dark
    ? 'border-white/30 text-white hover:bg-white hover:text-ink'
    : 'border-black/20 text-ink hover:bg-ink hover:text-white hover:border-ink';
  const items = [
    { label: 'Pozovite', href: site.phoneHref, Icon: Phone },
    { label: 'WhatsApp', href: message ? whatsappMessage(message) : site.whatsapp, Icon: WhatsApp, ext: true },
    { label: 'Viber', href: site.viber, Icon: Viber },
    { label: 'Email', href: `${site.emailHref}${message ? `?subject=${encodeURIComponent(message)}` : ''}`, Icon: Mail },
  ];
  return (
    <div className="grid grid-cols-2 gap-[1rem] md:gap-[0.6rem]">
      {items.map(({ label, href, Icon, ext }) => (
        <a
          key={label}
          href={href}
          {...(ext ? { target: '_blank', rel: 'noopener' } : {})}
          className={`flex h-[5rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] md:gap-[0.5rem] rounded-pill border text-[1.5rem] md:text-13 font-medium transition-colors ${cls}`}
        >
          <Icon className="size-[1.8rem] md:size-[1.05rem]" />
          {label}
        </a>
      ))}
    </div>
  );
}
