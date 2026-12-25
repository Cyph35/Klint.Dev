import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { content, statusLabel } from './content.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const okHref = (href: string) => /^https:\/\//.test(href) || href.startsWith('mailto:') || /^\/(?!\/)/.test(href);

test('project ids are unique', () => {
  const ids = content.projects.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('project statuses are valid', () => {
  for (const p of content.sideProjects) assert.ok(p.status in statusLabel, p.name);
  for (const p of content.projects) assert.ok(p.status in statusLabel, `${p.id}: ${p.status}`);
});

test('every link is https://, mailto: or a site path', () => {
  const hrefs = [...content.projects.flatMap((p) => (p.url ? [p.url] : [])), ...content.links.map((l) => l.href)];
  for (const href of hrefs) assert.ok(okHref(href), href);
});

test('email looks like an email', () => {
  assert.match(content.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
});

test('names are not empty', () => {
  assert.ok(content.name.trim());
  for (const p of content.projects) assert.ok(p.name.trim(), p.id);
  for (const a of content.achievements) assert.ok(a.big.trim() && a.title.trim());
  for (const p of content.sideProjects) assert.ok(p.name.trim());
  for (const l of content.links) assert.ok(l.label.trim());
});

test('photo file exists in public/', () => {
  if (!content.photo) return;
  assert.ok(existsSync(`${root}public${content.photo.src}`), content.photo.src);
});

test('every picture and video file exists in public/', () => {
  const files = content.projects.flatMap((p) => [
    ...(p.media.kind === 'slides' ? p.media.srcs : p.media.kind === 'video' ? [p.media.src, p.media.poster] : []),
    ...(p.details?.gallery ?? []).map((g) => g.src),
    ...(p.details?.greeting ? [p.details.greeting.src] : []),
    ...(p.icon ? [p.icon] : []),
  ]);
  for (const f of files) assert.ok(existsSync(`${root}public${f}`), f);
});

test('project colours are 6-digit hex', () => {
  for (const p of content.projects) for (const c of Object.values(p.colors)) assert.match(c, /^#[0-9a-f]{6}$/i, p.id);
});

test('site-path links point at files in public/', () => {
  for (const l of content.links) if (l.href.startsWith('/')) assert.ok(existsSync(`${root}public${l.href}`), l.href);
});

test('index.html matches content (drift guard)', () => {
  const html = readFileSync(`${root}index.html`, 'utf8');
  assert.ok(html.includes(content.email), 'index.html is missing content.email');
  assert.ok(html.includes('Klint'), 'index.html is missing the name');
});
