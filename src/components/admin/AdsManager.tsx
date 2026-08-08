import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Save, Megaphone, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { AdItem } from '@/lib/types';

const emptyForm = {
  title: '',
  content: '',
  link_url: '',
  link_label: '',
  bg_color: 'sky',
  price_old: '',
  price_new: '',
  display_order: 0,
  is_active: true,
};

const colorOptions = [
  { value: 'sky', label: 'أزرق', class: 'from-blue-600 to-blue-500' },
  { value: 'amber', label: 'ذهبي', class: 'from-amber-500 to-yellow-400' },
  { value: 'emerald', label: 'أخضر', class: 'from-emerald-500 to-teal-400' },
  { value: 'rose', label: 'وردي', class: 'from-rose-500 to-pink-400' },
  { value: 'violet', label: 'بنفسجي', class: 'from-violet-500 to-purple-400' },
];

function colorClass(c: string) {
  return colorOptions.find((o) => o.value === c)?.class ?? colorOptions[0].class;
}

export function AdsManager() {
  const [items, setItems] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AdItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('ads').select('*').order('display_order', { ascending: true });
    setItems(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ ...emptyForm, display_order: items.length });
    setError('');
    setShowModal(true);
  };

  const openEdit = (a: AdItem) => {
    setEditing(a);
    setForm({
      title: a.title,
      content: a.content,
      link_url: a.link_url,
      link_label: a.link_label,
      bg_color: a.bg_color,
      price_old: a.price_old ?? '',
      price_new: a.price_new ?? '',
      display_order: a.display_order,
      is_active: a.is_active,
    });
    setError('');
    setShowModal(true);
  };

  const close = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
    setError('');
  };

  const save = async () => {
    if (!form.title.trim() || !form.content.trim()) { setError('العنوان والمحتوى مطلوبان'); return; }
    setSaving(true);
    setError('');
    let saveError = null;
    if (editing) {
      const { error } = await supabase.from('ads').update(form).eq('id', editing.id);
      saveError = error;
    } else {
      const { error } = await supabase.from('ads').insert(form);
      saveError = error;
    }
    if (saveError) {
      setError('فشل الحفظ: ' + saveError.message);
      setSaving(false);
      return;
    }
    setSaving(false);
    close();
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الإعلان؟')) return;
    await supabase.from('ads').delete().eq('id', id);
    load();
  };

  const toggleActive = async (a: AdItem) => {
    await supabase.from('ads').update({ is_active: !a.is_active }).eq('id', a.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">إدارة الإعلانات والعروض الترويجية — تظهر ديناميكياً في واجهة الموقع.</p>
        <button onClick={openNew} className="btn-primary !py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          إعلان جديد
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-24 animate-pulse" />)}</div>
      ) : items.length === 0 ? (
        <div className="glass-card p-12 text-center text-slate-500">
          <Megaphone className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm">لا توجد إعلانات بعد. أضف أول إعلان ترويجي!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="glass-card overflow-hidden p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${colorClass(a.bg_color)} text-slate-950`}>
                      <Megaphone className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{a.title}</h3>
                    {a.link_url && (
                      <span className="flex items-center gap-1 text-[10px] text-blue-600">
                        <ExternalLink className="h-3 w-3" />
                        رابط مرفق
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 pr-9">{a.content}</p>
                  {a.link_label && (
                    <span className="mt-2 inline-block rounded-full bg-slate-50 px-3 py-1 text-[10px] font-medium text-slate-600">
                      زر: {a.link_label}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => toggleActive(a)}
                    className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${a.is_active ? 'text-emerald-400 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-50'}`}
                    title={a.is_active ? 'إخفاء' : 'إظهار'}
                  >
                    {a.is_active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => openEdit(a)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-blue-600">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(a.id)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-50/80 p-4 backdrop-blur-sm animate-fade-in" onClick={close}>
          <div className="glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{editing ? 'تعديل إعلان' : 'إعلان جديد'}</h3>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">عنوان الإعلان *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="مثال: عرض خاص لفترة محدودة" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">نص الإعلان *</label>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="اكتب نص العرض الترويجي..." />
              </div>

              {/* Optional pricing */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="mb-3 text-xs font-medium text-slate-600">الأسعار (اختياري)</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[10px] text-slate-500">السعر القديم</label>
                    <input value={form.price_old} onChange={(e) => setForm({ ...form, price_old: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="مثال: 500$" dir="ltr" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] text-slate-500">السعر الجديد</label>
                    <input value={form.price_new} onChange={(e) => setForm({ ...form, price_new: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="مثال: 299$" dir="ltr" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">نص الزر</label>
                  <input value={form.link_label} onChange={(e) => setForm({ ...form, link_label: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="مثال: اكتشف المزيد" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">رابط الزر</label>
                  <input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="https://..." dir="ltr" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">لون الإعلان</label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setForm({ ...form, bg_color: c.value })}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                        form.bg_color === c.value
                          ? 'border-white/20 bg-slate-100 text-slate-900'
                          : 'border-white/5 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`h-4 w-4 rounded-full bg-gradient-to-br ${c.class}`} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">الترتيب</label>
                  <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" dir="ltr" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">الحالة</label>
                  <button onClick={() => setForm({ ...form, is_active: !form.is_active })}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-bold ${form.is_active ? 'bg-emerald-50 text-emerald-400' : 'bg-slate-700/40 text-slate-500'}`}>
                    {form.is_active ? 'ظاهر' : 'مخفي'}
                  </button>
                </div>
              </div>

              {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-500">{error}</div>}

              <button onClick={save} disabled={saving} className="btn-primary w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'جاري الحفظ...' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
