import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { compressImage } from '@/lib/imageUpload';
import { logActivity } from '@/hooks/useData';
import type { PortfolioItem } from '@/lib/types';

const emptyForm = { title: '', category: '', description: '', image_url: '', project_url: '', display_order: 0, is_active: true };

export function PortfolioManager() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('portfolio').select('*').order('display_order', { ascending: true });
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

  const openEdit = (p: PortfolioItem) => {
    setEditing(p);
    setForm({ title: p.title, category: p.category, description: p.description, image_url: p.image_url, project_url: p.project_url ?? '', display_order: p.display_order, is_active: p.is_active });
    setError('');
    setShowModal(true);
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

  const close = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
    setError('');
  };

  const save = async () => {
    if (!form.title.trim()) { setError('العنوان مطلوب'); return; }
    setSaving(true);
    setError('');
    let saveError = null;
    if (editing) {
      const { error } = await supabase.from('portfolio').update(form).eq('id', editing.id);
      saveError = error;
    } else {
      const { error } = await supabase.from('portfolio').insert(form);
      saveError = error;
    }
    if (saveError) {
      setError('فشل الحفظ: ' + saveError.message);
      setSaving(false);
      return;
    }
    await logActivity(
      editing ? 'project_updated' : 'project_added',
      editing ? `تم تحديث مشروع: ${form.title}` : `تمت إضافة مشروع جديد: ${form.title}`,
      form.description,
      editing ? 'RefreshCw' : 'FolderPlus'
    );
    setSaving(false);
    close();
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العمل؟')) return;
    await supabase.from('portfolio').delete().eq('id', id);
    load();
  };

  const toggleActive = async (p: PortfolioItem) => {
    await supabase.from('portfolio').update({ is_active: !p.is_active }).eq('id', p.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">إدارة معرض الأعمال.</p>
        <button onClick={openNew} className="btn-primary !py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          عمل جديد
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-card h-40 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div key={p.id} className="glass-card p-5">
              <div className="flex items-start justify-between">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] text-blue-600">{p.category || 'غير مصنف'}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(p)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-blue-600">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => remove(p.id)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{p.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{p.description}</p>
              {p.project_url && <p className="mt-2 truncate text-[10px] text-blue-600/70" dir="ltr">{p.project_url}</p>}
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">ترتيب: {p.display_order}</span>
                <button onClick={() => toggleActive(p)}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold ${p.is_active ? 'bg-emerald-50 text-emerald-400' : 'bg-slate-700/40 text-slate-500'}`}>
                  {p.is_active ? 'نشط' : 'مخفي'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-50/80 p-4 backdrop-blur-sm animate-fade-in" onClick={close}>
          <div className="glass-card w-full max-w-lg p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{editing ? 'تعديل عمل' : 'عمل جديد'}</h3>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:text-slate-900">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Image upload */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">صورة العمل</label>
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="عنوان العمل" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">التصنيف</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="متجر إلكتروني" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">الوصف</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="وصف العمل" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">رابط المشروع المباشر</label>
                <input value={form.project_url} onChange={(e) => setForm({ ...form, project_url: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400" placeholder="https://example.com" dir="ltr" />
                <p className="mt-1 text-[10px] text-slate-500">يفتح في نافذة جديدة عند الضغط على المشروع</p>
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
