import { useEffect, useState, useRef } from 'react';
import { Save, Loader2, Check, Upload, Image as ImageIcon, X, Share2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { compressImage } from '@/lib/imageUpload';
import type { SiteSetting } from '@/lib/types';

const labels: Record<string, string> = {
  brand_name: 'اسم العلامة التجارية',
  hero_title: 'عنوان الواجهة الرئيسية',
  hero_subtitle: 'وصف الواجهة الرئيسية',
  hero_cta: 'زر الإجراء في الواجهة',
  hero_image: 'صورة الواجهة الرئيسية',
  why_title: 'عنوان قسم لماذا تختارنا',
  why_subtitle: 'وصف قسم لماذا تختارنا',
  about_title: 'عنوان قسم من نحن',
  about_subtitle: 'وصف قسم من نحن',
  about_text: 'نص قسم من نحن',
  footer_about: 'نبذة التذييل',
  contact_email: 'بريد التواصل',
  contact_phone: 'هاتف التواصل',
  contact_address: 'العنوان',
  social_x: 'رابط X (تويتر)',
  social_facebook: 'رابط فيسبوك',
  social_youtube: 'رابط يوتيوب',
  social_instagram: 'رابط إنستغرام',
  social_linkedin: 'رابط لينكدإن',
  social_tiktok: 'رابط تيك توك',
};

const textareas = new Set(['hero_subtitle', 'about_subtitle', 'about_text', 'footer_about', 'why_subtitle']);
const imageFields = new Set(['hero_image']);

const socialFields = [
  { key: 'social_x', label: 'X (تويتر)', placeholder: 'https://x.com/...' },
  { key: 'social_facebook', label: 'فيسبوك', placeholder: 'https://facebook.com/...' },
  { key: 'social_youtube', label: 'يوتيوب', placeholder: 'https://youtube.com/...' },
  { key: 'social_instagram', label: 'إنستغرام', placeholder: 'https://instagram.com/...' },
  { key: 'social_linkedin', label: 'لينكدإن', placeholder: 'https://linkedin.com/...' },
  { key: 'social_tiktok', label: 'تيك توك', placeholder: 'https://tiktok.com/...' },
];

export function SettingsManager() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('site_settings').select('*').order('key', { ascending: true });
    setSettings(data ?? []);
    const map: Record<string, string> = {};
    for (const s of data ?? []) map[s.key] = s.value;
    setDraft(map);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    const updates = Object.entries(draft).map(([key, value]) =>
      supabase.from('site_settings').update({ value }).eq('key', key)
    );
    const results = await Promise.all(updates);
    const firstError = results.find((r) => r.error);
    if (firstError?.error) {
      setError('فشل الحفظ: ' + firstError.error.message);
    } else {
      setError('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  const uploadHeroImage = async (file: File) => {
    setUploading(true);
    try {
      const base64 = await compressImage(file, 1200, 0.85);
      setDraft((d) => ({ ...d, hero_image: base64 }));
    } catch {
      // ignore
    }
    setUploading(false);
  };

  if (loading) {
    return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass-card h-16 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">إدارة نصوص وإعدادات الموقع. التعديلات تظهر مباشرة على الموقع.</p>
        <button onClick={save} disabled={saving} className="btn-primary !py-2.5 text-sm">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ' : 'حفظ التغييرات'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-500">{error}</div>
      )}

      {/* Hero image upload — special card */}
      <div className="glass-card p-5">
        <label className="mb-2 block text-xs font-medium text-slate-600">صورة الواجهة الرئيسية (Hero Image)</label>
        <div className="flex items-center gap-4">
          {draft.hero_image ? (
            <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
              <img src={draft.hero_image} alt="معاينة الواجهة" className="h-full w-full object-cover" />
              <button
                onClick={() => setDraft({ ...draft, hero_image: '' })}
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/80 text-rose-600 hover:text-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div className="grid h-24 w-40 shrink-0 place-items-center rounded-xl border border-dashed border-white/15 bg-slate-50">
              <ImageIcon className="h-7 w-7 text-slate-600" />
            </div>
          )}
          <div className="flex-1">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadHeroImage(f); }}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? 'جاري الرفع...' : 'رفع صورة الواجهة'}
            </button>
            <p className="mt-2 text-[10px] text-slate-500">سيتم ضغط الصورة تلقائياً وحفظها محلياً. اضغط "حفظ التغييرات" لتطبيقها.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {settings.filter((s) => !imageFields.has(s.key) && !s.key.startsWith('social_')).map((s) => (
          <div key={s.key} className={textareas.has(s.key) ? 'glass-card p-5 sm:col-span-2' : 'glass-card p-5'}>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              {labels[s.key] ?? s.key}
            </label>
            {textareas.has(s.key) ? (
              <textarea
                value={draft[s.key] ?? ''}
                onChange={(e) => setDraft({ ...draft, [s.key]: e.target.value })}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400"
              />
            ) : (
              <input
                value={draft[s.key] ?? ''}
                onChange={(e) => setDraft({ ...draft, [s.key]: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400"
                dir={s.key.includes('email') || s.key.includes('phone') ? 'ltr' : 'rtl'}
              />
            )}
          </div>
        ))}
      </div>

      {/* Social links section */}
      <div className="glass-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
            <Share2 className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">روابط السوشيال ميديا</h3>
            <p className="text-[10px] text-slate-500">تظهر أيقوناتها الرسمية في الفوتر — اترك الحقل فارغاً لإخفاء الأيقونة</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {socialFields.map((s) => (
            <div key={s.key}>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">{s.label}</label>
              <input
                value={draft[s.key] ?? ''}
                onChange={(e) => setDraft({ ...draft, [s.key]: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400"
                placeholder={s.placeholder}
                dir="ltr"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
