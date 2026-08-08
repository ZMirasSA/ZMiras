import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, Phone, ExternalLink, Info } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Service, FAQItem, SettingsMap } from '@/lib/types';

interface Message {
  role: 'bot' | 'user';
  text: string;
  chips?: string[];
  action?: { label: string; type: 'contact' | 'service' | 'detail'; url?: string; serviceId?: string };
}

interface ChatbotProps {
  settings?: SettingsMap | null;
  onViewService?: (service: Service) => void;
}

export function Chatbot({ settings, onViewService }: ChatbotProps) {
  const [open, setOpen] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    Promise.all([
      supabase.from('services').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('faqs').select('*').eq('is_active', true).order('display_order', { ascending: true }),
    ]).then(([svcRes, faqRes]) => {
      if (svcRes.data) setServices(svcRes.data as Service[]);
      if (faqRes.data) setFaqs(faqRes.data as FAQItem[]);
    });
  }, []);

  const contactEmail = settings?.contact_email ?? 'contact@zmiras.com';
  const contactPhone = settings?.contact_phone ?? '';

  useEffect(() => {
    if (initRef.current || (services.length === 0 && faqs.length === 0)) return;
    initRef.current = true;

    const serviceNames = services.map((s) => s.title);
    const initChips = [
      'ما هي خدماتكم؟',
      ...serviceNames.slice(0, 2),
      ...(faqs.length > 0 ? [faqs[0].question] : []),
      'كيف أتواصل معكم؟',
    ];

    setMessages([
      {
        role: 'bot',
        text: 'مرحباً بك في ZMiras! أنا مساعدك الذكي. أساعدك بناءً على خدمات وأسئلة منصتنا فقط. اختر سؤالاً من الأسفل أو اكتب استفسارك مباشرة.',
        chips: initChips,
      },
    ]);
  }, [services, faqs]);

  useEffect(() => {
    if (open) setUnread(false);
  }, [open]);

  useEffect(() => {
    const t = setTimeout(() => { if (!open) setUnread(true); }, 5000);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  function getReply(userText: string): Message {
    const t = userText.trim().toLowerCase();

    if (/مرحبا|السلام|اهلا|هاي|hello|hi|صباح|مساء/.test(t)) {
      return {
        role: 'bot',
        text: 'مرحباً بك! يسعدني مساعدتك. يمكنني الإجابة عن أي سؤال يخص خدماتنا أو الأسئلة الشائعة في منصتنا. ماذا تريد أن تعرف؟',
        chips: [
          'ما هي خدماتكم؟',
          ...(faqs.length > 0 ? [faqs[0].question] : []),
          'كيف أتواصل معكم؟',
        ],
      };
    }

    if (/تواصل|واتساب|هاتف|ايميل|بريد|اتصل|كيف اوصل|اين|phone|email|contact|whatsapp/.test(t)) {
      return {
        role: 'bot',
        text: `يمكنك التواصل معنا عبر:\n\n• زر واتساب العائم في الزاوية\n• البريد الإلكتروني: ${contactEmail}${contactPhone ? `\n• الهاتف: ${contactPhone}` : ''}\n• قسم "تواصل معنا" في أسفل الصفحة\n\nفريقنا متاح للرد خلال 24 ساعة.`,
        chips: ['ما هي خدماتكم؟', 'كم تستغرق مدة التنفيذ؟', 'هل تقدمون ضمان؟'],
        action: { label: 'انتقل إلى قسم التواصل', type: 'contact' },
      };
    }

    if (/خدمات|تقدمون|تعملون|ماذا|أنواع|اقسام|services/.test(t)) {
      if (services.length === 0) {
        return { role: 'bot', text: 'لا توجد خدمات منشورة حالياً. تابعنا قريباً!' };
      }
      const lines = services.map((s, i) => `${i + 1}. ${s.title} — ${s.description}`);
      return {
        role: 'bot',
        text: `نقدم في ZMiras باقة متكاملة من الخدمات الرقمية:\n\n${lines.join('\n')}\n\nاختر أي خدمة لمعرفة المزيد:`,
        chips: services.map((s) => s.title).slice(0, 4),
      };
    }

    const matchedService = services.find((s) => {
      const title = s.title.toLowerCase();
      const words = s.title.split(/\s+/).filter((w) => w.length > 2);
      return words.some((w) => t.includes(w.toLowerCase())) || t.includes(title) || title.includes(t);
    });

    if (matchedService) {
      const features = matchedService.features.length > 0
        ? '\n\n• ' + matchedService.features.join('\n• ')
        : '';
      const hasAffiliate = matchedService.affiliate_url && matchedService.affiliate_url.trim() !== '';
      return {
        role: 'bot',
        text: `${matchedService.title}:\n\n${matchedService.description}${features}\n\nيمكنك عرض التفاصيل الكاملة والأسئلة الشائعة الخاصة بهذه الخدمة.`,
        chips: ['ما هي خدماتكم؟', 'كيف أتواصل معكم؟', ...(faqs.length > 0 ? [faqs[0].question] : [])],
        action: { label: 'عرض تفاصيل الخدمة', type: 'detail', serviceId: matchedService.id },
      };
    }

    const matchedFAQ = faqs.find((f) => {
      const q = f.question.toLowerCase();
      const words = f.question.split(/\s+/).filter((w) => w.length > 2);
      return words.some((w) => t.includes(w.toLowerCase())) || t.includes(q) || q.includes(t);
    });

    if (matchedFAQ) {
      const otherFaqs = faqs.filter((f) => f.id !== matchedFAQ.id).slice(0, 3).map((f) => f.question);
      return {
        role: 'bot',
        text: matchedFAQ.answer,
        chips: ['ما هي خدماتكم؟', ...otherFaqs, 'كيف أتواصل معكم؟'],
      };
    }

    if (/شكر|ممتاز|رائع|شكرا|يعطيك|تسلم|thanks|thank/.test(t)) {
      return {
        role: 'bot',
        text: 'شكراً لك! نحن دائماً في خدمتك. هل لديك أي استفسار آخر؟',
        chips: ['ما هي خدماتكم؟', ...(faqs.length > 0 ? [faqs[0].question] : []), 'كيف أتواصل معكم؟'],
      };
    }

    const faqChips = faqs.slice(0, 3).map((f) => f.question);
    return {
      role: 'bot',
      text: 'لم أجد إجابة مطابقة في منصتنا. يمكنك اختيار أحد المواضيع التالية للإجابة الفورية:',
      chips: ['ما هي خدماتكم؟', ...faqChips, 'كيف أتواصل معكم؟'],
    };
  }

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = getReply(text);
      setMessages((m) => [...m, reply]);
      setTyping(false);
    }, 500 + Math.random() * 400);
  };

  const handleAction = (action: NonNullable<Message['action']>) => {
    if (action.type === 'contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setOpen(false);
    } else if (action.type === 'service' && action.url) {
      window.open(action.url, '_blank', 'noopener,noreferrer');
    } else if (action.type === 'detail' && action.serviceId) {
      const svc = services.find((s) => s.id === action.serviceId);
      if (svc) {
        setOpen(false);
        onViewService?.(svc);
      }
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-blue-500/40 animate-bounce-soft"
        aria-label="المحادثة"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {unread && !open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
            1
          </span>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-5 z-40 flex h-[30rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white/95 shadow-2xl shadow-slate-300/40 backdrop-blur-2xl animate-scale-in">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 bg-gradient-to-l from-blue-50 to-transparent px-4 py-3.5">
            <div className="relative grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white">
              <Bot className="h-5 w-5" />
              <span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                مساعد ZMiras الذكي
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <div className="text-[10px] text-emerald-600">متصل الآن — يجيب من محتوى المنصة</div>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50/50 px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className="space-y-2">
                <div className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    m.role === 'bot' ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {m.role === 'bot' ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                  </div>
                  <div className={`max-w-[78%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === 'bot'
                      ? 'rounded-bl-md border border-slate-200 bg-white text-slate-700 shadow-sm'
                      : 'rounded-br-md bg-blue-600 text-white font-medium shadow-md shadow-blue-500/20'
                  }`}>
                    {m.text}
                  </div>
                </div>

                {m.action && (
                  <button
                    onClick={() => handleAction(m.action!)}
                    className="mr-9 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition-transform hover:scale-105"
                  >
                    {m.action.type === 'contact' ? <Phone className="h-3.5 w-3.5" /> : m.action.type === 'detail' ? <Info className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
                    {m.action.label}
                  </button>
                )}

                {m.chips && m.chips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pr-9">
                    {m.chips.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => send(chip)}
                        className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-medium text-blue-600 transition-all hover:bg-blue-100 hover:border-blue-300"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="flex items-end gap-2">
                <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب رسالتك..."
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-400 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-blue-500 text-white transition-transform hover:scale-105 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
