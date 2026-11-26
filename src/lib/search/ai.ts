import type { Criteria } from './criteria';
import { sanitizeCriteria } from './sanitize';

/*
  Client side of the AI assistant.
  The AI is used only to *interpret* the conversation into structured search criteria;
  listings always come from the deterministic search over the real catalogue.

  Enabled when NEXT_PUBLIC_AI_ENABLED=1 (and the site runs in server mode with ANTHROPIC_API_KEY
  set, see README). Otherwise the finder works as a standard filter search and says so.
*/

export const AI_ENABLED = process.env.NEXT_PUBLIC_AI_ENABLED === '1';
const ENDPOINT = process.env.NEXT_PUBLIC_AI_ENDPOINT || '/api/ai-search/';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiAnswer {
  reply: string;
  criteria: Criteria;
  /** the model asks a question instead of searching (e.g. buy or rent?) */
  needsAnswer: boolean;
}

export async function askAssistant(history: ChatTurn[], criteria: Criteria, signal?: AbortSignal): Promise<AiAnswer> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history.slice(-12), criteria }),
    signal,
  });
  if (res.status === 429) throw new Error('limit');
  if (!res.ok) throw new Error(`ai ${res.status}`);
  const data = (await res.json()) as { reply?: unknown; criteria?: unknown; needsAnswer?: unknown };
  return {
    reply: typeof data.reply === 'string' ? data.reply.slice(0, 1200) : '',
    criteria: sanitizeCriteria(data.criteria),
    needsAnswer: data.needsAnswer === true,
  };
}
