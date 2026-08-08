import { ArrowUpLeft, ExternalLink, ArrowRight, Search } from 'lucide-react';
import { useState, useMemo } from 'react';
import { usePortfolio } from '@/hooks/useData';
import type { PortfolioItem } from '@/lib/types';

function ProjectCard({ p, index }: { p: PortfolioItem; index: number }) {
  const hasLink = p.project_url && p.project_url.trim() !== '';

  const card = (
    <article className="group glass-card-hover relative overflow-hidden">
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50">
        {p.image_url ? (
          <img src={p.image_url} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="absolute inset-0 bg-grid opacity-50" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
        <div className="absolute left-4 top-4 text-5xl font-extrabold text-blue-600/[0.08] transition-all duration-500 group-hover:text-blue-600/[0.15]">
          {String(index + 1).padStart(2, '0')}
        </div>
        {hasLink && (
          <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full border border-blue-200 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-blue-600 backdrop-blur-sm transition-all duration-300 group-hover:scale-105">
            <ExternalLink className="h-3 w-3" />
            معاينة مباشرة
          </div>
        )}
        {p.category && (
          <div className="absolute right-5 top-5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-blue-600 backdrop-blur-sm">
            {p.category}
          </div>
        )}
        <div className="absolute bottom-4 right-5 left-5">
          <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm leading-relaxed text-slate-500 line-clamp-3">{p.description}</p>
        <div className="mt-4 flex items-center justify-between">
          {hasLink ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 transition-colors group-hover:text-blue-700">
              معاينة المشروع
              <ArrowUpLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 transition-colors group-hover:text-blue-700">
              اطلب مشروعاً مماثلاً
              <ArrowUpLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            </span>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-300/20 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </article>
  );

  if (hasLink) {
    return (
      <a key={p.id} href={p.project_url} target="_blank" rel="noopener noreferrer" className="block">
        {card}
      </a>
    );
  }
  return <div key={p.id}>{card}</div>;
}

interface ProjectsPageProps {
  onBack: () => void;
}

export function ProjectsPage({ onBack }: ProjectsPageProps) {
  const { items, loading } = usePortfolio();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((p) => { if (p.category) set.add(p.category); });
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const matchSearch = !search || p.title.includes(search) || p.description.includes(search);
      const matchCat = !category || p.category === category;
      return matchSearch && matchCat;
    });
  }, [items, search, category]);

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-radial-glow opacity-50" />
      <div className="container-x relative">
        {/* Back button */}
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition-all hover:bg-blue-50 hover:text-blue-700"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للرئيسية
        </button>

        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow">جميع المشاريع</div>
          <h1 className="section-title mt-5">مشاريعنا نفتخر بإنجازها</h1>
          <p className="section-sub mx-auto">
            استعرض كافة مشاريع منصة ZMiras التي ساعدنا عملاءنا في تحقيق أهدافهم الرقمية من خلالها.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في المشاريع..."
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pr-10 pl-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-400 focus:bg-blue-50/30"
            />
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCategory('')}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  !category ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25' : 'border border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
                }`}
              >
                الكل
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    category === c ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25' : 'border border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass-card h-64 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10">
            <div className="glass-card p-12 text-center text-slate-500">
              {items.length === 0 ? 'لا توجد مشاريع منشورة حتى الآن.' : 'لا توجد نتائج مطابقة لبحثك.'}
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p, i) => (
              <ProjectCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
