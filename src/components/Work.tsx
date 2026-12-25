import { useState } from 'react';
import { content, type Project } from '../content';
import { useOpenDetail, warm } from './Dialog';
import { Orb } from './Orb';
import { TossiScene } from './TossiScene';
import { AutoVideo, PauseButton, Prompts, Slides, usePlayback } from './Tile';

// The work list. Wide screens: names on the left, and a preview on the right that swaps
// to whichever name you point at or tab to. Phones and tablets: each name has its picture under it.
// Clicking a name opens its popup (components/Details.tsx).
export function WorkIndex() {
  const { projects } = content;
  const [on, setOn] = useState(0);
  const play = usePlayback();
  const open = useOpenDetail();
  const p = projects[on];
  const point = (k: number) => {
    setOn(k);
    warm(projects[k].id);
  };

  return (
    <section aria-labelledby="work-title" className="work">
      <h2 id="work-title" className="sr-only">
        Work
      </h2>
      <ol className="work-list">
        {projects.map((x, k) => {
          // First two parts only: the full stack is in the popup.
          const meta = x.platform?.split(' · ').slice(0, 2).join(' · ');
          return (
          <li key={x.id} data-detail={x.id} className={`work-row ${k === on ? 'on' : ''}`}>
            <button
              type="button"
              aria-haspopup="dialog"
              // Name = the visible text (so voice control matches it); the blurb is read as its description.
              aria-describedby={`work-about-${x.id}`}
              onClick={() => open(x.id)}
              onPointerEnter={() => point(k)}
              onFocus={() => point(k)}
              className="work-btn"
            >
              <span aria-hidden="true" className="work-num">
                {String(k + 1).padStart(2, '0')}
              </span>
              <span className="work-name">{x.name}</span>
              <span className="work-meta">{meta}</span>
            </button>
            <span id={`work-about-${x.id}`} className="sr-only">
              {x.blurb} Opens details.
            </span>
            {/* The picture opens the popup too; the button above is the keyboard and screen reader way in. */}
            <div aria-hidden="true" className="work-thumb" onClick={() => open(x.id)}>
              <Media p={x} stopped={play.stopped} />
            </div>
          </li>
          );
        })}
      </ol>

      {/* Only the device, centred, with its name floating under it. Clicking it opens the popup
          (the list buttons are the keyboard and screen reader way in, so this one is hidden from them). */}
      <div className={`work-preview frame-${p.frame}`}>
        <div aria-hidden="true" className="work-stage" onClick={() => open(p.id)}>
          {projects.map((x, k) => (
            <div key={x.id} className={`work-shot ${k === on ? 'on' : ''}`}>
              {/* Hidden ones stay still, so only the showing project moves. */}
              <Media p={x} stopped={play.stopped || k !== on} />
              <span className="work-cap">
                <b>{x.name}</b>
                {x.device && <span>{x.device}</span>}
              </span>
            </div>
          ))}
        </div>
        {!play.reduce && <PauseButton name={p.name} paused={play.paused} onToggle={play.toggle} />}
      </div>
    </section>
  );
}

// A project's moving picture in its frame: phone, browser window, or JARVIS's orb.
function Media({ p, stopped }: { p: Project; stopped: boolean }) {
  if (p.frame === 'voice') return <Orb stopped={stopped} />;
  if (p.scene === 'tossi') return <TossiScene stopped={stopped} />;
  const m = p.media;
  const inner =
    m.kind === 'slides' ? (
      <Slides srcs={m.srcs} alt={m.alt} stopped={stopped} />
    ) : m.kind === 'video' ? (
      <AutoVideo src={m.src} poster={m.poster} alt={m.alt} className="size-full object-cover" stopped={stopped} />
    ) : (
      <Prompts items={m.items} stopped={stopped} />
    );
  if (p.frame === 'browser')
    return (
      <div className="browser">
        <div aria-hidden="true" className="browser-bar">
          <span />
          <span />
          <span />
        </div>
        <div className="browser-screen">{inner}</div>
      </div>
    );
  return p.frame === 'phone' ? (
    <div className="phone">
      <span aria-hidden="true" className="island" />
      {inner}
    </div>
  ) : (
    inner
  );
}

