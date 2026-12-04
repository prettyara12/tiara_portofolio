import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { profile } from '../data/profile';

interface Msg {
  role: 'user' | 'model';
  text: string;
}

const suggestions = [
  'Siapa Tiara?',
  'Apa saja project-nya?',
  'Skill apa yang dikuasai?',
  'Bagaimana cara menghubungi Tiara?'
];

const greeting: Msg = {
  role: 'model',
  text: `Halo! Aku asisten portofolio ${profile.firstName} 👋 Tanyakan apa saja tentang project, skill, pengalaman, atau cara menghubunginya.`
};

const errorText: Record<string, string> = {
  not_configured: 'Chatbot belum aktif saat ini. Silakan hubungi Tiara lewat form kontak di bawah.',
  rate_limited: 'Terlalu banyak pesan dalam waktu singkat. Coba lagi sebentar lagi ya.',
  busy: 'Asisten sedang sibuk. Coba lagi beberapa saat lagi.'
};

export const Chatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([greeting]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, 500);
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // the greeting is UI-only; the API wants the conversation to start with a user turn
        body: JSON.stringify({ messages: next.slice(1) })
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(
          errorText[data.error ?? ''] ?? 'Maaf, terjadi kendala. Coba lagi sebentar lagi ya.'
        );
      }
      setMessages([...next, { role: 'model', text: data.reply }]);
    } catch (e) {
      setMessages([
        ...next,
        {
          role: 'model',
          text: e instanceof Error && e.message ? e.message : 'Maaf, terjadi kendala. Coba lagi ya.'
        }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onlyGreeting = messages.length === 1;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Chat dengan asisten ${profile.firstName}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-2xl sm:right-6"
          >
            <header className="flex items-center gap-3 border-b border-line bg-card/70 px-4 py-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl leading-none">Ask {profile.firstName}</p>
                <p className="mt-1 text-xs text-muted">Asisten portofolio · AI</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup chat"
                className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-line/60 hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </header>

            <div
              ref={listRef}
              data-lenis-prevent
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-br-md bg-ink text-paper'
                        : 'rounded-bl-md border border-line bg-card/70 text-ink'
                    }`}
                  >
                    {m.text}
                  </p>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start" aria-live="polite">
                  <p className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-card/70 px-3.5 py-2.5 text-sm text-muted">
                    <Loader2 className="size-3.5 animate-spin" /> Mengetik…
                  </p>
                </div>
              )}
              {onlyGreeting && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 border-t border-line bg-card/40 p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Tanya seputar portofolio…"
                aria-label="Pesan"
                disabled={busy}
                className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Kirim"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Tutup chat' : `Buka chat dengan asisten ${profile.firstName}`}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-50 grid size-14 place-items-center rounded-full bg-ink text-paper shadow-xl transition-all duration-300 hover:scale-105 hover:bg-accent hover:text-accent-ink sm:right-6"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </>
  );
};
