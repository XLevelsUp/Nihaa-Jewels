'use client';
// Silent looping slot video: the description lives on a role="img" wrapper (video may not carry that role), a pause button satisfies WCAG 2.2.2, and reduced-motion users get the still first frame.

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface AmbientVideoProps {
  src: string;
  label: string;
  fit: 'cover' | 'contain';
  className?: string;
}

export default function AmbientVideo({ src, label, fit, className = '' }: AmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [insideLink, setInsideLink] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setInsideLink(Boolean(v.closest('a, button')));
    v.muted = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.play().catch(() => {});
  }, []);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={`absolute inset-0 h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
      />
      {!insideLink && (
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause video: ${label}` : `Play video: ${label}`}
        aria-pressed={playing}
        className="absolute bottom-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF8EC]"
        style={{ background: 'rgba(20, 6, 8, 0.55)', color: '#FFF8EC', border: '1px solid rgba(241, 221, 180, 0.6)' }}
      >
        {playing ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" className="translate-x-px" />}
      </button>
      )}
    </div>
  );
}
