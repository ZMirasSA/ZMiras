import { Megaphone, Tag, ArrowLeft } from 'lucide-react';
import { useAds } from '@/hooks/useData';
import type { AdItem, SettingsMap } from '@/lib/types';

const colorMap: Record<string, { text: string; accent: string; chip: string }> = {
  sky: { text: 'text-blue-700', accent: 'text-blue-600', chip: 'bg-blue-50 border-blue-200' },
  amber: { text: 'text-amber-700', accent: 'text-amber-600', chip: 'bg-amber-50 border-amber-200' },
  emerald: { text: 'text-emerald-700', accent: 'text-emerald-600', chip: 'bg-emerald-50 border-emerald-200' },
  rose: { text: 'text-rose-700', accent: 'text-rose-600', chip: 'bg-rose-50 border-rose-200' },
  violet: { text: 'text-violet-700', accent: 'text-violet-600', chip: 'bg-violet-50 border-violet-200' },
};

function getColor(c: string) {
  return colorMap[c] ?? colorMap.sky;
}

function buildWhatsAppLink(ad: AdItem, phone: string): string {
  const parts = [`*${ad.title}*`, ad.content];
  if (ad.price_old || ad.price_new) {
    const priceParts: string[] = [];
    if (ad.price_old) priceParts.push(`السعر القديم: ${ad.price_old}`);
    if (ad.price_new) priceParts.push(`السعر الجديد: ${ad.price_new}`);
    parts.push(priceParts.join(' | '));
  }
  parts.push('— أرغب بالاستفسار عن هذا العرض من منصة ZMiras');
  const msg = encodeURIComponent(parts.join('\n'));
  return `https://wa.me/${phone}?text=${msg}`;
}

function AdChip({ ad, phone }: { ad: AdItem; phone: string }) {
  const c = getColor(ad.bg_color);
  const hasPrice = ad.price_old || ad.price_new;
  const href = buildWhatsAppLink(ad, phone);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex shrink-0 items-center gap-3 rounded-full border border-slate-200 bg-white px-5 py-2.5 shadow-sm transition-all duration-300 hover:border-blue-300 hover:shadow-md hover:shadow-blue-200/50"
    >
      <span className={`text-sm font-extrabold ${c.text}`}>{ad.title}</span>
      <span className="hidden text-xs text-slate-500 sm:inline">{ad.content}</span>
      {hasPrice && (
        <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${c.chip}`}>
          <Tag className={`h-3 w-3 ${c.accent}`} />
          {ad.price_old && <span className="text-xs text-slate-400 line-through">{ad.price_old}</span>}
          {ad.price_new && <span className={`text-xs font-bold ${c.text}`}>{ad.price_new}</span>}
        </span>
      )}
      <ArrowLeft className={`h-3.5 w-3.5 ${c.accent} opacity-50 transition-opacity group-hover:opacity-100`} />
    </a>
  );
}

interface HeroTickerProps {
  settings: SettingsMap;
}

export function HeroTicker({ settings }: HeroTickerProps) {
  const { ads, loading } = useAds();
  const rawPhone = (settings.contact_phone ?? '').replace(/[^0-9]/g, '') || '966500000000';

  if (loading || ads.length === 0) return null;

  const loopedAds = [...ads, ...ads, ...ads, ...ads];

  return (
    <div className="relative mx-auto mt-8 w-full max-w-4xl animate-fade-up" style={{ animationDelay: '0.2s' }}>
      <div className="pointer-events-none absolute -inset-2 rounded-2xl bg-gradient-to-r from-blue-300/20 via-cyan-200/15 to-blue-300/20 blur-2xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-lg shadow-slate-200/50 backdrop-blur-xl">
        {/* Edge fades */}
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-white to-transparent" />

        <div className="flex items-center gap-3 py-3">
          {/* Static label */}
          <div className="z-10 flex shrink-0 items-center gap-2 bg-gradient-to-l from-blue-50 to-transparent pr-4 pl-5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-100 text-blue-600">
              <Megaphone className="h-4 w-4" />
            </span>
            <span className="text-xs font-extrabold text-blue-700">عروضنا الحصرية</span>
          </div>

          {/* Marquee track */}
          <div className="relative flex-1 overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-3">
              {loopedAds.map((ad, i) => (
                <AdChip key={`${ad.id}-${i}`} ad={ad} phone={rawPhone} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
