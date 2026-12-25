import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { content, statusLabel, type Details, type Project, type Status, type Theme } from '../content';
import { StackList } from './Bits';
import { CloseButton, setPicturesFor } from './Dialog';
import { CopyEmail } from './Intro';
import { Wave } from './Tile';

// Tells the popup system which pictures each project popup shows, so they can load early.
setPicturesFor((id) => {
  const p = content.projects.find((x) => x.id === id);
  if (!p) return [];
  return p.details?.gallery?.map((g) => g.src) ?? (p.media.kind === 'slides' ? p.media.srcs : []);
});

// What each popup shows. "id" is the tile's data-detail value.
export function DetailBody({ id, close }: { id: string; close: () => void }) {
  const project = content.projects.find((p) => p.id === id);
  if (project) return <ProjectDetail p={project} close={close} />;

  const side = content.sideProjects.find((p) => p.name === id);
  if (side)
    return (
      <Panel title={side.name} close={close} theme={side.theme} app={side.name}>
        <Lead text={side.blurb} />
        <Body d={side.details} facts={<Facts status={side.status} platform={side.platform} />} />
      </Panel>
    );

  if (id === 'about') {
    const { name, role, photo, about, status, education, languages, links } = content;
    return (
      <Panel title={name} close={close}>
        <div className="flex items-center gap-4">
          {photo && <img src={photo.src} alt="" width={72} height={72} className="size-18 rounded-full object-cover" />}
          <p className="text-(--t-muted)">
            {role}
            <span className="mt-1 flex items-center gap-2">
              <span aria-hidden="true" className="size-2 rounded-full bg-live" />
              {status}
            </span>
          </p>
        </div>
        <div className="mt-6 grid max-w-[60ch] gap-3 text-[17px] leading-7 text-pretty">
          {about.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <Fact label="Studying">
            {education.degree}, {education.school}, {education.years}
          </Fact>
          <Fact label="Speaks">{languages}</Fact>
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          <CopyEmail className="btn btn-solid" />
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
              {l.label}
              <span aria-hidden="true" className="opacity-50">↗</span>
            </a>
          ))}
        </div>
      </Panel>
    );
  }

  if (id === 'achievements')
    return (
      <Panel title="Achievements" close={close}>
        <ul className="grid gap-3">
          {content.achievements.map((a) => (
            <li key={a.title} className="flex items-center gap-5 rounded-(--t-r) bg-(--t-surface) p-4">
              <span className="w-20 shrink-0 text-[36px] leading-none font-semibold tracking-[-0.05em] text-accent">{a.big}</span>
              <span>
                <span className="block font-semibold text-pretty">{a.title}</span>
                <span className="block text-(--t-muted) text-pretty">
                  {a.detail}
                  {a.year ? ` · ${a.year}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    );

  if (id === 'education') {
    const { short, degree, school, years } = content.education;
    const capstone = content.projects.find((p) => p.id === 'cots');
    return (
      <Panel title={degree} close={close}>
        <p className="text-[64px] leading-[0.9] font-semibold tracking-[-0.05em]">{short}</p>
        <p className="mt-4 text-[17px]">{school}</p>
        <p className="text-(--t-muted) tabular-nums">{years}</p>
        {capstone && (
          <dl className="mt-6 grid gap-3">
            <Fact label="Capstone">
              {capstone.name}: {capstone.blurb}
            </Fact>
          </dl>
        )}
      </Panel>
    );
  }

  if (id === 'stack')
    return (
      <Panel title={content.stackHeading} close={close} dark>
        <StackList />
      </Panel>
    );

  return null;
}

function ProjectDetail({ p, close }: { p: Project; close: () => void }) {
  const m = p.media;
  const gallery = p.details?.gallery;
  const phone = p.frame !== 'browser';
  return (
    <Panel title={p.name} close={close} theme={p.theme} app={p.id}>
      <Lead text={p.blurb} />

      {p.details?.greeting && <Greeting {...p.details.greeting} />}

      <div className="mt-6">
        {gallery || m.kind === 'slides' ? (
          <ul className={phone ? 'detail-strip' : 'grid gap-4'}>
            {(gallery ?? (m.kind === 'slides' ? m.srcs.map((src) => ({ src, caption: '' })) : [])).map((g, k) => (
              <li key={g.src}>
                <figure>
                  <img
                    src={g.src}
                    alt={g.caption || (m.kind === 'slides' ? `${m.alt} (${k + 1})` : '')}
                    className={phone ? 'detail-phone' : 'detail-wide'}
                  />
                  {g.caption && <figcaption className="mt-2 max-w-[220px] text-[13px] leading-[18px] text-(--t-muted) text-pretty">{g.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        ) : m.kind === 'video' ? (
          <video src={m.src} poster={m.poster} controls playsInline aria-label={m.alt} className="detail-phone mx-auto" />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {m.items.map((x) => (
              <li key={x.say} className="detail-card">
                <p className="text-[17px] font-semibold">“{x.say}”</p>
                <p className="mt-1 text-[14px] text-(--t-muted)">{x.does}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Body d={p.details} facts={<Facts status={p.status} platform={p.platform} url={p.url} name={p.name} />} />
    </Panel>
  );
}

// Plays the app's own voice once when the popup opens (the click that opened it allows sound). Can be replayed.
function Greeting({ src, text }: { src: string; text: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [speaking, setSpeaking] = useState(false);
  const play = () => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = 0;
    a.play().catch(() => setSpeaking(false));
  };
  useEffect(() => {
    const a = audio.current;
    a?.play().catch(() => {}); // blocked: the words are still on screen
    return () => a?.pause();
  }, []);

  return (
    <div className="detail-card mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
      <audio ref={audio} src={src} preload="auto" onPlay={() => setSpeaking(true)} onEnded={() => setSpeaking(false)} onPause={() => setSpeaking(false)} />
      <Wave stopped={!speaking} className="greet-wave" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-(--t-muted)">{speaking ? 'JARVIS is speaking' : 'JARVIS said'}</p>
        <p className="text-[22px] leading-7 font-semibold tracking-[-0.02em]">{text}</p>
      </div>
      <button type="button" onClick={play} className="detail-btn">
        {speaking ? 'Speaking…' : 'Hear it again'}
      </button>
    </div>
  );
}

function Lead({ text }: { text: string }) {
  return <p className="max-w-[48ch] text-[20px] leading-7 text-pretty">{text}</p>;
}

function Body({ d, facts }: { d?: Details; facts: ReactNode }) {
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-[1fr_240px]">
      <div className="max-w-[60ch]">
        {d?.about.map((t) => (
          <p key={t} className="mb-4 text-[16px] leading-[26px] text-pretty">
            {t}
          </p>
        ))}
        {d?.points && (
          <ul className="grid gap-2.5">
            {d.points.map((t) => (
              <li key={t} className="flex gap-3 text-[15px] leading-[23px] text-pretty">
                <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-(--t-accent)" />
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
      {facts}
    </div>
  );
}

function Facts({ status, platform, url, name }: { status: Status; platform?: string; url?: string; name?: string }) {
  return (
    <aside className="detail-card self-start">
      <dl className="grid gap-3 text-[14px]">
        <div>
          <dt className="text-(--t-muted)">Status</dt>
          <dd className="mt-0.5 flex items-center gap-2 font-medium">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${status === 'live' ? 'bg-live' : 'bg-amber'}`} />
            {statusLabel[status]}
          </dd>
        </div>
        {platform && (
          <div>
            <dt className="text-(--t-muted)">Made with</dt>
            <dd className="mt-0.5 font-medium text-pretty">{platform.split(' · ').join(', ')}</dd>
          </div>
        )}
      </dl>
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="detail-btn detail-btn-solid mt-4 w-full justify-center">
          Visit {name}
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </aside>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-(--t-surface) p-4">
      <dt className="text-[13px] text-(--t-muted)">{label}</dt>
      <dd className="mt-1 text-pretty">{children}</dd>
    </div>
  );
}

// The popup box. With a theme it takes on the app's colours, fonts and corners.
function Panel({
  title,
  close,
  theme,
  app,
  dark,
  children,
}: {
  title: string;
  close: () => void;
  theme?: Theme;
  app?: string;
  dark?: boolean;
  children: ReactNode;
}) {
  const vars = theme
    ? ({
        '--t-bg': theme.bg,
        '--t-surface': theme.surface,
        '--t-text': theme.text,
        '--t-muted': theme.muted,
        '--t-accent': theme.accent,
        '--t-on': theme.onAccent,
        '--t-font': theme.font,
        '--t-display': theme.display ?? theme.font,
        '--t-r': `${theme.radius}px`,
      } as CSSProperties)
    : undefined;
  return (
    <div className={`detail-panel ${dark ? 'detail-dark' : ''}`} data-app={app} style={vars}>
      <div className="flex items-start justify-between gap-3">
        <h2 id="detail-title" className="detail-title">
          {title}
        </h2>
        <CloseButton onClose={close} />
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
