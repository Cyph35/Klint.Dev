import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { statusLabel, type Status } from '../content';

const reduceQuery = '(prefers-reduced-motion: reduce)';

export function useReducedMotion() {
  const [reduce, setReduce] = useState(() => matchMedia(reduceQuery).matches);
  useEffect(() => {
    const mq = matchMedia(reduceQuery);
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

// One rounded box in the grid. "i" staggers the entrance animation.
export function Tile({
  i,
  className = '',
  style,
  detail,
  children,
}: {
  i: number;
  className?: string;
  style?: CSSProperties;
  detail?: string; // id of the popup this tile opens (see Dialog.tsx)
  children: ReactNode;
}) {
  return (
    <section data-detail={detail} className={`tile ${className}`} style={{ ...style, '--i': i } as CSSProperties}>
      {children}
    </section>
  );
}

export function Pill({ status, className = '' }: { status: Status; className?: string }) {
  return (
    <span className={`pill ${className}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${status === 'live' ? 'bg-live' : 'bg-amber'}`} />
      {statusLabel[status]}
    </span>
  );
}

// Moving pictures must be pausable (WCAG 2.2.2). Sits in the tile's corner.
export function PauseButton({ name, paused, onToggle, light }: { name: string; paused: boolean; onToggle: () => void; light?: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${paused ? 'Play' : 'Pause'} ${name} preview`}
      className={`pause absolute right-4 bottom-4 z-10 grid size-8 place-items-center rounded-full backdrop-blur transition-colors ${
        light ? 'bg-white/15 text-white hover:bg-white/30' : 'bg-black/10 hover:bg-black/20'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-current">
        {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
      </svg>
    </button>
  );
}

// Shared play/pause state for a tile's moving picture.
export function usePlayback() {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  return { reduce, paused, stopped: reduce || paused, toggle: () => setPaused((p) => !p) };
}

// Plays only while on screen and not stopped (stopped = paused or reduced motion; poster stays).
export function AutoVideo({
  src,
  poster,
  alt,
  className,
  stopped,
}: {
  src: string;
  poster: string;
  alt: string;
  className?: string;
  stopped: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (stopped) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      threshold: 0.2,
    });
    io.observe(v);
    return () => io.disconnect();
  }, [stopped]);

  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" role="img" aria-label={alt} className={`skeleton ${className ?? ''}`} />;
}

// Screenshots that cross-fade every few seconds.
export function Slides({ srcs, alt, stopped }: { srcs: string[]; alt: string; stopped: boolean }) {
  const [n, setN] = useState(0);
  const [reach, setReach] = useState(1); // only the showing screenshot and the next one load, not all at once
  useEffect(() => {
    if (stopped || srcs.length < 2) return;
    const id = setInterval(() => setN((x) => (x + 1) % srcs.length), 2600);
    return () => clearInterval(id);
  }, [stopped, srcs.length]);
  useEffect(() => setReach((r) => Math.max(r, n + 1)), [n]);

  return (
    <div role="img" aria-label={alt} className="skeleton relative size-full">
      {srcs.map((src, k) => (
        <img
          key={src}
          src={k <= reach ? src : undefined}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition-opacity duration-500"
          style={{ opacity: k === n ? 1 : 0 }}
        />
      ))}
    </div>
  );
}

// Things you can say to a voice app, one at a time, over a moving waveform.
export function Prompts({ items, stopped, top }: { items: { say: string; does: string }[]; stopped: boolean; top?: ReactNode }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (stopped || items.length < 2) return;
    const id = setInterval(() => setN((x) => (x + 1) % items.length), 3200);
    return () => clearInterval(id);
  }, [stopped, items.length]);

  return (
    <div className="voice">
      {top && <div className="voice-top">{top}</div>}
      <Wave stopped={stopped} />
      <ul className="sr-only">
        {items.map((p) => (
          <li key={p.say}>
            "{p.say}": {p.does}
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="relative mt-6 h-24">
        {items.map((p, k) => (
          <div
            key={p.say}
            className="absolute inset-x-0 top-0 transition-[opacity,translate] duration-500"
            style={{ opacity: k === n ? 1 : 0, translate: k === n ? '0 0' : '0 10px' }}
          >
            <p className="text-[26px] leading-8 font-semibold tracking-[-0.025em] text-balance">“{p.say}”</p>
            <p className="mt-2 text-(--muted)">{p.does}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Decorative bars. Heights are fixed so it looks like speech, not noise.
const bars = [3, 6, 10, 7, 12, 18, 11, 22, 15, 26, 19, 30, 22, 16, 27, 20, 13, 24, 17, 10, 19, 12, 8, 14, 9, 5, 8, 4];
export function Wave({ stopped, className = '' }: { stopped: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`wave ${stopped ? 'wave-still' : ''} ${className}`}>
      {bars.map((h, k) => (
        <span key={k} style={{ '--h': h, '--k': k } as CSSProperties} />
      ))}
    </div>
  );
}
