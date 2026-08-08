import { CheckCircle2, Sparkles, Target, Users } from 'lucide-react';
import type { SettingsMap } from '@/lib/types';

export function About({ settings }: { settings: SettingsMap }) {
  const title = settings.about_title ?? 'من نحن';
  const subtitle = settings.about_subtitle ?? '';
  const text = settings.about_text ?? '';

  const points = [
    { icon: Sparkles, label: 'رؤية واضحة', value: 'أن نكون الشريك الرقمي الأول للشركات في المنطقة.' },
    { icon: Target, label: 'رسالتنا', value: 'تمكين الشركات من النمو الرقمي عبر حلول عملية ومبتكرة.' },
    { icon: Users, label: 'فريقنا', value: 'نخبة من المتخصصين في التسويق والتطوير والإدارة الرقمية.' },
  ];

  return (
    <section id="about" className="relative py-24">
      <div className="container-x">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Text */}
          <div>
            <div className="section-eyebrow">من نحن</div>
            <h2 className="section-title mt-5">{title}</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-500">{subtitle}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">{text}</p>

            <div className="mt-8 space-y-4">
              {points.map((p) => (
                <div key={p.label} className="flex items-start gap-3">
                  <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 ring-1 ring-blue-200">
                    <p.icon className="h-4.5 w-4.5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{p.label}</div>
                    <div className="mt-0.5 text-sm text-slate-500">{p.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="glass-card relative overflow-hidden p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-200/30 blur-3xl" />
              <div className="relative grid grid-cols-2 gap-4">
                {[
                  { value: '+50', label: 'عميل سعيد' },
                  { value: '+120', label: 'مشروع منجز' },
                  { value: '5+', label: 'سنوات خبرة' },
                  { value: '99%', label: 'رضا العملاء' },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                    <div className="text-3xl font-extrabold text-gradient">{s.value}</div>
                    <div className="mt-1.5 text-xs text-slate-500">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="relative mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  نلتزم بمعايير الجودة العالمية
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  نتبع أعلى معايير الجودة والاحترافية في كل مشروع نعمل عليه، لنضمن تحقيق نتائج تفوق توقعاتك.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
