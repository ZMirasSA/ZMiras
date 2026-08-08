import { useRef, useState, useCallback } from 'react';
import { CheckCircle2, ArrowLeft, ExternalLink, ChevronRight, ChevronLeft, MessageCircle, Info } from 'lucide-react';
import { useServices } from '@/hooks/useData';
import { getIcon } from '@/lib/icon';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import type { Service } from '@/lib/types';

interface ServicesProps {
  onSelectService?: (service: Service) => void;
  settings?: { contact_phone?: string } | null;
}

function ServiceCard({ s, onSelect, whatsappHref }: { s: Service; onSelect?: (s: Service) => void; whatsappHref: string }) {
  const Icon = getIcon(s.icon);
  const hasAffiliate = s.affiliate_url && s.affiliate_url.trim() !== '';

  return (
    <article className="group glass-card-hover relative w-[20rem] shrink-0 overflow-hidden sm:w-[22rem]">
      {s.image_url ? (
        <div className="relative h-40 overflow-hidden">
          <img
            src={s.image_url}
            alt={s.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
          <div className="absolute bottom-3 right-4 grid h-11 w-11 place-items-center rounded-2xl bg-white/80 shadow-md ring-1 ring-blue-200 backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
            <Icon className="h-5 w-5 text-blue-600" />
          </div>
        </div>
      ) : (
        <div className="relative h-28 overflow-hidden bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50">
          <div className="absolute inset-0 bg-grid opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
          <div className="absolute bottom-3 right-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 ring-1 ring-blue-200 transition-transform duration-500 group-hover:scale-110">
            <Icon className="h-7 w-7 text-blue-600" />
          </div>
        </div>
      )}

      <div className="p-6">
        <h3 className="text-lg font-bold text-slate-900">{s.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-2">{s.description}</p>

        <ul className="mt-4 space-y-2">
          {s.features.slice(0, 4).map((f) => (
            <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-500" />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex gap-2">
          <button
            onClick={() => onSelect?.(s)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-600 transition-all hover:bg-blue-100 hover:border-blue-300"
          >
            <Info className="h-3.5 w-3.5" />
            التفاصيل
          </button>
          {hasAffiliate ? (
            <a
              href={s.affiliate_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:shadow-lg hover:shadow-blue-500/35 hover:-translate-y-0.5"
            >
              ابدأ الآن
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:shadow-lg hover:shadow-blue-500/35 hover:-translate-y-0.5"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              اطلب الخدمة
            </a>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-300/20 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </article>
  );
}

export function Services({ onSelectService, settings }: ServicesProps) {
  const { services, loading } = useServices();
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const scrollByCards = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const cardWidth = 22 * 16 + 24; // ~22rem + gap
    track.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
  }, []);

  const phone = settings?.contact_phone ?? '';
  const whatsappHref = buildWhatsAppLink(
    phone || '966500000000',
    'مرحباً، أرغب في الاستفسار عن خدمات منصة ZMiras'
  );

  if (loading) {
    return (
      <section id="services" className="relative py-24">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <div className="section-eyebrow">خدماتنا</div>
            <h2 className="section-title mt-5">حلول رقمية متكاملة لأعمالك</h2>
          </div>
          <div className="mt-14 flex gap-6 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card h-80 w-[20rem] shrink-0 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="services" className="relative py-24">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow">خدماتنا</div>
          <h2 className="section-title mt-5">حلول رقمية متكاملة لأعمالك</h2>
          <p className="section-sub mx-auto">
            نقدم باقة شاملة من الخدمات الرقمية المصممة خصيصاً لمساعدة نشاطك التجاري على النمو والتوسع.
          </p>
        </div>
      </div>

      {/* Slider with manual nav arrows */}
      <div className="group relative mt-14 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-slate-50 to-transparent sm:w-32" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-slate-50 to-transparent sm:w-32" />

        {/* Right arrow */}
        <button
          onClick={() => scrollByCards(-1)}
          className="absolute right-4 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/80 text-blue-600 shadow-lg backdrop-blur-md transition-all hover:bg-blue-50 hover:scale-110 hover:shadow-blue-200/60"
          aria-label="السابق"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        {/* Left arrow */}
        <button
          onClick={() => scrollByCards(1)}
          className="absolute left-4 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/80 text-blue-600 shadow-lg backdrop-blur-md transition-all hover:bg-blue-50 hover:scale-110 hover:shadow-blue-200/60"
          aria-label="التالي"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto scroll-smooth px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {services.map((s) => (
            <ServiceCard key={s.id} s={s} onSelect={onSelectService} whatsappHref={whatsappHref} />
          ))}
        </div>
      </div>
    </section>
  );
}
