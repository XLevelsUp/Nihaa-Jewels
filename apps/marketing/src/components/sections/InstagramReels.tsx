'use client';
// Velvet-showcase reels: the latest is larger in the centre and plays when in view, the two beside it play on hover or keyboard focus; every card can be paused and nothing moves for reduced-motion users (WCAG 2.2.2, 2.3.3).

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export interface ReelCardData {
  id: string;
  videoUrl: string;
  posterUrl: string;
  permalink: string;
  text: string;
  dateLabel: string;
}

const CHAMPAGNE = '#F1DDB4';
const CREAM = '#FFF8EC';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function ReelCard({ reel, featured, className }: { reel: ReelCardData; featured: boolean; className: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const pause = (reset = false) => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    if (reset) v.currentTime = 0;
    setPlaying(false);
  };

  useEffect(() => {
    if (!featured || reducedMotion || userPaused || !cardRef.current) return;
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()), { threshold: 0.5 });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [featured, reducedMotion, userPaused]);

  const previewOn = () => {
    if (!featured && !reducedMotion && !userPaused) play();
  };
  const previewOff = () => {
    if (!featured && !userPaused) pause(true);
  };

  const toggle = () => {
    if (playing) {
      pause();
      setUserPaused(true);
    } else {
      setUserPaused(false);
      play();
    }
  };

  const label = reel.text || 'Sakthi Chains reel';

  return (
    <li className={className}>
      <div
        ref={cardRef}
        className="group relative aspect-[3/4] overflow-hidden rounded-2xl transition-[transform,box-shadow,border-color] duration-500 ease-out motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1 hover:border-[#F1DDB4] focus-within:border-[#F1DDB4]"
        style={{
          border: `1px solid ${featured ? 'rgba(241, 221, 180, 0.85)' : 'rgba(241, 221, 180, 0.4)'}`,
          background: 'rgba(20, 6, 8, 0.4)',
          boxShadow: featured ? '0 30px 60px -24px rgba(0, 0, 0, 0.7)' : '0 20px 40px -24px rgba(0, 0, 0, 0.6)',
        }}
        onMouseEnter={previewOn}
        onMouseLeave={previewOff}
        onFocus={previewOn}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) previewOff();
        }}
      >
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.posterUrl}
          muted
          loop
          playsInline
          preload={featured ? 'metadata' : 'none'}
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover"
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(20, 6, 8, 0.25) 0%, rgba(20, 6, 8, 0) 22%, rgba(20, 6, 8, 0) 50%, rgba(20, 6, 8, 0.9) 100%)' }}
        />

        {featured && (
          <span
            className="absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.2em]"
            style={{ background: CHAMPAGNE, color: 'var(--c-burgundy)' }}
          >
            Latest
          </span>
        )}

        <span className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 block ${featured ? 'p-4 md:p-5' : 'p-3 md:p-4'}`} style={{ color: CREAM }}>
          {reel.text && (
            <span className={`line-clamp-2 block leading-snug ${featured ? 'text-[0.9rem]' : 'text-[0.8rem]'}`} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
              {reel.text}
            </span>
          )}
          <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.2em]" style={{ color: CHAMPAGNE }}>
            {reel.dateLabel}
          </span>
        </span>

        <a
          href={reel.permalink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Watch on Instagram: ${label}, ${reel.dateLabel}. Opens in a new tab.`}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#F1DDB4]"
        />

        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? 'Pause' : 'Play'} reel: ${label}`}
          aria-pressed={playing}
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full backdrop-blur-sm transition-colors duration-300 hover:bg-[rgba(20,6,8,0.8)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1DDB4]"
          style={{ background: 'rgba(20, 6, 8, 0.55)', color: CREAM, border: '1px solid rgba(241, 221, 180, 0.6)' }}
        >
          {playing ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" className="translate-x-px" />}
        </button>
      </div>
    </li>
  );
}

export default function InstagramReels({ reels }: { reels: ReelCardData[] }) {
  const sideOrder = ['md:order-1', 'md:order-3'];
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-auto md:grid md:max-w-3xl md:grid-cols-[1fr_1.25fr_1fr] md:items-center md:gap-5 md:overflow-visible md:px-0 md:pb-0">
      {reels.map((reel, i) => (
        <ReelCard
          key={reel.id}
          reel={reel}
          featured={i === 0}
          className={`w-[52%] shrink-0 snap-center sm:w-[36%] md:w-auto ${i === 0 ? 'md:order-2' : sideOrder[i - 1] ?? ''}`}
        />
      ))}
    </ul>
  );
}
