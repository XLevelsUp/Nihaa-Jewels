// Compact Instagram band with the 3 latest reels (a row on tablet and desktop, a swipe strip on phones), fetched from Meta every half hour and hidden on the live site when unavailable.

import InstagramReels, { type ReelCardData } from './InstagramReels';
import { getInstagramReels } from '@/lib/instagram';

const REEL_COUNT = 3;

function InstagramGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function firstLine(caption: string) {
  const line = caption.split('\n')[0].replace(/#[\p{L}\p{N}_]+/gu, '').trim();
  return line.length > 90 ? `${line.slice(0, 88).trimEnd()}…` : line;
}

export default async function InstagramFeed() {
  const { username, profileUrl, posts, problem } = await getInstagramReels(REEL_COUNT);

  if (posts.length === 0) {
    if (process.env.NODE_ENV === 'production') return null;
    return (
      <section aria-label="Instagram reels setup" className="surface-page pt-12 md:pt-20">
        <div className="container-wide">
          <div className="p-6 text-center" style={{ border: '1px dashed var(--c-border-firm)', background: 'var(--c-product-card)' }}>
            <p className="lux-eyebrow">Instagram reels (visible in development only)</p>
            <p className="lux-body mx-auto mt-3 text-center text-[0.88rem]">{problem ?? 'Instagram returned no reels.'}</p>
          </div>
        </div>
      </section>
    );
  }

  const reels: ReelCardData[] = posts.map((p) => ({
    id: p.id,
    videoUrl: `/api/instagram/reels/video/${p.id}`,
    posterUrl: `/_next/image?url=${encodeURIComponent(p.imageUrl)}&w=640&q=75`,
    permalink: p.permalink,
    text: firstLine(p.caption),
    dateLabel: new Date(p.postedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }),
  }));
  const handle = username ? `@${username}` : 'Instagram';

  return (
    <section aria-labelledby="instagram-heading" className="chrome-block mt-12 overflow-hidden py-10 md:mt-20 md:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(50rem 22rem at 50% 60%, rgba(241, 221, 180, 0.12), transparent 70%)' }}
      />
      <div className="container-wide relative">
        <div className="mx-auto mb-6 flex max-w-3xl items-end justify-between gap-4 md:mb-8">
          <div>
            <p className="lux-eyebrow flex items-center gap-2" style={{ color: '#F1DDB4' }}>
              <InstagramGlyph size={14} />
              Latest reels
            </p>
            <h2 id="instagram-heading" className="lux-display mt-1" style={{ fontSize: 'clamp(1.4rem, 2.4vw, 2rem)', color: '#FFF8EC' }}>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F1DDB4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F1DDB4]"
                aria-label={`${handle} on Instagram. Opens in a new tab.`}
              >
                {handle}
              </a>
            </h2>
          </div>
          <div className="shrink-0">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.6)] transition-[filter,transform] duration-300 hover:brightness-110 motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F1DDB4]"
              style={{ background: '#F1DDB4', color: '#5E001A' }}
              aria-label={`Follow ${handle} on Instagram. Opens in a new tab.`}
            >
              <InstagramGlyph size={16} />
              Follow
            </a>
          </div>
        </div>

        <InstagramReels reels={reels} />
      </div>
    </section>
  );
}
