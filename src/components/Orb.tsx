import { useEffect, useRef } from 'react';

// JARVIS's orb, ported from its own app (OpenJarvis frontend, workspace/JarvisOrb.tsx), idle state only:
// a gimbal of tilted rings on a see-through background. Light pages get darker ring tones. Used by Work.tsx.
const RINGS = [
  { r: 0.3, rx: 0.2, ry: 1.25, rz: 0.4, wx: 0.1, wy: 0.45, wz: 0.1, width: 3.2, tone: 'pink', alpha: 1, style: 'solid' },
  { r: 0.34, rx: 0.3, ry: 1.18, rz: 0.55, wx: 0.15, wy: -0.4, wz: 0.12, width: 1.4, tone: 'pink', alpha: 0.75, style: 'solid' },
  { r: 0.55, rx: 0.1, ry: 1.15, rz: 0.35, wx: -0.05, wy: 0.3, wz: 0.07, width: 1.6, tone: 'white', alpha: 0.9, style: 'solid', arc: 5.1 },
  { r: 0.66, rx: 0.25, ry: 1.05, rz: 0.3, wx: 0.08, wy: -0.25, wz: -0.05, width: 1.1, tone: 'white', alpha: 0.6, style: 'solid', arc: 4.2 },
  { r: 0.88, rx: 0.15, ry: 1.2, rz: 0.45, wx: 0.05, wy: 0.18, wz: 0.04, width: 1.2, tone: 'cyan', alpha: 0.7, style: 'dots' },
  { r: 0.98, rx: 0.1, ry: 1.12, rz: 0.5, wx: -0.04, wy: -0.15, wz: 0.03, width: 1.2, tone: 'white', alpha: 0.65, style: 'ticks' },
  { r: 0.72, rx: 1.35, ry: 0.15, rz: 0, wx: 0, wy: 0.05, wz: 0.35, width: 1, tone: 'cyan', alpha: 0.35, style: 'solid' },
] as const;
const DARK = { pink: [255, 46, 126], white: [234, 246, 255], cyan: [111, 232, 255], mark: [255, 255, 255] };
const LIGHT = { pink: [224, 24, 106], white: [40, 42, 54], cyan: [8, 128, 160], mark: [20, 20, 26] };
type Tone = typeof DARK;
const rgba = (c: readonly number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const PARTICLES = Array.from({ length: 34 }, (_, i) => ({
  ring: i % RINGS.length,
  phase: (i * 2.399) % (Math.PI * 2),
  speed: 0.3 + ((i * 7) % 10) / 14,
  size: 0.8 + ((i * 3) % 5) / 4,
}));
const SPEED = 0.35;
const GLOW = 0.55;

function project(x: number, y: number, z: number, rx: number, ry: number, rz: number): [number, number, number] {
  let c = Math.cos(rz), s = Math.sin(rz);
  [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(ry); s = Math.sin(ry);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rx); s = Math.sin(rx);
  [y, z] = [y * c - z * s, y * s + z * c];
  const f = 1 / (1 - z * 0.28);
  return [x * f, y * f, z];
}

function draw(ctx: CanvasRenderingContext2D, size: number, t: number, now: number, TONE: Tone) {
  const cx = size / 2, cy = size / 2;
  const R = size * 0.36 * (1 + Math.sin(now / 1100) * 0.025);
  ctx.clearRect(0, 0, size, size);

  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.15);
  halo.addColorStop(0, rgba(TONE.pink, 0.22 * GLOW));
  halo.addColorStop(0.5, rgba(TONE.pink, 0.06 * GLOW));
  halo.addColorStop(1, rgba(TONE.pink, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.2);
  core.addColorStop(0, rgba(TONE === DARK ? [255, 255, 255] : TONE.pink, 0.9 * GLOW));
  core.addColorStop(0.25, rgba(TONE.pink, 0.8 * GLOW));
  core.addColorStop(1, rgba(TONE.pink, 0));
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  ctx.lineCap = 'round';
  const pts: [number, number][][] = [];
  RINGS.forEach((ring, ri) => {
    const rx = ring.rx + t * ring.wx * 4, ry = ring.ry + t * ring.wy * 4, rz = ring.rz + t * ring.wz * 4;
    const tone = TONE[ring.tone];
    const N = ring.style === 'ticks' ? 90 : 72;
    const span = 'arc' in ring ? ring.arc : Math.PI * 2;
    const a0 = t * 0.6 * (ri % 2 ? 1 : -1);
    const path: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const a = a0 + (i / N) * span;
      const [x, y, z] = project(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0, rx, ry, rz);
      path.push([cx + x * R, cy + y * R]);
      if (ring.style === 'ticks' && i % 3 === 0) {
        const r2 = ring.r + (i % 9 === 0 ? 0.05 : 0.025);
        const [x2, y2] = project(Math.cos(a) * r2, Math.sin(a) * r2, 0, rx, ry, rz);
        ctx.strokeStyle = rgba(tone, ring.alpha * (0.45 + z * 0.4));
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx + x * R, cy + y * R); ctx.lineTo(cx + x2 * R, cy + y2 * R); ctx.stroke();
      }
    }
    pts.push(path);
    if (ring.style === 'dots') {
      ctx.fillStyle = rgba(tone, ring.alpha);
      path.forEach(([px, py], i) => { if (i % 2 === 0) { ctx.beginPath(); ctx.arc(px, py, 1.1, 0, 7); ctx.fill(); } });
      return;
    }
    if (ring.style === 'ticks') return;
    // wide faint pass then thin bright pass: a soft light without shadowBlur
    for (const [w, a] of [[ring.width * 3.4, 0.12], [ring.width, 1]] as const) {
      ctx.strokeStyle = rgba(tone, ring.alpha * a * GLOW);
      ctx.lineWidth = w;
      ctx.beginPath();
      path.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  });

  // red axis through the middle, tilting slowly
  const ax = Math.cos(0.45 + t * 0.12), ay = Math.sin(0.45 + t * 0.12);
  const grad = ctx.createLinearGradient(cx - ax * R * 1.05, cy - ay * R * 1.05, cx + ax * R * 1.05, cy + ay * R * 1.05);
  grad.addColorStop(0, rgba(TONE.pink, 0)); grad.addColorStop(0.5, rgba(TONE.pink, 0.85 * GLOW)); grad.addColorStop(1, rgba(TONE.pink, 0));
  ctx.strokeStyle = grad; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(cx - ax * R * 1.05, cy - ay * R * 1.05); ctx.lineTo(cx + ax * R * 1.05, cy + ay * R * 1.05); ctx.stroke();

  // particles riding the rings
  ctx.fillStyle = rgba(TONE.white, 0.85);
  ctx.globalAlpha = 0.35 + 0.55 * GLOW;
  for (const p of PARTICLES) {
    const path = pts[p.ring];
    const idx = Math.floor((((p.phase + t * p.speed * (0.6 + SPEED * 0.4)) % (Math.PI * 2)) / (Math.PI * 2)) * (path.length - 1));
    const [px, py] = path[idx];
    ctx.beginPath(); ctx.arc(px, py, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = rgba(TONE.mark, 0.92);
  ctx.font = `700 ${Math.round(R * 0.15)}px "Geist Variable", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('J', cx, cy + 1);
}

// stopped (paused, hidden or reduced motion): one still frame, no animation loop.
export function Orb({ stopped }: { stopped: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const SIZE = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.height = SIZE * dpr;
    ctx.scale(dpr, dpr);
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    let t = 2, raf = 0, last = 0;
    const tone = () => (scheme.matches ? DARK : LIGHT);
    draw(ctx, SIZE, t, 0, tone());
    const redraw = () => draw(ctx, SIZE, t, performance.now(), tone());
    scheme.addEventListener('change', redraw);
    if (stopped) return () => scheme.removeEventListener('change', redraw);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; // idle breathing needs about 30 fps
      t += (Math.min(0.1, (now - last) / 1000) || 0.033) * SPEED;
      last = now;
      if (!document.hidden) draw(ctx, SIZE, t, now, tone());
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      scheme.removeEventListener('change', redraw);
    };
  }, [stopped]);
  return <canvas ref={canvas} className="orb" />;
}
