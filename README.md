# Klint Lloren — personal site

A one-page site: who I am, what I'm building, and how to reach me.
Built with Vite, React, TypeScript and Tailwind CSS.

## Run it

```bash
npm install     # once
npm run dev     # local site at http://localhost:3000
npm test        # check content.ts for mistakes
npm run lint    # check for type errors
npm run build   # production files in dist/
```

## Edit the site

All the text and links on the page come from **`src/content.ts`**. You don't need to touch any other file to change the wording.

The page is: the intro tile (app icons and the turning lazy susan), the work list, then the contact tile. On wide screens the work list shows big project names with a preview on the right that follows the pointer; on phones each name has its picture under it. Clicking a name opens a popup with everything about it; the popup text is each project's `details` (`about` paragraphs and a short `points` list), and the intro popup uses `about`.

**Add a project** (4 steps):

1. In `projects`, copy an existing `{ ... }` object and paste it below.
2. Change `id` (short, lowercase, no spaces, unique), `name`, `blurb`, `platform` and `status`. Add a `url` if the project has a link.
3. Put its screenshots or a short screen recording in `public/work/`, then set `media`:
   - screenshots: `{ kind: 'slides', srcs: ['/work/a.jpg', '/work/b.jpg'], alt: 'what they show' }`
   - video: `{ kind: 'video', src: '/work/app.mp4', poster: '/work/app.jpg', alt: 'what it shows' }`
   - no pictures (voice apps): `frame: 'voice'` with `{ kind: 'prompts', items: [{ say: 'Brief me', does: 'what happens' }] }`
   Phone-shaped images work best (about 9:19.5). Keep videos short, muted and small (under 1 MB).
4. Pick `colors` from the app itself, add `details` for its popup, then run `npm test`.

**Make a phone video smaller** (needs ffmpeg): `ffmpeg -i in.mp4 -t 20 -vf scale=600:-2 -an -crf 28 -movflags +faststart public/work/app.mp4`, and a poster: `ffmpeg -ss 2 -i in.mp4 -frames:v 1 -vf scale=600:-2 public/work/app.jpg`.

**Change a status:** set `status` to `'in-progress'`, `'live'` or `'paused'`, for example `'in-progress'` → `'live'` once it ships.

**Swap the photo:** put the new file in `public/img/` and change `photo.src` (e.g. `'/img/me.jpg'`). To hide the photo, delete the `photo` line.

**Update the resume:** edit `resume/resume.html`, then run `node resume/build.mjs` (uses Google Chrome) to rewrite `public/resume.pdf`.
**Update the CV:** replace `public/cv.pdf` with the new file, keeping the same name.
Note: the current `cv.pdf` includes a phone number, so anyone who downloads it can see that number.

## Also update `index.html`

`index.html` holds what search engines, link previews and no-JavaScript visitors see. When you change your name, email, links or description in `content.ts`, update these too:

- [ ] `<title>`
- [ ] `<meta name="description">`
- [ ] `og:` and `twitter:` tags (title, description, image alt)
- [ ] the JSON-LD `<script type="application/ld+json">` block (name, email, links)
- [ ] the `<noscript>` block

The preview image is `public/og.jpg` (1200×630). If the headline changes, update the image too.

## Deploying

Live at https://cyph35.github.io/Klint.Dev/ (GitHub Pages). Pushing to `main` runs `.github/workflows/pages.yml`: it tests, builds with `BASE_PATH=/Klint.Dev/` and publishes. Free, no deploy limit. Watch it under the repo's Actions tab.

Files in `public/` are referenced without a leading `/` (e.g. `work/x.jpg`, `resume.pdf`) so they load from the `/Klint.Dev/` sub-folder. The tests check this.

The old Netlify site (`klint-dev`) is still linked to this repo and tries to build on each push; its free credits ran out on 2026-12-25, so those builds fail until they reset. Don't run `netlify deploy` by hand: each deploy costs credits shared by all your Netlify sites.

## Before you deploy

The site URL is a placeholder, `https://cyph35.github.io/`. Replace it with the real address in:

- [ ] `index.html` (canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD `url` and `image`)
- [ ] `public/robots.txt`
- [ ] `public/sitemap.xml`
