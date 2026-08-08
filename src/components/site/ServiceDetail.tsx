import { useState, useEffect } from 'react';
import { X, CheckCircle2, ExternalLink, MessageCircle, ChevronDown, HelpCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getIcon } from '@/lib/icon';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import type { Service, FAQItem, SettingsMap } from '@/lib/types';

interface ServiceDetailProps {
  service: Service | null;
  settings: SettingsMap;
  onClose: () => void;
}

export function ServiceDetail({ service, settings, onClose }: ServiceDetailProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loadingFaqs, setLoadingFaqs] = useState(false);

  useEffect(() => {
    if (!service) return;
    setLoadingFaqs(true);
    supabase
      .from('faqs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .then(({ data, error: err }) => {
        if (!err && data) setFaqs(data as FAQItem[]);
        setLoadingFaqs(false);
      });
  }, [service]);

  if (!service) return null;

  const Icon = getIcon(service.icon);
  const hasAffiliate = service.affiliate_url && service.affiliate_url.trim() !== '';
  const phone = settings.contact_phone ?? '';
  const whatsappHref = buildWhatsAppLink(
    phone || '966500000000',
    `مرحباً، أرغب في طلب خدمة: ${service.title} من منصة ZMiras`
  );

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 p-8 pb-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-md ring-1 ring-blue-200">
              <Icon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1 pt-1">
              <h2 className="text-2xl font-extrabold text-slate-900">{service.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{service.description}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-8 pt-6">
          {/* Features */}
          {service.features.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900">مميزات الخدمة</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {service.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {hasAffiliate ? (
              <a
                href={service.affiliate_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex-1"
              >
                ابدأ الآن
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex-1"
              >
                <MessageCircle className="h-4 w-4" />
                اطلب الخدمة عبر واتساب
              </a>
            )}
            <button
              onClick={() => {
                onClose();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-ghost flex-1"
            >
              تواصل معنا
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          {/* FAQ Section */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 ring-1 ring-blue-200">
                <HelpCircle className="h-4 w-4 text-blue-600" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">الأسئلة الشائعة حول هذه الخدمة</h3>
            </div>

            <div className="mt-4 space-y-2.5">
              {loadingFaqs ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : faqs.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                  لا توجد أسئلة شائعة منشورة حالياً.
                </p>
              ) : (
                faqs.map((f, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div
                      key={f.id}
                      className={`glass-card overflow-hidden transition-all duration-300 ${
                        isOpen ? 'border-blue-200 bg-blue-50/30' : ''
                      }`}
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-right"
                      >
                        <span className={`text-sm font-bold transition-colors ${isOpen ? 'text-blue-700' : 'text-slate-900'}`}>
                          {f.question}
                        </span>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                          isOpen ? 'rotate-180 bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </span>
                      </button>
                      <div className={`grid transition-all duration-400 ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden">
                          <p className="px-5 pb-4 text-sm leading-relaxed text-slate-500">{f.answer}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
