import React, { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { contact } from '../data/profile';

/**
 * Sends the visitor's message to the owner's inbox through Web3Forms (no backend needed).
 * Set VITE_WEB3FORMS_KEY in `.env` / the hosting dashboard. Without a key the form falls back
 * to opening the visitor's mail app with the message pre-filled, so it never silently fails.
 */
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
const ENDPOINT = 'https://api.web3forms.com/submit';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const field =
  'w-full rounded-xl border border-line bg-paper/60 px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60';
const labelCls = 'mb-2 block text-xs uppercase tracking-[0.18em] text-muted';

export const ContactForm: React.FC = () => {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const subject = String(data.get('subject') ?? '').trim() || 'Message from portfolio';
    const message = String(data.get('message') ?? '').trim();

    // honeypot: real visitors never fill this in
    if (data.get('botcheck')) return;

    if (!ACCESS_KEY) {
      const body = `${message}\n\n— ${name} (${email})`;
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus('sending');
    setError('');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          from_name: 'Portfolio contact form',
          subject: `[Portfolio] ${subject}`,
          name,
          email,
          message
        })
      });
      const json = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !json.success) throw new Error(json.message || 'Request failed');
      form.reset();
      setStatus('sent');
    } catch {
      setError(`Couldn’t send your message. Please try again or email me at ${contact.email}.`);
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div
        role="status"
        className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-line bg-card/60 p-8 text-center"
      >
        <CheckCircle2 className="size-12 text-accent" />
        <h3 className="mt-5 font-serif text-3xl">Message sent!</h3>
        <p className="mt-2 max-w-xs text-muted">
          Thanks for reaching out. I’ll get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-6 rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-accent hover:text-accent"
        >
          Send another message
        </button>
      </div>
    );
  }

  const busy = status === 'sending';

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-line bg-card/60 p-6 shadow-sm sm:p-8"
      aria-label="Contact form"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelCls}>
            Name
          </label>
          <input
            id="cf-name"
            name="name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            placeholder="Your name"
            disabled={busy}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelCls}>
            Email
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            placeholder="name@example.com"
            disabled={busy}
            className={field}
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="cf-subject" className={labelCls}>
          Subject
        </label>
        <input
          id="cf-subject"
          name="subject"
          type="text"
          maxLength={120}
          placeholder="Project collaboration / inquiry"
          disabled={busy}
          className={field}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="cf-message" className={labelCls}>
          Message
        </label>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={5}
          maxLength={3000}
          placeholder="Tell me about your project, idea, or timeline…"
          disabled={busy}
          className={`${field} resize-y`}
        />
      </div>

      {/* honeypot */}
      <input
        type="text"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {status === 'error' && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-sm font-medium text-paper transition-colors hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-70"
      >
        {busy ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send message <Send className="size-4" />
          </>
        )}
      </button>
    </form>
  );
};
