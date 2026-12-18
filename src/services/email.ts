import { z } from 'zod';
import { query, timestamp } from '../db/repository';
import type { Bindings } from '../types';

type Delivery = { state: 'mocked' | 'accepted' | 'failed' | 'uncertain'; providerId?: string };
type Email = { to: string; subject: string; text: string; key: string };

export function emailMode(env: Bindings) {
  if (env.APP_ENV === 'local') return 'mock';
  if (env.APP_ENV !== 'production') return 'disabled';
  return env.EMAIL_MODE === 'resend' && env.EMAIL_FROM && env.EMAIL_API_KEY ? 'resend' : 'disabled';
}

export async function sendEmail(env: Bindings, email: Email): Promise<Delivery> {
  if (!z.email().safeParse(email.to).success) return { state: 'failed' };
  const mode = emailMode(env);
  if (mode === 'mock') return { state: 'mocked' };
  if (mode === 'disabled') return { state: 'failed' };
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + (env.EMAIL_API_KEY ?? '').trim(), 'Content-Type': 'application/json', 'Idempotency-Key': email.key },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: [email.to], subject: email.subject, text: email.text }),
    });
    if (response.status >= 500 || response.status === 409) {
      console.warn(JSON.stringify({ emailError: 'resend_transient', status: response.status }));
      return { state: 'uncertain' };
    }
    if (!response.ok) {
      console.warn(JSON.stringify({ emailError: 'resend_rejected', status: response.status }));
      return { state: 'failed' };
    }
    const result = z.object({ id: z.string().min(1).max(100) }).safeParse(await response.json());
    return result.success ? { state: 'accepted', providerId: result.data.id } : { state: 'uncertain' };
  } catch (err) {
    console.warn(JSON.stringify({ emailError: 'resend_exception', name: err instanceof Error ? err.name : 'unknown' }));
    return { state: 'uncertain' };
  }
}

export async function reply(env: Bindings, messageId: number, recipient: string, body: string, key: string) {
  if (emailMode(env) === 'disabled') return 'failed';
  // The same submission key cannot claim delivery twice, including when a Worker stops mid-attempt.
  const inserted = await query(env.DB, `INSERT INTO inquiry_replies (id, message_id, reply_body, created_at, delivery_state)
    VALUES (?, ?, ?, ?, 'sending') ON CONFLICT(id) DO NOTHING RETURNING id`,
  [key, messageId, body, timestamp()]).first();
  if (!inserted) {
    return await query(env.DB, 'SELECT delivery_state FROM inquiry_replies WHERE id = ? AND message_id = ?',
      [key, messageId]).first<string>('delivery_state') ?? 'failed';
  }
  const delivery = await sendEmail(env, { to: recipient, subject: 'Re: Your inquiry to Tech Titans', text: body, key: 'inquiry/' + key });
  await env.DB.batch([
    query(env.DB, 'UPDATE inquiry_replies SET delivery_state = ?, provider_id = ? WHERE id = ?',
      [delivery.state, delivery.providerId ?? null, key]),
    query(env.DB, `UPDATE contact_messages SET reply_note = ?, reply_delivery_status = ?,
      status = CASE WHEN ? = 'accepted' THEN 'REPLIED' ELSE status END,
      replied_at = CASE WHEN ? = 'accepted' THEN ? ELSE replied_at END WHERE id = ?`,
    [body, delivery.state.toUpperCase(), delivery.state, delivery.state, timestamp(), messageId]),
  ]);
  return delivery.state;
}
