import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from './Tile';

// Click a tile, it grows into a popup with everything about it. Tiles say which popup with data-detail="id".
const OpenCtx = createContext<(id: string) => void>(() => {});
export const useOpenDetail = () => useContext(OpenCtx);

// Pictures a popup will show, so they can load before it opens (hover or focus on its tile).
let picturesFor: (id: string) => string[] = () => [];
export const setPicturesFor = (f: (id: string) => string[]) => (picturesFor = f);
const warmed = new Map<string, HTMLImageElement[]>();
export function warm(id: string) {
  if (warmed.has(id)) return;
  warmed.set(
    id,
    picturesFor(id).map((src) => Object.assign(new Image(), { src })),
  );
}
// Waits briefly for the first pictures to be ready, so the popup opens complete instead of filling in.
const ready = (id: string) =>
  Promise.race([
    Promise.all((warmed.get(id) ?? []).slice(0, 3).map((img) => img.decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 160)),
  ]);

const tileFor = (id: string) => document.querySelector<HTMLElement>(`[data-detail="${CSS.escape(id)}"]`);

export function DetailsProvider({ body, children }: { body: (id: string, close: () => void) => ReactNode; children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();

  // The tile and the popup share one view-transition name, so the browser morphs one into the other.
  // Without View Transitions (or with reduced motion) the popup just opens.
  const morph = (tile: HTMLElement | null, update: () => void, tileAfter: boolean) => {
    if (reduce || !tile || !document.startViewTransition) return update();
    if (!tileAfter) tile.style.viewTransitionName = 'detail';
    const t = document.startViewTransition(() => {
      update();
      tile.style.viewTransitionName = tileAfter ? 'detail' : '';
    });
    t.finished.finally(() => (tile.style.viewTransitionName = ''));
  };

  const open = async (next: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    warm(next);
    await ready(next);
    morph(tileFor(next), () => flushSync(() => setId(next)), false);
  };
  const close = () => {
    if (!id) return;
    morph(
      tileFor(id),
      () => {
        flushSync(() => setId(null));
        opener.current?.focus({ preventScroll: true }); // back to the tile that opened it
      },
      true,
    );
  };

  useLayoutEffect(() => {
    if (id && !dialog.current?.open) dialog.current?.showModal();
  }, [id]);

  return (
    <OpenCtx.Provider value={open}>
      {children}
      {id && (
        <dialog
          ref={dialog}
          className="detail"
          aria-labelledby="detail-title"
          onCancel={(e) => {
            e.preventDefault(); // Esc: close with the same animation
            close();
          }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          {body(id, close)}
        </dialog>
      )}
    </OpenCtx.Provider>
  );
}

// Covers the whole tile. Buttons inside the tile (z-index 2 and up) stay clickable.
export function OpenButton({ id, label, children, className = '' }: { id: string; label: string; children?: ReactNode; className?: string }) {
  const open = useOpenDetail();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={label}
      onClick={() => open(id)}
      onPointerEnter={() => warm(id)}
      onFocus={() => warm(id)}
      className={`stretch text-left ${className}`}
    >
      {children}
    </button>
  );
}

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" onClick={onClose} aria-label="Close" className="detail-close">
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 stroke-current" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 2l8 8M10 2l-8 8" />
      </svg>
    </button>
  );
}
