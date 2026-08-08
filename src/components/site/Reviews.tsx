import { useState } from 'react';
import { Star, Send, CheckCircle2, X, Loader2, Quote } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApprovedReviews } from '@/hooks/useData';

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
          className={onChange ? 'transition-transform hover:scale-110' : 'cursor-default'}
        >
          <Star
            className={`h-5 w-5 transition-colors ${
              n <= (hover || value)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-200 text-slate-200'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ name, role, rating, content }: { name: string; role: string; rating: number; content: string }) {
  return (
    <div className="glass-card flex h-full w-[18rem] shrink-0 flex-col p-6 sm:w-[20rem]">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 text-lg font-bold text-blue-600 ring-1 ring-blue-200">
          {name.charAt(0)}
        </div>
        <div>
          <div className="text-sm font-bold text-slate-900">{name}</div>
          {role && <div className="text-xs text-slate-500">{role}</div>}
        </div>
        <Quote className="mr-auto h-6 w-6 text-blue-200" />
      </div>
      <div className="mt-3">
        <Stars value={rating} />
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-4">"{content}"</p>
    </div>
  );
}

export function Reviews() {
  const { reviews, loading } = useApprovedReviews();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', rating: 5, content: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.content.trim()) return;
    setStatus('submitting');
    setErrorMsg('');

    const { error } = await supabase.from('reviews').insert({
      name: form.name.trim(),
      role: form.role.trim(),
      rating: form.rating,
      content: form.content.trim(),
      status: 'pending',
    });

    if (error) {
      setStatus('error');
      setErrorMsg(error.message);
    } else {
      setStatus('success');
      setForm({ name: '', role: '', rating: 5, content: '' });
      setTimeout(() => { setOpen(false); setStatus('idle'); }, 2200);
    }
  };

  const loop = [...reviews, ...reviews];

  return (
    <section id="reviews" className="relative py-24">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow">آراء العملاء</div>
          <h2 className="section-title mt-5">ماذا يقول عملاؤنا عنا</h2>
          <p className="section-sub mx-auto">
            تجارب حقيقية من عملاء ساعدناهم في تحقيق أهدافهم الرقمية.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="container-x mt-14">
          <div className="flex gap-6 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card h-56 w-[18rem] shrink-0 animate-pulse" />
            ))}
          </div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="container-x mt-14">
          <div className="glass-card p-12 text-center text-slate-500">
            لا توجد تقييمات منشورة حتى الآن. كن أول من يشارك تجربته!
          </div>
        </div>
      ) : (
        <div className="group relative mt-14 overflow-hidden">
          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-slate-50 to-transparent sm:w-32" />
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-slate-50 to-transparent sm:w-32" />

          <div className="flex w-max gap-6 animate-marquee group-hover:[animation-play-state:paused]">
            {loop.map((r, i) => (
              <ReviewCard key={`${r.id}-${i}`} name={r.name} role={r.role} rating={r.rating} content={r.content} />
            ))}
          </div>
        </div>
      )}

      <div className="container-x mt-12 text-center">
        <button onClick={() => setOpen(true)} className="btn-primary">
          <Send className="h-4 w-4" />
          شارك تجربتك
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/20 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => status !== 'submitting' && setOpen(false)}
        >
          <div
            className="glass-card relative w-full max-w-lg p-7 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute left-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:text-slate-900"
              disabled={status === 'submitting'}
            >
              <X className="h-4 w-4" />
            </button>

            {status === 'success' ? (
              <div className="py-10 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">شكراً لك!</h3>
                <p className="mt-2 text-sm text-slate-500">
                  تم إرسال تقييمك بنجاح وسيتم مراجعته من قبل فريق الإدارة قبل نشره.
                </p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold text-slate-900">شارك تجربتك معنا</h3>
                <p className="mt-1.5 text-sm text-slate-500">
                  رأيك يهمنا. سيتم مراجعة تقييمك ونشره بعد موافقة الإدارة.
                </p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">الاسم *</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-blue-400 focus:bg-blue-50/30"
                        placeholder="اسمك الكامل"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">المسمى / الشركة</label>
                      <input
                        type="text"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-blue-400 focus:bg-blue-50/30"
                        placeholder="مدير تسويق - شركة..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">التقييم</label>
                    <Stars value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">رأيك *</label>
                    <textarea
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      required
                      rows={4}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-blue-400 focus:bg-blue-50/30"
                      placeholder="شاركنا تجربتك مع ZMiras..."
                    />
                  </div>

                  {status === 'error' && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                      {errorMsg || 'حدث خطأ، حاول مرة أخرى.'}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="btn-primary w-full disabled:opacity-60"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        جاري الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        إرسال التقييم
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
