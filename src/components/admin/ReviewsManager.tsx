import { useEffect, useState } from 'react';
import { Check, X, Star, Trash2, Loader2, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Review, ReviewStatus } from '@/lib/types';

export function ReviewsManager() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ReviewStatus | 'all'>('pending');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (r: Review, status: ReviewStatus) => {
    await supabase.from('reviews').update({ status }).eq('id', r.id);
    load();
  };

  const toggleFeatured = async (r: Review) => {
    await supabase.from('reviews').update({ is_featured: !r.is_featured }).eq('id', r.id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التقييم نهائياً؟')) return;
    await supabase.from('reviews').delete().eq('id', id);
    load();
  };

  const filtered = filter === 'all' ? items : items.filter((r) => r.status === filter);

  const counts = {
    all: items.length,
    pending: items.filter((r) => r.status === 'pending').length,
    approved: items.filter((r) => r.status === 'approved').length,
    rejected: items.filter((r) => r.status === 'rejected').length,
  };

  const filters: { id: ReviewStatus | 'all'; label: string; icon: typeof Clock }[] = [
    { id: 'pending', label: 'بانتظار المراجعة', icon: Clock },
    { id: 'approved', label: 'منشور', icon: CheckCircle2 },
    { id: 'rejected', label: 'مرفوض', icon: XCircle },
    { id: 'all', label: 'الكل', icon: Star },
  ];

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500">مراجعة التقييمات المرسلة من العملاء قبل نشرها على الموقع.</p>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              filter === f.id
                ? 'bg-sky-500 text-slate-900 shadow-lg shadow-sky-500/25'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <f.icon className="h-3.5 w-3.5" />
            {f.label}
            <span className={`rounded-full px-1.5 text-[10px] ${filter === f.id ? 'bg-white/20' : 'bg-slate-100'}`}>
              {counts[f.id]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-32 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center text-slate-500">لا توجد تقييمات في هذه الفئة.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="glass-card p-5 animate-fade-in">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                {/* Left: content */}
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-600/20 to-blue-500/10 text-sm font-bold text-blue-600 ring-1 ring-blue-200">
                      {r.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{r.name}</div>
                      {r.role && <div className="text-xs text-slate-500">{r.role}</div>}
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      r.status === 'approved' ? 'bg-emerald-50 text-emerald-400' :
                      r.status === 'pending' ? 'bg-amber-50 text-amber-400' :
                      'bg-red-500/15 text-rose-600'
                    }`}>
                      {r.status === 'approved' ? 'منشور' : r.status === 'pending' ? 'معلّق' : 'مرفوض'}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-3.5 w-3.5 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-700 text-slate-700'}`} />
                    ))}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">"{r.content}"</p>
                  <div className="mt-2 text-[10px] text-slate-600">
                    {new Date(r.created_at).toLocaleString('ar-SA')}
                  </div>
                </div>

                {/* Right: actions */}
                <div className="flex shrink-0 gap-2">
                  {r.status !== 'approved' && (
                    <button onClick={() => setStatus(r, 'approved')} title="نشر"
                      className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-400 transition-colors hover:bg-emerald-500/25">
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  {r.status !== 'rejected' && (
                    <button onClick={() => setStatus(r, 'rejected')} title="رفض"
                      className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-400 transition-colors hover:bg-amber-500/25">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button onClick={() => toggleFeatured(r)} title="تمييز"
                    className={`grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                      r.is_featured ? 'bg-blue-100 text-blue-600' : 'bg-slate-50 text-slate-500 hover:text-blue-600'
                    }`}>
                    <Star className={`h-4 w-4 ${r.is_featured ? 'fill-sky-300' : ''}`} />
                  </button>
                  <button onClick={() => remove(r.id)} title="حذف"
                    className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
