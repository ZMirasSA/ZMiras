import { useState, useEffect, type ReactNode } from 'react';
import {
  LayoutDashboard, Briefcase, FolderKanban, Star, Settings,
  LogOut, Menu, X, Sparkles, ExternalLink, HelpCircle, Megaphone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ServicesManager } from '@/components/admin/ServicesManager';
import { PortfolioManager } from '@/components/admin/PortfolioManager';
import { ReviewsManager } from '@/components/admin/ReviewsManager';
import { SettingsManager } from '@/components/admin/SettingsManager';
import { FAQManager } from '@/components/admin/FAQManager';
import { AdsManager } from '@/components/admin/AdsManager';
import { DashboardOverview } from '@/components/admin/DashboardOverview';

type Tab = 'overview' | 'services' | 'portfolio' | 'reviews' | 'faqs' | 'ads' | 'settings';

const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'services', label: 'الخدمات', icon: Briefcase },
  { id: 'portfolio', label: 'الأعمال', icon: FolderKanban },
  { id: 'reviews', label: 'التقييمات', icon: Star },
  { id: 'faqs', label: 'الأسئلة الشائعة', icon: HelpCircle },
  { id: 'ads', label: 'الإعلانات والعروض', icon: Megaphone },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function Dashboard({ onExit }: { onExit: () => void }) {
  const { user, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Lock body scroll while dashboard is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    onExit();
  };

  const panels: Record<Tab, ReactNode> = {
    overview: <DashboardOverview onNavigate={setTab} />,
    services: <ServicesManager />,
    portfolio: <PortfolioManager />,
    reviews: <ReviewsManager />,
    faqs: <FAQManager />,
    ads: <AdsManager />,
    settings: <SettingsManager />,
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`absolute inset-y-0 right-0 z-30 flex w-72 flex-col border-l border-slate-200 bg-white/95 backdrop-blur-xl transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-6 py-5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-lg shadow-blue-500/30">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-slate-900">ZMiras CMS</div>
            <div className="text-[10px] text-slate-500">لوحة التحكم الرئيسية</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setSidebarOpen(false); }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                tab === t.id
                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <t.icon className="h-4.5 w-4.5" />
              {t.label}
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4">
          <button
            onClick={onExit}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ExternalLink className="h-4 w-4" />
            العودة للموقع
          </button>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-rose-600 transition-colors hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
          {user && (
            <div className="truncate px-4 pt-1 text-[10px] text-slate-400" dir="ltr">
              {user.email}
            </div>
          )}
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="absolute inset-0 z-20 bg-slate-900/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 lg:hidden"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <h1 className="text-lg font-bold text-slate-900">{tabs.find((t) => t.id === tab)?.label}</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5 lg:p-8">
          {panels[tab]}
        </main>
      </div>
    </div>
  );
}
