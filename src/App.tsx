import { useEffect, useState } from 'react';
import { content } from './content';
import { AchievementsTile, ContactTile, EducationTile, StackTile } from './components/Bits';
import { DetailBody } from './components/Details';
import { DetailsProvider } from './components/Dialog';
import { Intro } from './components/Intro';
import { ProjectTile, SideProjectsTile } from './components/Work';

// Tile order matters: on wide screens the grid packs tiles into the first gap that fits.
// Order = importance (phones and screen readers follow it). Wide screens use the map in index.css (.bento).
// Clicking a tile opens its popup (components/Details.tsx).
export default function App() {
  const { projects, sideProjects, footer } = content;
  const online = useOnline();
  let i = 0;
  return (
    <DetailsProvider body={(id, close) => <DetailBody id={id} close={close} />}>
    <div className="mx-auto max-w-[1200px] px-3 py-3 sm:px-5 sm:py-5">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-tile"
      >
        Skip to content
      </a>
      <main id="main" tabIndex={-1} className="bento focus:outline-none">
        <Intro i={i++} />
        {projects.map((p) => (
          <ProjectTile key={p.id} p={p} i={i++} />
        ))}
        <AchievementsTile i={i++} />
        <StackTile i={i++} />
        <EducationTile i={i++} />
        <SideProjectsTile list={sideProjects} i={i++} />
        <ContactTile i={i++} />
      </main>
      <footer className="px-3 pt-6 pb-4 text-[13px] text-muted">{footer}</footer>
      <p role="status" className={online ? 'sr-only' : 'offline-note'}>
        {online ? '' : "You're offline. Showing the saved version; links open when you're back."}
      </p>
    </div>
    </DetailsProvider>
  );
}

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    addEventListener('online', on);
    addEventListener('offline', on);
    return () => {
      removeEventListener('online', on);
      removeEventListener('offline', on);
    };
  }, []);
  return online;
}
