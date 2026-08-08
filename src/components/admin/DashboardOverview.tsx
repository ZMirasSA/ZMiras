import { useEffect, useState } from 'react';
import { Briefcase, FolderKanban, Star, Clock, TrendingUp, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Stats {
  services: number;
  portfolio: number;
  approvedReviews: number;
  pendingReviews: number;
}

export function DashboardOverview({ onNavigate }: { onNavigate: (t: 'services' | 'portfolio' | 'reviews' | 'settings') => void }) {
  const [stats, setStats] = useState<Stats>({ services: 0, portfolio: 0, approvedReviews: 0, pendingReviews: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, p, ra, rp] = await Promise.all([
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('portfolio').select('id', { count: 'exact', head: true }),
        supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);
      setStats({
        services: s.count ?? 0,
        portfolio: p.count ?? 0,
        approvedReviews: ra.count ?? 0,
        pendingReviews: rp.count ?? 0,
      });
      setLoading(false);
    })();
  }, []);

  const cards = [
    { label: 'الخدمات', value: stats.services, icon: Briefcase, tab: 'services' as const, color: 'from-blue-600/20 to-blue-500/10 text-blue-600' },
    { label: 'الأعمال', value: stats.portfolio, icon: FolderKanban, tab: 'portfolio' as const, color: 'from-emerald-500/20 to-teal-400/10 text-emerald-400' },
    { label: 'تقييمات منشورة', value: stats.approvedReviews, icon: Star, tab: 'reviews' as const, color: 'from-amber-500/20 to-orange-400/10 text-amber-400' },
    { label: 'بانتظار المراجعة', value: stats.pendingReviews, icon: Clock, tab: 'reviews' as const, color: 'from-rose-500/20 to-pink-400/10 text-rose-400' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">مرحباً بك في لوحة التحكم</h2>
        <p className="mt-1 text-sm text-slate-500">إدارة شاملة لكل محتوى موقع ZMiras من مكان واحد.</p>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-28 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <button
              key={c.label}
              onClick={() => onNavigate(c.tab)}
              className="glass-card group p-5 text-right transition-all hover:-translate-y-1 hover:border-white/20"
            >
              <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${c.color} ring-1 ring-white/10`}>
                <c.icon className="h-5 w-5" />
              </div>
              <div className="mt-4 text-3xl font-extrabold text-slate-900">{c.value}</div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-slate-500">{c.label}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-slate-600 transition-all group-hover:-translate-x-1 group-hover:text-blue-600" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Quick actions */}
      <div className="glass-card p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <TrendingUp className="h-4 w-4 text-blue-600" />
          إجراءات سريعة
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => onNavigate('reviews')} className="btn-primary !py-2.5 text-sm">
            مراجعة التقييمات المعلقة
          </button>
          <button onClick={() => onNavigate('services')} className="btn-ghost !py-2.5 text-sm">
            إضافة خدمة جديدة
          </button>
          <button onClick={() => onNavigate('portfolio')} className="btn-ghost !py-2.5 text-sm">
            إضافة عمل جديد
          </button>
          <button onClick={() => onNavigate('settings')} className="btn-ghost !py-2.5 text-sm">
            تعديل إعدادات الموقع
          </button>
        </div>
      </div>
    </div>
  );
}
