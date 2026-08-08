import { useEffect, useState } from 'react';
import { Menu, X, Sparkles, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onAdmin?: () => void;
}

const navLinks = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'services', label: 'خدماتنا' },
  { id: 'portfolio', label: 'أعمالنا' },
  { id: 'why', label: 'لماذا تختارنا' },
  { id: 'about', label: 'من نحن' },
  { id: 'reviews', label: 'آراء العملاء' },
];

export function Header({ onAdmin }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
      <div
        className={`flex w-full max-w-5xl items-center justify-between rounded-2xl border px-5 py-3 transition-all duration-500 ${
          scrolled
            ? 'border-slate-200/80 bg-white/80 shadow-lg shadow-slate-200/60 backdrop-blur-xl'
            : 'border-transparent bg-white/40 backdrop-blur-md'
        }`}
      >
        {/* Logo */}
        <button onClick={() => go('home')} className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-lg shadow-blue-500/30">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Z<span className="text-gradient">Miras</span>
          </span>
        </button>

        {/* Center nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="rounded-full px-3.5 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* Right: Login button */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            onClick={onAdmin}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-[13px] font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:shadow-lg hover:shadow-blue-500/35"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            دخول
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="القائمة"
        >
          {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      <div
        className={`absolute inset-x-4 top-20 overflow-hidden transition-all duration-300 lg:hidden ${
          open ? 'max-h-[30rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60 backdrop-blur-xl">
          {navLinks.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="rounded-xl px-4 py-3 text-right text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => { setOpen(false); onAdmin?.(); }}
            className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25"
          >
            <ShieldCheck className="h-4 w-4" />
            دخول لوحة التحكم
          </button>
        </nav>
      </div>
    </header>
  );
}
