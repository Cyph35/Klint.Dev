import type { CSSProperties } from 'react';
import type { Project, SideProject } from '../content';
import { OpenButton, useOpenDetail } from './Dialog';
import { AutoVideo, PauseButton, Pill, Prompts, Slides, Tile, usePlayback } from './Tile';

export function ProjectTile({ p, i }: { p: Project; i: number }) {
  const dark = isDark(p.colors.bg);
  const play = usePlayback();
  const m = p.media;
  const media =
    m.kind === 'slides' ? (
      <Slides srcs={m.srcs} alt={m.alt} stopped={play.stopped} />
    ) : m.kind === 'video' ? (
      <AutoVideo src={m.src} poster={m.poster} alt={m.alt} className="size-full object-cover" stopped={play.stopped} />
    ) : (
      <Prompts items={m.items} stopped={play.stopped} top={p.stats && <Stats stats={p.stats} />} />
    );

  return (
    <Tile
      i={i}
      detail={p.id}
      className={`project area-${p.id} ${p.wide ? 'project-feature sm:flex-row' : p.frame === 'phone' ? 'project-tall' : 'project-wide'} flex flex-col`}
      style={{ background: p.colors.bg, color: p.colors.text, '--muted': p.colors.muted } as CSSProperties}
    >
      <div className="project-text">
      <div className="flex items-center justify-between gap-3 px-6 pt-6">
        <h2 className="text-[22px] leading-7 font-semibold tracking-[-0.02em] whitespace-nowrap">
          <OpenButton id={p.id} label={`${p.name}: open details`} className="outline-none">
            {p.name}
            <PlusIcon />
          </OpenButton>
        </h2>
        <Pill status={p.status} className={dark ? 'pill-dark' : 'pill-light'} />
      </div>

      <div className="max-w-[52ch] px-6 pt-1 pb-5">
        <p className="text-pretty">{p.blurb}</p>
        {p.platform && <p className="mt-0.5 text-[13px] text-(--muted)">{p.platform}</p>}
      </div>
      {p.stats && p.frame !== 'voice' && <Stats stats={p.stats} />}
      {p.wide && <TileList p={p} />}
      {p.wide && (
        // Wide tiles end with real buttons: open the popup, or visit the project.
        <div className="feature-actions hidden gap-2 px-6 pb-6 sm:flex">
          <OpenButtonPlain id={p.id} name={p.name} dark={dark} />
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={`btn ${dark ? 'bg-white/12 text-white' : 'bg-black/8'}`}>
              Visit site
              <span aria-hidden="true" className="opacity-60">↗</span>
            </a>
          )}
        </div>
      )}
      </div>

      <div className="relative min-h-0 flex-1">
        {p.frame === 'browser' ? (
          <div className="browser">
            <div aria-hidden="true" className="browser-bar">
              <span />
              <span />
              <span />
            </div>
            <div className="browser-screen">{media}</div>
          </div>
        ) : p.frame === 'phone' ? (
          <div className="phone">{media}</div>
        ) : (
          media
        )}
      </div>
      {!play.reduce && <PauseButton name={p.name} paused={play.paused} onToggle={play.toggle} light={dark} />}
    </Tile>
  );
}

function OpenButtonPlain({ id, name, dark }: { id: string; name: string; dark: boolean }) {
  const open = useOpenDetail();
  return (
    <button type="button" aria-haspopup="dialog" aria-label={`How ${name} works`} onClick={() => open(id)} className={`btn ${dark ? 'bg-white text-black' : 'bg-black text-white'}`}>
      How it works
    </button>
  );
}

// Short facts in a two-column grid.
function Stats({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <dl className="tile-stats hidden px-6 pb-5 sm:grid">
      {stats.map((x) => (
        <div key={x.label}>
          <dt className="text-[12px] text-(--muted)">{x.label}</dt>
          <dd className="text-[14px] leading-5 text-pretty">{x.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Wide tiles fill the space under the text: the popup's first three captions as numbered steps,
// or else its first three points.
function TileList({ p }: { p: Project }) {
  const steps = p.details?.gallery?.slice(0, 3).map((g) => g.caption);
  const items = steps ?? p.details?.points?.slice(0, 3);
  if (!items) return null;
  return (
    <ol className="feature-steps hidden px-6 pb-6 sm:grid">
      {items.map((t, k) => (
        <li key={t} className="flex gap-3">
          {steps ? <span className="feature-num">{k + 1}</span> : <span aria-hidden="true" className="feature-dot" />}
          <span className="text-pretty">{t}</span>
        </li>
      ))}
    </ol>
  );
}

// Smaller projects together in one tile. Each name opens its own popup.
export function SideProjectsTile({ list, i }: { list: SideProject[]; i: number }) {
  return (
    <Tile i={i} className="small side flex flex-col gap-3 p-6">
      <h2 className="text-[13px] text-muted">Also building</h2>
      <ul className="grid gap-3">
        {list.map((p) => (
          <li key={p.name} data-detail={p.name} className="side-item">
            <p className="flex items-center justify-between gap-3">
              <OpenButton id={p.name} label={`${p.name}: open details`} className="side-open font-semibold tracking-[-0.01em]">
                {p.name}
                <PlusIcon />
              </OpenButton>
              <Pill status={p.status} className="pill-light" />
            </p>
            <p className="text-[14px] leading-5 text-muted text-pretty">{p.blurb}</p>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

// Small "+" after a tile's name: says the tile opens. Turns on hover.
export function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="plus ml-2 inline-block size-3 stroke-current opacity-60" strokeWidth="1.6" strokeLinecap="round">
      <path d="M6 1.5v9M1.5 6h9" />
    </svg>
  );
}

// Light or dark tile background, so the label and buttons pick readable colours.
export function isDark(hex: string) {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}
