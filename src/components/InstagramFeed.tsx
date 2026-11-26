import { site } from '@/lib/site';
import { Instagram } from './icons';
import Reveal from './Reveal';

interface IgItem {
  id: string;
  permalink: string;
  media_url: string;
  thumbnail_url?: string;
  media_type: string;
  caption?: string;
}

/*
  Instagram integration.
  - INSTAGRAM_ACCESS_TOKEN (server-only, read at build time) → latest posts from the Instagram Graph API.
  - NEXT_PUBLIC_INSTAGRAM_URL → profile link for the "Pratite nas" button.
  Without a token the section shows photos from Gigant's own listings instead, clearly labelled.
*/
async function fetchPosts(): Promise<IgItem[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  try {
    const res = await fetch(
      `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=6&access_token=${encodeURIComponent(token)}`,
    );
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { data?: IgItem[] };
    return (json.data ?? []).slice(0, 6);
  } catch (e) {
    console.warn('[gigant] Instagram feed unavailable:', (e as Error).message);
    return [];
  }
}

export default async function InstagramFeed({ fallback }: { fallback: { href: string; image: string; title: string }[] }) {
  const posts = await fetchPosts();
  const live = posts.length > 0;
  const tiles = live
    ? posts.map((p) => ({ href: p.permalink, src: p.media_type === 'VIDEO' ? p.thumbnail_url ?? p.media_url : p.media_url, title: p.caption ?? 'Instagram objava', ext: true }))
    : fallback.slice(0, 6).map((f) => ({ href: f.href, src: `${f.image}-m.jpg`, title: f.title, ext: false }));

  return (
    <section className="wrap gutter section-y">
      <Reveal className="flex flex-col gap-[2rem] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-[0.6rem] text-[1.6rem] md:text-15 font-semibold">
            <Instagram className="size-[2rem] md:size-[1.2rem]" /> {live || site.instagram ? 'Instagram' : 'Iz naše ponude'}
          </p>
          <h2 className="mt-[1rem] md:mt-[0.6rem] text-[4rem] md:text-54 font-medium leading-[1] tight">
            {live || site.instagram ? (
              <>
                Pratite <span className="text-mute">Gigant</span>
              </>
            ) : (
              <>
                Pogledajte <span className="text-mute">ponudu</span>
              </>
            )}
          </h2>
        </div>
        {site.instagram && (
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener"
            className="inline-flex h-[5.4rem] md:h-[2.93rem] w-fit items-center gap-[0.8rem] rounded-pill bg-ink px-[2.4rem] md:px-[1.5rem] text-[1.6rem] md:text-13 font-medium text-white"
          >
            <Instagram className="size-[2rem] md:size-[1.1rem]" /> Pratite nas na Instagramu
          </a>
        )}
      </Reveal>
      <div className="mt-[3rem] md:mt-[2.6rem] grid grid-cols-2 md:grid-cols-6 gap-[0.6rem] md:gap-[0.6rem]">
        {tiles.map((t, i) => (
          <Reveal key={t.href + i} delay={i * 0.04}>
            <a
              href={t.href}
              {...(t.ext ? { target: '_blank', rel: 'noopener' } : {})}
              className="group relative block aspect-square overflow-hidden bg-paper"
              aria-label={t.title.slice(0, 80)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/25" />
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
