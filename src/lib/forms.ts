import { site } from './site';

/*
  Forms on a static site. When NEXT_PUBLIC_FORM_ENDPOINT is set (e.g. a Formspree, Basin or
  Supabase Edge Function URL that accepts JSON), submissions are POSTed there.
  Without it, the visitor's e-mail app opens with the message filled in, addressed to info@gigant.ba.
*/
export type FormResult = 'sent' | 'mailto' | 'error';

export async function submitForm(subject: string, fields: Record<string, string>): Promise<FormResult> {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: subject, ...fields }),
      });
      return res.ok ? 'sent' : 'error';
    } catch {
      return 'error';
    }
  }
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mailto';
}
