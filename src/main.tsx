import '@fontsource-variable/geist';
// Fonts of the apps shown in the popups. Browsers download them only when a popup uses them.
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource-variable/fraunces';
import '@fontsource/instrument-serif';
import '@fontsource-variable/nunito';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Marks pictures and videos once they arrive, so their loading shimmer stops (see .skeleton in index.css).
const markLoaded = (e: Event) => {
  const t = e.target as HTMLElement;
  if (t.tagName === 'IMG' || t.tagName === 'VIDEO') t.setAttribute('data-loaded', '');
};
document.addEventListener('load', markLoaded, true);
document.addEventListener('loadeddata', markLoaded, true);

createRoot(document.getElementById('root')!).render(<App />);

// Keep the last version of the site, so repeat visits open at once and work offline (public/sw.js).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}
