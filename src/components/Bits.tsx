import { useEffect, useState, type CSSProperties } from 'react';
import { content } from '../content';
import { OpenButton } from './Dialog';
import { CopyEmail } from './Intro';
import { PauseButton, Tile, usePlayback } from './Tile';

// Shows one achievement at a time. Screen readers get the full list instead.
export function AchievementsTile({ i }: { i: number }) {
  const list = content.achievements;
  const play = usePlayback();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (play.stopped || list.length < 2) return;
    const id = setInterval(() => setN((x) => (x + 1) % list.length), 3500);
    return () => clearInterval(id);
  }, [play.stopped, list.length]);

  return (
    <Tile i={i} detail="achievements" className="small achievements tile-accent relative p-6">
      <h2 className="sr-only">Achievements</h2>
      <OpenButton id="achievements" label="Achievements: open the full list" className="absolute inset-0" />
      <ul className="sr-only">
        {list.map((a) => (
          <li key={a.title}>
            {a.big} {a.title}, {a.detail}
            {a.year ? `, ${a.year}` : ''}
          </li>
        ))}
      </ul>
      {/* Slides share one grid cell, so the tile grows to fit the longest one. */}
      <div aria-hidden="true" className="relative grid h-full w-full pt-5 lg:w-[48%] lg:shrink-0">
        <div className="ach-bar" style={{ '--n': list.length } as CSSProperties}>
          {list.map((x, j) => (
            <span key={j === n ? `run-${n}` : x.title} className={j < n ? 'done' : j === n ? (play.stopped ? 'done' : 'run') : ''} />
          ))}
        </div>
        {list.map((a, k) => (
          <div
            key={a.title}
            className="col-start-1 row-start-1 flex flex-col justify-between gap-6 transition-[opacity,translate] duration-500"
            style={{ opacity: k === n ? 1 : 0, translate: k === n ? '0 0' : '0 8px' }}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="shift text-[52px] leading-[0.9] font-semibold tracking-[-0.05em] text-accent">{a.big}</p>
              {a.year && <p className="text-muted tabular-nums">{a.year}</p>}
            </div>
            <div className="pr-10 text-[14px] leading-5">
              <p className="font-semibold text-pretty">{a.title}</p>
              <p className="mt-0.5 text-muted text-pretty">{a.detail}</p>
            </div>
          </div>
        ))}
      </div>
      {/* Wide tile: every achievement listed on the right, the one showing is highlighted. */}
      <ol aria-hidden="true" className="ach-list">
        {list.map((a, k) => (
          <li key={a.title} className={k === n ? 'on' : ''}>
            <span className="font-semibold">{a.big}</span> {a.title}
          </li>
        ))}
      </ol>
      {!play.reduce && list.length > 1 && (
        <PauseButton name="achievements" paused={play.paused} onToggle={play.toggle} />
      )}
    </Tile>
  );
}

export function EducationTile({ i }: { i: number }) {
  const { short, degree, school, years } = content.education;
  return (
    <Tile i={i} detail="education" className="small education flex flex-col justify-between p-6">
      <div className="flex items-start flex-wrap justify-between gap-x-3">
        <p className="shift text-[64px] leading-[0.9] font-semibold tracking-[-0.05em]">{short}</p>
        <p className="text-muted tabular-nums">{years}</p>
      </div>
      <div>
        <h2 className="font-semibold">
          <OpenButton id="education" label={`${degree}: open details`} className="outline-none">
            {degree}
          </OpenButton>
        </h2>
        <p className="text-muted text-pretty">{school}</p>
      </div>
    </Tile>
  );
}

export function StackTile({ i }: { i: number }) {
  const { stackHeading } = content;
  return (
    <Tile i={i} detail="stack" className="stack tile-ink flex flex-col gap-6 p-6 lg:flex-row lg:gap-8">
      <h2 className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-balance">
        <OpenButton id="stack" label="Tools: open details" className="outline-none">
          {stackHeading}
        </OpenButton>
      </h2>
      <StackList className="flex-1" />
    </Tile>
  );
}

// One row per group: the group's name, then its tools as plain words. Rows line up, whatever their length.
export function StackList({ className = '' }: { className?: string }) {
  const { stack } = content;
  return (
    <dl className={`stack-list ${className}`}>
      {stack.map((s) => (
        <div key={s.group} className="stack-row">
          <dt className="text-[13px] text-muted">{s.group}</dt>
          <dd className="flex flex-wrap gap-x-4 gap-y-1">
            {s.items.map((t) => (
              <span key={t} className="stack-item">
                {t}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ContactTile({ i }: { i: number }) {
  const { contactHeading, email, links, languages, services } = content;
  return (
    <Tile i={i} className="contact grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col justify-between gap-6">
        <div>
          <h2 className="shift text-[28px] leading-8 font-semibold tracking-[-0.03em] text-balance sm:text-[34px] sm:leading-10">
            {contactHeading}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={`mailto:${email}`} className="link text-[17px]">
              {email}
            </a>
            <CopyEmail className="btn btn-solid" label="Copy email address" />
          </p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
                {l.label}
                <span aria-hidden="true" className="opacity-50">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col justify-between gap-6 md:min-w-[240px] md:border-l md:border-ink/10 md:pl-8">
        <div>
          <h3 className="text-[13px] text-muted">I can help with</h3>
          <ul className="mt-2 grid gap-1.5">
            {services.map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-muted">Speaks {languages}</p>
      </div>
    </Tile>
  );
}
