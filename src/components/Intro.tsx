import { useEffect, useRef, useState } from 'react';
import { content } from '../content';
import { OpenButton, useOpenDetail, warm } from './Dialog';
import { Tile, useReducedMotion } from './Tile';

export function CopyEmail({ className = '', label = 'Copy email' }: { className?: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const id = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(id);
  }, [state]);

  // Optimistic: say "Copied" at once, then take it back if the browser refuses.
  const copy = async () => {
    setState('copied');
    try {
      await navigator.clipboard.writeText(content.email);
    } catch {
      setState('failed'); // clipboard blocked: the email is still shown in the contact tile
    }
  };

  return (
    <>
      <button type="button" onClick={copy} aria-label={label} className={className}>
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy email'}
      </button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Email copied' : state === 'failed' ? 'Copy failed' : ''}
      </span>
    </>
  );
}

export function Intro({ i }: { i: number }) {
  const { name, role, headline, status, photo, links } = content;
  const docs = links.filter((l) => l.label === 'Resume');
  return (
    <Tile i={i} detail="about" className="intro flex flex-col justify-between gap-6 p-6 sm:p-8 lg:pr-[196px]">
      <div className="flex items-center gap-3">
        {photo && <img src={photo.src} alt="" width={48} height={48} fetchPriority="high" className="wiggle size-12 rounded-full bg-[rgb(128_128_128/0.18)] object-cover" />}
        <p className="leading-5">
          <OpenButton id="about" label={`About ${name}: open details`} className="outline-none">
            <span className="block font-medium">{name}</span>
          </OpenButton>
          <span className="block text-muted">{role}</span>
        </p>
      </div>

      <Shelf />
      <Susan />

      <div>
        <h1 className="max-w-[16ch] text-[clamp(28px,8.6vw,34px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-[44px] lg:text-[56px]">
          {headline}
        </h1>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex gap-2">
            <CopyEmail className="btn btn-solid" />
            {docs.map((d) => (
              <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
                {d.label}
              </a>
            ))}
          </div>
          <p className="flex items-center gap-2 text-muted">
            <span aria-hidden="true" className="pulse size-2 rounded-full bg-live" />
            {status}
          </p>
        </div>
      </div>
    </Tile>
  );
}

// A row of app icons. Each one opens its project.
function Shelf() {
  const open = useOpenDetail();
  return (
    <div>
      <p className="text-[13px] text-muted">Building now</p>
      <ul className="mt-3 flex gap-3 sm:gap-4 lg:gap-3">
        {content.projects.map((p) => (
          <li key={p.id} className="w-[52px] sm:w-14">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${p.name}: open details`}
              onClick={() => open(p.id)}
              onPointerEnter={() => warm(p.id)}
              onFocus={() => warm(p.id)}
              className="shelf-app"
            >
              <span className="shelf-icon" style={{ background: p.theme?.bg ?? p.colors.bg, color: p.theme?.accent ?? p.colors.text }}>
                {p.icon ? (
                  <img src={p.icon} alt="" width={56} height={56} className={`size-full ${p.id === 'jarvis' ? 'scale-[1.22]' : ''}`} />
                ) : (
<WaveMark />
                )}
              </span>
              <span aria-hidden="true" className="mt-1.5 block truncate text-[12px] leading-4 text-muted">
                {p.name.split(' ')[0]}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The app icons again, riding a half circle at the tile's right edge and turning slowly, like a lazy susan.
// The icon facing you is biggest. Mouse only (keyboard and screen readers use the row above);
// pauses on hover, off screen and with reduced motion.
function Susan() {
  const open = useOpenDetail();
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const icons = useRef<(HTMLButtonElement | null)[]>([]);
  const plate = useRef<HTMLSpanElement>(null);
  const apps = content.projects;
  const step = 180 / apps.length; // icons spread evenly over the visible half circle

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let off = 0;
    let last = performance.now();
    let raf = 0;
    let hover = false;
    let visible = true;

    const place = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const r = Math.min(300, h / 2 + 40); // wider than the tile is tall; icons fade out before the top and bottom edges
      plate.current?.style.setProperty('--r', `${r}px`);
      icons.current.forEach((b, k) => {
        if (!b) return;
        const deg = ((k * step + off) % 180) + 90; // 90 = top, 180 = facing you, 270 = bottom
        const a = (deg * Math.PI) / 180;
        const near = Math.abs(Math.cos(a)); // 1 when facing you
        b.style.translate = `${w + r * Math.cos(a) - 44}px ${h / 2 - r * Math.sin(a) - 44}px`;
        b.style.scale = String(0.55 + 0.5 * near);
        const room = h / 2 - Math.abs(r * Math.sin(a)) - 44; // space left before the icon hits the top or bottom edge
        b.style.opacity = String(Math.max(0, Math.min(1, near * 1.6, room / 60)));
        b.style.zIndex = String(Math.round(near * 10));
      });
    };

    const tick = (now: number) => {
      if (!hover && visible) off = (off + (now - last) * 0.012) % 180;
      last = now;
      place();
      raf = requestAnimationFrame(tick);
    };

    if (reduce) {
      off = step / 2; // still: two icons either side of the front one
      place();
      return;
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [reduce, step, apps]);

  return (
    <div ref={box} aria-hidden="true" className="susan">
      <span ref={plate} className="susan-plate" />
      {apps.map((p, k) => (
        <button
          key={p.id}
          ref={(b) => {
            icons.current[k] = b;
          }}
          type="button"
          tabIndex={-1}
          onClick={() => open(p.id)}
          onPointerEnter={() => warm(p.id)}
          className="susan-icon"
          style={{ background: p.theme?.bg ?? p.colors.bg, color: p.theme?.accent ?? p.colors.text }}
        >
          {p.icon ? <img src={p.icon} alt="" className={`size-full ${p.id === 'jarvis' ? 'scale-[1.22]' : ''}`} /> : <WaveMark />}
        </button>
      ))}
    </div>
  );
}

// For an app without an icon: a simple wave mark in the app's own colours.
function WaveMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M2 8c2 0 2-2 4.5-2S9 8 11.5 8 14 6 16.5 6 19 8 22 8M2 13c2 0 2-2 4.5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5.5 2M2 18c2 0 2-2 4.5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5.5 2" />
    </svg>
  );
}
