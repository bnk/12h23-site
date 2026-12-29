'use client';

import { useState } from 'react';
import { AXES } from '../lib/axes';

const MESSAGES = {
  sent: 'Request received.',
  invalid: 'Enter a valid email address.',
  limited: 'Too many requests. Try again later.',
  error: 'Something went wrong. Your request was not saved.',
};
type Status = keyof typeof MESSAGES | 'idle' | 'sending';

const field = 'h-[52px] w-full rounded-lg border border-field bg-panel px-4';

export function AccessForm() {
  const [status, setStatus] = useState<Status>('idle');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setStatus('sending');
    try {
      const res = await fetch('/api/access', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      setStatus(res.ok ? 'sent' : res.status === 400 ? 'invalid' : res.status === 429 ? 'limited' : 'error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <form onSubmit={submit} method="post" action="/api/access" className="flex w-full max-w-[560px] flex-col gap-4">
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" className={field} />
      <label htmlFor="axis">Area of interest (optional)</label>
      <select id="axis" name="axis" className={field}>
        <option value="any">Any</option>
        {AXES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      <div aria-hidden="true" className="hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={status === 'sending'} className="h-[52px] rounded-lg bg-accent font-semibold text-accent-ink disabled:opacity-60">Request access</button>
      <p className="text-sm text-muted">Your email is only used to answer this request and is deleted after 3 years. To have it erased sooner, write to{' '}
        <a href="mailto:hello@12h23.com" className="underline hover:text-accent">hello@12h23.com</a>.</p>
      <p role="status" className="min-h-6 text-[15px] text-accent">{status in MESSAGES ? MESSAGES[status as keyof typeof MESSAGES] : ''}</p>
    </form>
  );
}
