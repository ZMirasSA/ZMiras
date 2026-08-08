import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const ADMIN_EMAIL = 'admin@zmiras.com';
const ADMIN_PASSWORD = 'HAmza2001';
const STORAGE_KEY = 'zmiras_admin_session';

interface AuthUser {
  email: string;
  role: string;
}

interface AuthContextValue {
  session: AuthUser | null;
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSession(JSON.parse(stored));
    } catch {
      // ignore parse errors
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const user: AuthUser = { email: ADMIN_EMAIL, role: 'admin' };
      setSession(user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      return { error: null };
    }
    return { error: 'بيانات الدخول غير صحيحة' };
  };

  const signOut = async () => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ session, user: session, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
