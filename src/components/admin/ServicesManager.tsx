import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getIcon } from '@/lib/icon';
import { compressImage } from '@/lib/imageUpload';
import { logActivity } from '@/hooks/useData';
import type { Service } from '@/lib/types';

const emptyForm = { title: '', description: '', icon: 'Sparkles', features: [''], image_url: '', affiliate_url: '', display_order: 0, is_active: true };

export function ServicesManager() {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('display_order', { ascending: true });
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

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm({ title: s.title, description: s.description, icon: s.icon, features: s.features.length ? s.features : [''], image_url: s.image_url ?? '', affiliate_url: s.affiliate_url ?? '', display_order: s.display_order, is_active: s.is_active });
    setError('');
    setShowModal(true);
  };

  const close = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
    setError('');
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const base64 = await compressImage(file, 800, 0.8);
      setForm((f) => ({ ...f, image_url: base64 }));
    } catch {
      setError('فشل معالجة الصورة');
    }
    setUploading(false);
  };

  const save = async () => {
    if (!form.title.trim() || !form.description.trim()) { setError('العنوان والوصف مطلوبان'); return; }
    setSaving(true);
    setError('');
    const features = form.features.map((f) => f.trim()).filter(Boolean);
    const payload = { ...form, features };

    let saveError = null;
    if (editing) {
      const { error } = await supabase.from('services').update(payload).eq('id', editing.id);
      saveError = error;
    } else {
      const { error } = await supabase.from('services').insert(payload);
      saveError = error;
    }
    if (saveError) {
      setError('فشل الحفظ: ' + saveError.message);
      setSaving(false);
      return;
    }
    await logActivity(
      editing ? 'service_updated' : 'service_added',
      editing ? `تم تحديث خدمة: ${form.title}` : `تمت إضافة خدمة جديدة: ${form.title}`,
      form.description,
      editing ? 'RefreshCw' : 'PlusCircle'
    );
    setSaving(false);
    close();
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الخدمة؟')) return;
    await supabase.from('services').delete().eq('id', id);
    load();
  };

  const toggleActive = async (s: Service) => {
    await supabase.from('services').update({ is_active: !s.is_active }).eq('id', s.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">إدارة الخدمات المعروضة على الموقع — مع رفع صور مخصصة.</p>
        <button onClick={openNew} className="btn-primary !py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          خدمة جديدة
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-card h-48 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => {
            const Icon = getIcon(s.icon);
            return (
              <div key={s.id} className="glass-card overflow-hidden">
                {s.image_url ? (
                  <div className="relative h-28 overflow-hidden bg-slate-800">
                    <img src={s.image_url} alt={s.title} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
                    <div className="absolute bottom-2 right-3 grid h-9 w-9 place-items-center rounded-xl bg-white/80 ring-1 ring-blue-200 backdrop-blur-sm">
                      <Icon className="h-4.5 w-4.5 text-blue-600" />
                    </div>
                  </div>
                ) : (
                  <div className="flex h-20 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 ring-1 ring-blue-200">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(s)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-blue-600">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => remove(s.id)} className="grid h-7 w-7 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{s.description}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">ترتيب: {s.display_order}</span>
                    <button
                      onClick={() => toggleActive(s)}
                      className={`rounded-full px-3 py-1 text-[10px] font-bold transition-colors ${
                        s.is_active ? 'bg-emerald-50 text-emerald-400' : 'bg-slate-700/40 text-slate-500'
                      }`}
                    >
                      {s.is_active ? 'نشط' : 'مخفي'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-50/80 p-4 backdrop-blur-sm animate-fade-in" onClick={close}>
          <div className="glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{editing ? 'تعديل خدمة' : 'خدمة جديدة'}</h3>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Image upload */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">صورة الخدمة</label>
                <div className="flex items-center gap-3">
                  {form.image_url ? (
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
                      <img src={form.image_url} alt="معاينة" className="h-full w-full object-cover" />
                      <button
                        onClick={() => setForm({ ...form, image_url: '' })}
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/80 text-rose-600 hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="grid h-20 w-28 shrink-0 place-items-center rounded-xl border border-dashed border-white/15 bg-slate-50">
                      <ImageIcon className="h-6 w-6 text-slate-600" />
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); }}
                    />
                    <span className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 transition-colors hover:bg-slate-100">
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploading ? 'جاري الرفع...' : 'رفع صورة'}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">العنوان *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="اسم الخدمة" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">الوصف *</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="وصف الخدمة" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">الأيقونة (اسم Lucide)</label>
                <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="Sparkles" dir="ltr" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">رابط التسويق بالعمولة (اختياري)</label>
                <input value={form.affiliate_url} onChange={(e) => setForm({ ...form, affiliate_url: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="https://affiliate-link.com" dir="ltr" />
                <p className="mt-1 text-[10px] text-slate-500">إذا تم إدخال رابط، سيظهر زر "ابدأ الآن" بدل "اطلب الخدمة"</p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">المميزات</label>
                <div className="space-y-2">
                  {form.features.map((f, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={f} onChange={(e) => {
                        const features = [...form.features]; features[i] = e.target.value; setForm({ ...form, features });
                      }}
                        className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder={`ميزة ${i + 1}`} />
                      {form.features.length > 1 && (
                        <button onClick={() => setForm({ ...form, features: form.features.filter((_, idx) => idx !== i) })}
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => setForm({ ...form, features: [...form.features, ''] })}
                    className="text-xs font-bold text-blue-600 hover:text-blue-600">+ إضافة ميزة</button>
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
