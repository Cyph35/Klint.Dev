// Tossi's "throw it, it lands" moment, drawn live (after the hero on Tossi's own site): a photo is flicked off the
// iPhone, lands on the MacBook, then is dragged back. Plain HTML and CSS transforms (styles: .ts-* in index.css),
// so it runs at the screen's frame rate and weighs a few KB. Used by Work.tsx. stopped: holds the first frame.
export function TossiScene({ stopped }: { stopped: boolean }) {
  return (
    <div className={`ts ${stopped ? 'ts-stopped' : ''}`}>
      <div className="ts-mac">
        <div className="ts-lid">
          <div className="ts-display">
            <div className="ts-menubar">
              <b>Finder</b>
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
              <i />
              <em>9:41</em>
            </div>
            <div className="ts-window">
              <div className="ts-drop">Drop files here, on Tossi in the menu bar or on the drop zone.</div>
              <p className="ts-hint">Ready for your iPhone.</p>
              <span className="ts-flare ts-flare-mac" />
              <span className="ts-card ts-card-mac" />
              <p className="ts-toast ts-toast-mac">Saved to Downloads</p>
            </div>
          </div>
          <span className="ts-notch" />
        </div>
        <div className="ts-base" />
      </div>
      <div className="ts-phone">
        <div className="ts-screen">
          <div className="ts-status">
            <span>9:41</span>
            <i />
          </div>
          <span className="ts-island" />
          <span className="ts-chip">
            Send to <b>MacBook</b>
          </span>
          <span className="ts-flare ts-flare-phone" />
          <span className="ts-card ts-card-phone" />
          <p className="ts-toast ts-toast-phone">Saved to Photos</p>
          <p className="ts-hint">Flick toward the Mac.</p>
        </div>
      </div>
    </div>
  );
}
