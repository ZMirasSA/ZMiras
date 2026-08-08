import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Save, HelpCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { FAQItem } from '@/lib/types';

const emptyForm = { question: '', answer: '', display_order: 0, is_active: true };

export function FAQManager() {
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<FAQItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('faqs').select('*').order('display_order', { ascending: true });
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

  const openEdit = (f: FAQItem) => {
    setEditing(f);
    setForm({ question: f.question, answer: f.answer, display_order: f.display_order, is_active: f.is_active });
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
    if (!form.question.trim() || !form.answer.trim()) { setError('السؤال والإجابة مطلوبان'); return; }
    setSaving(true);
    setError('');
    const payload = { ...form };

    if (editing) {
      await supabase.from('faqs').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('faqs').insert(payload);
    }
    setSaving(false);
    close();
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
    await supabase.from('faqs').delete().eq('id', id);
    load();
  };

  const toggleActive = async (f: FAQItem) => {
    await supabase.from('faqs').update({ is_active: !f.is_active }).eq('id', f.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">إدارة الأسئلة الشائعة — تظهر في النافذة المنبثقة وفي بوت الدردشة.</p>
        <button onClick={openNew} className="btn-primary !py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          سؤال جديد
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-20 animate-pulse" />)}</div>
      ) : items.length === 0 ? (
        <div className="glass-card p-12 text-center text-slate-500">
          <HelpCircle className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm">لا توجد أسئلة شائعة بعد. أضف أول سؤال!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((f) => (
            <div key={f.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                      {f.display_order + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{f.question}</h3>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 pr-9">{f.answer}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => toggleActive(f)}
                    className={`rounded-full px-3 py-1 text-[10px] font-bold transition-colors ${
                      f.is_active ? 'bg-emerald-50 text-emerald-400' : 'bg-slate-700/40 text-slate-500'
                    }`}
                  >
                    {f.is_active ? 'نشط' : 'مخفي'}
                  </button>
                  <button onClick={() => openEdit(f)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-blue-600">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(f.id)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600">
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
              <h3 className="text-lg font-bold text-slate-900">{editing ? 'تعديل سؤال' : 'سؤال جديد'}</h3>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">السؤال *</label>
                <input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="اكتب السؤال هنا" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">الإجابة *</label>
                <textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} rows={4}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="اكتب الإجابة هنا" />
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
                    {form.is_active ? 'نشط' : 'مخفي'}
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
