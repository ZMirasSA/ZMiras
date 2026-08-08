import { ArrowLeft, Play, Sparkles, TrendingUp, ShieldCheck, Zap, Star, BarChart3, Users, Globe, CheckCircle2, Activity } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SettingsMap } from '@/lib/types';
import { HeroTicker } from '@/components/site/HeroTicker';
import { useActivityFeed } from '@/hooks/useData';
import { getIcon } from '@/lib/icon';

const iconMap: Record<string, LucideIcon> = {
  Activity, CheckCircle2, Zap, Users, TrendingUp, ShieldCheck, Sparkles, BarChart3, Globe,
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `قبل ${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `قبل ${days} يوم`;
}

export function Hero({ settings }: { settings: SettingsMap }) {
  const title = settings.hero_title ?? 'نحوّل أعمالك الرقمية إلى نجاح ملموس';
  const subtitle = settings.hero_subtitle ?? 'منصة متكاملة لإدارة الأعمال الرقمية - من استعادة حساب خرائط جوجل وتطوير المواقع وتحسين محركات البحث وإنشاء برامج الإدارة أو التطبيقات';
  const cta = settings.hero_cta ?? 'ابدأ رحلتك معنا';
  const { items: feedItems } = useActivityFeed(3);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="home" className="relative overflow-hidden pt-36 pb-20 sm:pt-44 sm:pb-28">
      {/* Background layers — clean white with soft blue glows */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-radial-glow-strong" />
      <div className="pointer-events-none absolute -top-40 right-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-300/20 blur-[160px] animate-float-slow" />
      <div className="pointer-events-none absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-cyan-200/20 blur-[140px] animate-float" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-[44rem] -translate-x-1/2 rounded-full bg-blue-200/15 blur-[120px]" />

      <div className="container-x relative">
        {/* Center-aligned content */}
        <div className="mx-auto max-w-3xl text-center">
          {/* Promo announcement pill */}
          <div className="section-eyebrow animate-fade-up mx-auto">
            <Sparkles className="h-3.5 w-3.5" />
            منصة ZMiras لإدارة الأعمال الرقمية
          </div>

          {/* Main heading with gradient text */}
          <h1 className="mt-7 text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 animate-fade-up sm:text-5xl lg:text-6xl" style={{ animationDelay: '0.08s' }}>
            {title.split(' ').slice(0, -2).join(' ')}{' '}
            <span className="text-gradient animate-gradient-x bg-gradient-to-l from-blue-600 via-blue-500 to-cyan-500">
              {title.split(' ').slice(-2).join(' ')}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-500 animate-fade-up sm:text-lg" style={{ animationDelay: '0.16s' }}>
            {subtitle}
          </p>

          {/* Hero Ticker — prominent infinite marquee between subtitle and CTAs */}
          <HeroTicker settings={settings} />

          {/* Dual CTAs */}
          <div className="mt-10 flex flex-col items-center justify-center gap-3 animate-fade-up sm:flex-row" style={{ animationDelay: '0.24s' }}>
            <button onClick={() => go('contact')} className="btn-primary w-full sm:w-auto glow-sky">
              {cta}
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button onClick={() => go('services')} className="btn-ghost w-full sm:w-auto">
              <Play className="h-4 w-4" />
              تعرّف على خدماتنا
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-1.5">
              <div className="flex">
                {[1,2,3,4,5].map((n) => <Star key={n} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
              </div>
              <span>تقييم 4.9/5</span>
            </div>
            <span className="h-3 w-px bg-slate-300" />
            <span>+50 عميل يثق بنا</span>
          </div>
        </div>

        {/* Interactive Dashboard Mockup — floating software window */}
        <div className="relative mx-auto mt-16 max-w-4xl animate-fade-up" style={{ animationDelay: '0.36s' }}>
          {/* Glow behind mockup */}
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-blue-300/20 via-cyan-200/15 to-transparent blur-3xl" />

          {/* Window frame */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/40 backdrop-blur-2xl">
            {/* Title bar */}
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <div className="mx-auto flex items-center gap-2 text-xs text-slate-400">
                <Globe className="h-3 w-3" />
                <span>zmiras.com/dashboard</span>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              {/* Sidebar */}
              <div className="hidden flex-col gap-2 sm:flex">
                <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-blue-600 to-blue-500">
                    <Sparkles className="h-3 w-3 text-white" />
                  </span>
                  <span className="text-xs font-bold text-slate-900">ZMiras</span>
                </div>
                {[
                  { icon: BarChart3, label: 'نظرة عامة', active: true },
                  { icon: Users, label: 'العملاء' },
                  { icon: TrendingUp, label: 'التقارير' },
                  { icon: ShieldCheck, label: 'الأمان' },
                ].map((item) => (
                  <div key={item.label} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${item.active ? 'bg-blue-50 text-blue-700' : 'text-slate-500'}`}>
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </div>
                ))}
              </div>

              {/* Main panel */}
              <div className="sm:col-span-2 space-y-4">
                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: TrendingUp, value: '+120%', label: 'النمو', color: 'text-blue-600' },
                    { icon: Users, value: '50+', label: 'العملاء', color: 'text-cyan-600' },
                    { icon: Activity, value: '99%', label: 'النجاح', color: 'text-emerald-600' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <s.icon className={`h-4 w-4 ${s.color}`} />
                      <div className="mt-2 text-lg font-extrabold text-slate-900">{s.value}</div>
                      <div className="text-[10px] text-slate-400">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Chart mockup */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">أداء المنصة</span>
                    <span className="flex items-center gap-1 text-[10px] text-emerald-600">
                      <TrendingUp className="h-3 w-3" />
                      +24% هذا الشهر
                    </span>
                  </div>
                  {/* Bar chart */}
                  <div className="mt-4 flex h-24 items-end gap-2">
                    {[40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 75, 100].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-blue-200 to-blue-500 transition-all duration-700 hover:from-blue-300 hover:to-blue-600"
                        style={{ height: `${h}%`, animationDelay: `${i * 50}ms` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Activity list — dynamic from admin panel */}
                <div className="space-y-2">
                  {feedItems.length > 0 ? (
                    feedItems.map((a, i) => {
                      const IconComp = iconMap[a.icon] || getIcon(a.icon) || Activity;
                      const colorClass = a.type.includes('added') ? 'text-blue-600'
                        : a.type.includes('updated') ? 'text-cyan-600'
                        : a.type.includes('project') ? 'text-violet-600'
                        : 'text-emerald-600';
                      return (
                        <div key={a.id ?? i} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                          <IconComp className={`h-4 w-4 shrink-0 ${colorClass}`} />
                          <span className="flex-1 text-xs text-slate-600 line-clamp-1">{a.title}</span>
                          <span className="text-[10px] text-slate-400 shrink-0">{timeAgo(a.created_at)}</span>
                        </div>
                      );
                    })
                  ) : (
                    <>
                      {[
                        { icon: CheckCircle2, text: 'تم استعادة حساب خرائط جوجل', time: 'قبل 5 دقائق', color: 'text-emerald-600' },
                        { icon: Zap, text: 'تحسين SEO لموقع عميل', time: 'قبل ساعة', color: 'text-blue-600' },
                        { icon: Users, text: 'عميل جديد انضم للمنصة', time: 'قبل 3 ساعات', color: 'text-cyan-600' },
                      ].map((a, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                          <a.icon className={`h-4 w-4 shrink-0 ${a.color}`} />
                          <span className="flex-1 text-xs text-slate-600">{a.text}</span>
                          <span className="text-[10px] text-slate-400">{a.time}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge — growth */}
          <div className="absolute -bottom-5 -left-5 hidden glass-card items-center gap-3 px-5 py-3.5 shadow-xl sm:flex">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">+120% نمو</div>
              <div className="text-[10px] text-slate-500">متوسط نمو عملائنا</div>
            </div>
          </div>

          {/* Floating badge — security */}
          <div className="absolute -top-5 -right-5 hidden glass-card items-center gap-3 px-5 py-3.5 shadow-xl sm:flex">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">99% أمان</div>
              <div className="text-[10px] text-slate-500">حماية موثوقة</div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4 animate-fade-up" style={{ animationDelay: '0.44s' }}>
          {[
            { icon: TrendingUp, value: '+120%', label: 'متوسط نمو العملاء' },
            { icon: ShieldCheck, value: '99%', label: 'نسبة نجاح الاستعادة' },
            { icon: Zap, value: '24h', label: 'متوسط زمن الاستجابة' },
            { icon: Sparkles, value: '+50', label: 'عميل يثق بنا' },
          ].map((s) => (
            <div key={s.label} className="glass-card-hover group relative overflow-hidden p-5 text-center">
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-300/20 blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="relative">
                <s.icon className="mx-auto h-6 w-6 text-blue-600 transition-transform duration-500 group-hover:scale-110" />
                <div className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{s.value}</div>
                <div className="mt-1 text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
