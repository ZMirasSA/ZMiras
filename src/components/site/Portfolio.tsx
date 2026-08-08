import { ArrowUpLeft, ExternalLink, LayoutGrid } from 'lucide-react';
import { usePortfolio } from '@/hooks/useData';
import type { PortfolioItem } from '@/lib/types';

function ProjectCard({ p, index }: { p: PortfolioItem; index: number }) {
  const hasLink = p.project_url && p.project_url.trim() !== '';

  const card = (
    <article className="group glass-card-hover relative overflow-hidden">
      {/* Visual */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50">
        {p.image_url ? (
          <img
            src={p.image_url}
            alt={p.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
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

      {/* Body */}
      <div className="p-5">
        <p className="text-sm leading-relaxed text-slate-500 line-clamp-2">{p.description}</p>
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

interface PortfolioProps {
  onViewAll?: () => void;
}

export function Portfolio({ onViewAll }: PortfolioProps) {
  const { items, loading } = usePortfolio();
  const featured = items.slice(0, 4);

  return (
    <section id="portfolio" className="relative py-24">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute top-1/2 right-0 h-72 w-72 rounded-full bg-cyan-200/20 blur-[120px]" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow">أعمالنا</div>
          <h2 className="section-title mt-5">مشاريع نفخر بإنجازها</h2>
          <p className="section-sub mx-auto">
            نماذج من أعمالنا التي ساعدنا عملاءنا في تحقيق أهدافهم الرقمية. اضغط على أي مشروع لمعاينته مباشرة.
          </p>
        </div>

        {loading ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card h-64 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-14">
            <div className="glass-card p-12 text-center text-slate-500">لا توجد مشاريع منشورة حتى الآن.</div>
          </div>
        ) : (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProjectCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}

        {items.length > 4 && onViewAll && (
          <div className="mt-10 text-center">
            <button onClick={onViewAll} className="btn-primary">
              <LayoutGrid className="h-4 w-4" />
              عرض جميع المشاريع
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
