import { Target, Zap, ShieldCheck, Clock, Award, TrendingUp, Headphones, BarChart3 } from 'lucide-react';
import type { SettingsMap } from '@/lib/types';

const reasons = [
  { icon: Target, title: 'استراتيجية مدروسة', desc: 'نبدأ بفهم أهدافك بدقة ثم نضع خطة واضحة قابلة للقياس لتحقيقها.' },
  { icon: Zap, title: 'تنفيذ سريع', desc: 'نلتزم بالمواعيد وننفذ المشاريع خلال أطر زمنية محددة دون المساس بالجودة.' },
  { icon: ShieldCheck, title: 'ضمان النتائج', desc: 'نقدم ضمانات واضحة على خدماتنا مع متابعة مستمرة بعد التسليم.' },
  { icon: Clock, title: 'دعم متواصل 24/7', desc: 'فريق دعم متاح على مدار الساعة للإجابة على استفساراتك وحل أي مشكلة.' },
  { icon: Award, title: 'خبرة موثوقة', desc: 'سنوات من الخبرة وعشرات المشاريع الناجحة في مختلف القطاعات.' },
  { icon: TrendingUp, title: 'نمو مستدام', desc: 'حلولنا مصممة لتحقيق نمو طويل الأمد لأعمالك وليس مجرد حلول مؤقتة.' },
  { icon: Headphones, title: 'تواصل مباشر', desc: 'تواصل مباشر مع فريق العمل دون وسطاء لضمان وضوح الرؤية وسرعة التنفيذ.' },
  { icon: BarChart3, title: 'تقارير شفافة', desc: 'تقارير دورية مفصلة تظهر التقدم والنتائج بأرقام واضحة وموثوقة.' },
];

function ReasonCard({ r }: { r: (typeof reasons)[number] }) {
  return (
    <div className="group glass-card-hover relative w-[18rem] shrink-0 overflow-hidden p-6 sm:w-[20rem]">
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-300/20 blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="relative">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 ring-1 ring-blue-200 transition-transform duration-500 group-hover:scale-110">
          <r.icon className="h-6 w-6 text-blue-600" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">{r.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">{r.desc}</p>
      </div>
    </div>
  );
}

export function WhyUs({ settings }: { settings: SettingsMap }) {
  const title = settings.why_title ?? 'لماذا تختارنا';
  const subtitle = settings.why_subtitle ?? '';

  const loop = [...reasons, ...reasons];

  return (
    <section id="why" className="relative py-24">
      <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-60" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow">لماذا تختارنا</div>
          <h2 className="section-title mt-5">{title}</h2>
          {subtitle && <p className="section-sub mx-auto">{subtitle}</p>}
        </div>
      </div>

      {/* Marquee */}
      <div className="group relative mt-14 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-slate-50 to-transparent sm:w-32" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-slate-50 to-transparent sm:w-32" />

        <div className="flex w-max gap-5 animate-marquee group-hover:[animation-play-state:paused]">
          {loop.map((r, i) => (
            <ReasonCard key={`${r.title}-${i}`} r={r} />
          ))}
        </div>
      </div>
    </section>
  );
}
