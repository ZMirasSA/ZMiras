import { Sparkles, Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import type { SettingsMap } from '@/lib/types';
import { SecretFingerprint } from '@/components/site/SecretFingerprint';
import { buildWhatsAppLink } from '@/lib/whatsapp';

interface FooterProps {
  settings: SettingsMap;
  onUnlock: () => void;
}

const socialPlatforms = [
  {
    key: 'social_x',
    label: 'X (تويتر)',
    paths: ['M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'],
    hoverColor: 'hover:text-slate-900 hover:border-slate-300',
  },
  {
    key: 'social_facebook',
    label: 'فيسبوك',
    paths: ['M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z'],
    hoverColor: 'hover:text-[#1877F2] hover:border-[#1877F2]/30',
  },
  {
    key: 'social_youtube',
    label: 'يوتيوب',
    paths: ['M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],
    hoverColor: 'hover:text-[#FF0000] hover:border-[#FF0000]/30',
  },
  {
    key: 'social_instagram',
    label: 'إنستغرام',
    paths: [
      'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0z',
      'M12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z',
      'M6.406 5.155a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z',
    ],
    hoverColor: 'hover:text-[#E1306C] hover:border-[#E1306C]/30',
  },
  {
    key: 'social_linkedin',
    label: 'لينكدإن',
    paths: ['M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'],
    hoverColor: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/30',
  },
  {
    key: 'social_tiktok',
    label: 'تيك توك',
    paths: [
      'M12.525.02c1.31-.08 2.61-.01 3.91-.03.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.05 1.42-.5 2.83-1.3 4.01-1.24 1.79-3.31 2.93-5.44 2.86-1.83-.05-3.59-.84-4.85-2.16-1.37-1.43-2.05-3.5-1.79-5.48.31-2.31 1.93-4.4 4.12-5.27 1.47-.6 3.13-.57 4.69-.31.01 1.48-.01 2.97.01 4.45-.76-.25-1.62-.32-2.43-.11-1.34.35-2.43 1.56-2.5 2.97-.12 1.36.84 2.68 2.12 3.1 1.27.42 2.78-.05 3.59-1.16.32-.42.5-.93.51-1.46.04-2.59.01-5.18.02-7.77.01-3.33-.01-6.66.02-9.99z',
    ],
    hoverColor: 'hover:text-slate-900 hover:border-slate-300',
  },
];

function SocialIcon({ platform, url }: { platform: typeof socialPlatforms[number]; url: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={platform.label}
      className={`group grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 hover:bg-slate-50 hover:-translate-y-0.5 ${platform.hoverColor}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        {platform.paths.map((d, i) => <path key={i} d={d} />)}
      </svg>
    </a>
  );
}

export function Footer({ settings, onUnlock }: FooterProps) {
  const email = settings.contact_email ?? 'contact@zmiras.com';
  const phone = settings.contact_phone ?? '';
  const address = settings.contact_address ?? '';
  const about = settings.footer_about ?? '';

  const whatsappHref = buildWhatsAppLink(
    phone || '966500000000',
    'مرحباً، أرغب في الاستفسار عن خدمات منصة ZMiras'
  );

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const activeSocials = socialPlatforms.filter((p) => settings[p.key]);

  return (
    <footer id="contact" className="relative border-t border-slate-200 bg-white">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="container-x relative py-16">
        {/* CTA banner */}
        <div className="glass-card relative mb-16 overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blue-300/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-cyan-200/20 blur-3xl" />
          <div className="relative flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-right">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">جاهز لبدء رحلتك الرقمية؟</h3>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                تواصل معنا اليوم واحصل على استشارة مجانية لتحديد احتياجاتك الرقمية.
              </p>
            </div>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0 glow-sky">
              <MessageCircle className="h-4 w-4" />
              تواصل معنا الآن
            </a>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-lg shadow-blue-500/30">
                <Sparkles className="h-5 w-5 text-white" />
              </span>
              <span className="text-xl font-extrabold text-slate-900">
                Z<span className="text-gradient">Miras</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">{about}</p>

            {/* Social icons */}
            {activeSocials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {activeSocials.map((p) => (
                  <SocialIcon key={p.key} platform={p} url={settings[p.key]} />
                ))}
              </div>
            )}
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-bold text-slate-900">روابط سريعة</h4>
            <ul className="mt-4 space-y-2.5">
              {[
                { id: 'services', label: 'خدماتنا' },
                { id: 'portfolio', label: 'أعمالنا' },
                { id: 'why', label: 'لماذا تختارنا' },
                { id: 'about', label: 'من نحن' },
                { id: 'reviews', label: 'آراء العملاء' },
              ].map((l) => (
                <li key={l.id}>
                  <button onClick={() => go(l.id)} className="text-sm text-slate-500 transition-colors hover:text-blue-600">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-slate-900">تواصل معنا</h4>
            <ul className="mt-4 space-y-3">
              <li className="flex items-center gap-2.5 text-sm text-slate-500">
                <Mail className="h-4 w-4 text-blue-600" />
                <a href={`mailto:${email}`} className="transition-colors hover:text-blue-600">{email}</a>
              </li>
              {phone && (
                <li className="flex items-center gap-2.5 text-sm text-slate-500">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <span dir="ltr">{phone}</span>
                </li>
              )}
              {address && (
                <li className="flex items-center gap-2.5 text-sm text-slate-500">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  {address}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <p className="text-xs text-slate-400">© {new Date().getFullYear()} ZMiras. جميع الحقوق محفوظة.</p>
            {/* Secret admin access — subtle fingerprint in footer */}
            <SecretFingerprint onUnlock={onUnlock} />
          </div>
          <p className="text-xs text-slate-400">zmiras.com</p>
        </div>
      </div>
    </footer>
  );
}
