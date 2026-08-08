import { useState } from 'react';
import { Fingerprint, X, Mail, Lock, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminGate({ open, onClose, onSuccess }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [scanning, setScanning] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setStatus('submitting');
    setErrorMsg('');
    setScanning(true);

    await new Promise((r) => setTimeout(r, 900));

    const { error } = await signIn(email.trim(), password);
    setScanning(false);

    if (error) {
      setStatus('error');
      setErrorMsg(error === 'Invalid login credentials' ? 'بيانات الدخول غير صحيحة' : error);
    } else {
      setStatus('idle');
      setEmail('');
      setPassword('');
      onSuccess();
    }
  };

  const ringClass = scanning ? 'absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500/60 animate-spin' : 'absolute inset-0 rounded-full border-2 border-transparent border-t-blue-400/40 animate-spin-slow';
  const iconWrapClass = scanning ? 'relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 ring-1 ring-blue-200 scale-110 transition-transform duration-500' : 'relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 ring-1 ring-blue-200 transition-transform duration-500';
  const iconClass = scanning ? 'h-10 w-10 text-blue-600 transition-colors duration-300' : 'h-10 w-10 text-blue-500 transition-colors duration-300';

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/30 p-4 backdrop-blur-md animate-fade-in">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-300/20 blur-[120px]" />
        <div className="absolute left-1/3 top-2/3 h-72 w-72 rounded-full bg-cyan-200/15 blur-[100px]" />
      </div>

      <div className="glass-card relative w-full max-w-md overflow-hidden p-8 animate-scale-in">
        <button
          onClick={onClose}
          className="absolute left-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Fingerprint visual */}
        <div className="flex flex-col items-center">
          <div className="relative grid h-32 w-32 place-items-center">
            {/* Pulse rings */}
            <span className="absolute inset-0 rounded-full border border-blue-300/40 animate-pulse-ring" />
            <span className="absolute inset-2 rounded-full border border-blue-300/30 animate-pulse-ring" style={{ animationDelay: '0.4s' }} />
            <span className="absolute inset-4 rounded-full border border-blue-300/20 animate-pulse-ring" style={{ animationDelay: '0.8s' }} />

            {/* Rotating ring */}
            <span className={ringClass} />

            {/* Fingerprint icon */}
            <div className={iconWrapClass}>
              <Fingerprint className={iconClass} />
              {/* Scan line */}
              {scanning && (
                <span className="absolute inset-x-2 h-0.5 bg-blue-500/80 shadow-[0_0_8px_rgba(37,99,235,0.8)] animate-scan" />
              )}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-blue-600">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-bold tracking-widest uppercase">Secure Access</span>
          </div>

          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">بوابة الدخول الآمنة</h2>
          <p className="mt-1.5 text-center text-sm text-slate-500">
            منطقة الإدارة — مخصصة للمصرّح لهم فقط
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={status === 'submitting'}
                className="w-full rounded-xl border border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-blue-400 focus:bg-blue-50/30"
                placeholder="admin@zmiras.com"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={status === 'submitting'}
                className="w-full rounded-xl border border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-blue-400 focus:bg-blue-50/30"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
          </div>

          {status === 'error' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600 animate-fade-in">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/40 disabled:opacity-70"
          >
            <span className="relative flex items-center justify-center gap-2">
              {status === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التحقق...
                </>
              ) : (
                <>
                  <Fingerprint className="h-4 w-4" />
                  الدخول إلى لوحة التحكم
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </>
              )}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
