// Everything on the site lives in this file. Edit the text between the quotes.
// Pictures and videos go in public/work/ and are written here starting with "/".

export type Status = 'in-progress' | 'live' | 'paused';

// How each status reads on the little label.
export const statusLabel: Record<Status, string> = {
  'in-progress': 'In progress',
  live: 'Live',
  paused: 'Paused',
};

// What a project tile shows: a few screenshots that change by themselves, or a short video.
// "prompts": no pictures; the tile cycles things you can say to the app (used for voice apps).
export type Media =
  | { kind: 'slides'; srcs: string[]; alt: string }
  | { kind: 'video'; src: string; poster: string; alt: string }
  | { kind: 'prompts'; items: { say: string; does: string }[] };

// What opens when someone clicks a tile. "about" is one or more short paragraphs; "points" a short list.
export interface Details {
  about: string[];
  points?: string[];
  // Optional: pictures for the popup, each with a short caption. Without it the popup shows the tile's media.
  gallery?: { src: string; caption: string }[];
  // Optional: a short sound that plays when the popup opens (the app greeting you), with its words.
  greeting?: { src: string; text: string };
}

// The popup's look, taken from the app itself so it feels like opening the app.
// font/display are CSS font lists; radius is the app's corner size in px.
export interface Theme {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  font: string;
  display?: string;
  radius: number;
}

export interface Project {
  id: string; // short unique name, lowercase, no spaces
  name: string;
  blurb: string; // one short line about what it does
  platform?: string; // optional: where it runs or what it is built with
  status: Status;
  url?: string; // optional: link to the project, shown as a "Visit" button in its popup
  icon?: string; // optional: app icon for the row on the first tile, a square image in public/icons/
  // "phone": tall tile with a phone (phone screenshots, about 9:19.5).
  // "browser": wide tile with a browser window (desktop screenshots, about 16:10).
  // "voice": wide tile with a waveform; use it with media kind "prompts".
  frame: 'phone' | 'browser' | 'voice';
  // Optional: two to four short facts shown as a small grid on wide and voice tiles.
  stats?: { label: string; value: string }[];
  wide?: boolean; // optional: phone projects only. A wide tile with the phone beside the text instead of a tall tile.
  media: Media;
  // Tile colours. Pick them from the app itself. "text" must be readable on "bg".
  colors: { bg: string; text: string; muted: string };
  details?: Details;
  theme?: Theme;
}

// Smaller projects: text only.
export interface SideProject {
  name: string;
  blurb: string;
  platform?: string;
  status: Status;
  details?: Details;
  theme?: Theme;
}

// One slide of the achievements tile. Only put what matters to clients and recruiters here.
export interface Achievement {
  big: string; // the large text, e.g. '1st'
  title: string;
  detail: string;
  year?: string;
}

export interface Link {
  label: string;
  href: string; // a full https:// address, or a file in public/ starting with "/"
}

export const content = {
  name: 'Klint Vincent Lloren',
  role: 'Full-stack developer · Polomolok, PH',
  // The big line on the first tile.
  headline: "Hi, I'm Klint. I build apps and websites.",
  status: 'Open to freelance and internships',
  // Optional: round photo on the first tile. The file goes in public/img/.
  photo: { src: '/img/klint.jpg', alt: 'Klint Lloren' } as { src: string; alt: string } | undefined,

  // Shown when someone opens the first tile.
  about: [
    'IT student at Mindanao State University – General Santos. I build apps for iPhone, Android, Mac and the web, from database to screen.',
    'I also compete in CTF security contests and help run the Junior IT Society.',
  ],

  // Main projects, in the order they appear.
  projects: [
    {
      id: 'tossi',
      icon: '/icons/tossi.png',
      name: 'Tossi',
      blurb: 'Flick photos to nearby devices. No account needed.',
      platform: 'iPhone · Mac · Android',
      status: 'in-progress',
      stats: [
        { label: 'Pairing', value: 'QR code and a six-digit match' },
        { label: 'Transfer', value: 'Device to device, encrypted' },
      ],
      url: 'https://cyph35.github.io/tossi-site/',
      frame: 'phone',
      wide: true,
      media: {
        kind: 'video',
        src: '/work/tossi-flow.mp4',
        poster: '/work/tossi-flow.jpg',
        alt: 'Tossi: pick a set of photos, hold them toward the edge where a soft light gathers, flick them to a MacBook',
      },
      colors: { bg: '#000000', text: '#f5f5f4', muted: '#a3a3a0' },
      details: {
        about: [
          'Flick a photo off the screen and it lands on the other device. Encrypted, device to device. No account, no server.',
        ],
        points: [
          'Pair once with a QR code and a six-digit match.',
          'Works on iPhone and Mac. Android runs in emulators so far.',
          'Not in an app store yet.',
        ],
        gallery: [
          { src: '/work/tossi-step-pick.jpg', caption: 'Pick photos' },
          { src: '/work/tossi-step-hold.jpg', caption: 'Hold toward the other device' },
          { src: '/work/tossi-step-flick.jpg', caption: 'Flick to send' },
          { src: '/work/tossi-step-sending.jpg', caption: 'Sending to the MacBook' },
          { src: '/work/tossi-step-groups.jpg', caption: 'Send to a group' },
          { src: '/work/tossi-step-pair.jpg', caption: 'Pair with a six-digit code' },
        ],
      },
      theme: {
        bg: '#000000',
        surface: '#1c1c1e',
        text: '#ffffff',
        muted: '#9a9aa0',
        accent: '#f2f2f7',
        onAccent: '#000000',
        font: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif",
        radius: 22,
      },
    },
    {
      id: 'cots',
      name: 'COTS Watch',
      blurb: 'Finds reef-eating starfish in video and maps where they are.',
      platform: 'Capstone · with DENR XII · Python · YOLO · React',
      status: 'in-progress',
      url: 'https://cyph35.github.io/COTS-WEBSITE/',
      frame: 'browser',
      media: {
        kind: 'slides',
        srcs: ['/work/cots-1.jpg', '/work/cots-4.jpg', '/work/cots-3.jpg'],
        alt: 'COTS Watch dashboard with demo data: map of survey areas in Sarangani Bay, site levels, survey list',
      },
      colors: { bg: '#0f3b38', text: '#eef6f4', muted: '#9fc6bf' },
      details: {
        about: [
          'My capstone with the Sarangani Bay Protected Seascape office (DENR XII). It finds coral-eating crown-of-thorns starfish in reef video and counts each one once.',
        ],
        points: [
          'YOLO26 detection with tracking, so nothing is counted twice.',
          'Maps each count to a 100 m² section by GPS and rates each site.',
          'Team project. The prototype shown uses demo data.',
        ],
      },
      theme: {
        bg: '#f6f7f8',
        surface: '#ffffff',
        text: '#16212a',
        muted: '#5f6b76',
        accent: '#0f6f66',
        onAccent: '#ffffff',
        font: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        radius: 8,
      },
    },
    {
      id: 'jarvis',
      icon: '/icons/jarvis.png',
      name: 'JARVIS',
      blurb: 'A voice assistant that runs fully on a Mac. No cloud.',
      platform: 'macOS · React · Tauri · Python · MLX',
      status: 'in-progress',
      stats: [
        { label: 'Model', value: 'Qwen3.5 4B' },
        { label: 'Tests', value: '306 passing' },
      ],
      frame: 'voice',
      media: {
        kind: 'prompts',
        items: [
          { say: 'Brief me', does: 'Time, weather, calendar and to-dos' },
          { say: 'Remind me to call mom tomorrow at 5 PM', does: 'Saves only after you say yes' },
          { say: 'Check my email', does: 'Read-only. Never sends or deletes' },
          { say: 'Pause the music', does: 'Done on the Mac' },
        ],
      },
      colors: { bg: '#0c1424', text: '#e6edf7', muted: '#93a4bf' },
      details: {
        about: [
          'My assistant, built on the open-source OpenJarvis framework. Talk or type; it answers out loud. Everything runs on the Mac.',
        ],
        points: [
          'Qwen3.5 4B on Apple MLX, Whisper to listen, Qwen3-TTS to speak.',
          'Asks before saving reminders or events. Mail is read-only.',
          'Audio is never saved.',
        ],
        greeting: { src: '/work/jarvis-greet.m4a', text: "Hello. I'm JARVIS, your personal assistant." },
      },
      theme: {
        bg: '#04050a',
        surface: 'rgb(6 10 16 / 0.8)',
        text: '#eaf6ff',
        muted: '#8aa0b3',
        accent: '#6fe8ff',
        onAccent: '#04050a',
        font: "'Geist Variable', sans-serif",
        radius: 0,
      },
    },
    {
      id: 'mora',
      icon: '/icons/mora.png',
      name: 'Mora',
      blurb: 'Track spending and savings. Works offline.',
      platform: 'Team project · React · Capacitor · SQLite',
      status: 'in-progress',
      frame: 'phone',
      media: {
        kind: 'slides',
        srcs: ['/work/mora-home.jpg', '/work/mora-cards.jpg', '/work/mora-chat.jpg', '/work/mora-history.jpg'],
        alt: 'Mora screens: home with balance and recurring payments, cards, chat with spending summary, history calendar',
      },
      colors: { bg: '#fbeed7', text: '#603d31', muted: '#7a5447' },
      details: {
        about: ['A finance tracker for spending, cards and savings goals. Works with no connection.'],
        points: [
          'Log spending by chatting. No cloud model.',
          'React, Capacitor and SQLite.',
          'Built with a team of four.',
        ],
        gallery: [
          { src: '/work/mora-home.jpg', caption: 'Balance and recurring payments' },
          { src: '/work/mora-cards.jpg', caption: 'Cards and goals' },
          { src: '/work/mora-chat.jpg', caption: 'Ask about your spending' },
          { src: '/work/mora-history.jpg', caption: 'History by day' },
        ],
      },
      theme: {
        bg: '#fff8f1',
        surface: '#fbeed7',
        text: '#603d31',
        muted: '#7a5447',
        accent: '#603d31',
        onAccent: '#ffffff',
        font: "'Plus Jakarta Sans', 'Geist Variable', sans-serif",
        radius: 24,
      },
    },
    {
      id: 'inkling',
      icon: '/icons/inkling.png',
      name: 'Inkling',
      blurb: 'Save links from any app. It tags them for you.',
      platform: 'iPhone · React · Capacitor',
      status: 'in-progress',
      stats: [
        { label: 'Saves from', value: 'YouTube, Instagram, X and more' },
        { label: 'Mascot', value: 'Mr. Ink, ~530 costumes' },
      ],
      frame: 'phone',
      wide: true,
      media: {
        kind: 'slides',
        srcs: ['/work/inkling-vault.jpg', '/work/inkling-tags.jpg', '/work/inkling-share.jpg', '/work/inkling-sync.jpg'],
        alt: 'Inkling screens: saved links grid, smart tag folders, share sheet, sync',
      },
      colors: { bg: '#fbd9cd', text: '#23242a', muted: '#5d5b5c' },
      details: {
        about: [
          'Copy a link from YouTube, Instagram, X, TikTok, Reddit or GitHub. Inkling pulls the thumbnail and suggests tags.',
        ],
        points: [
          'Syncs across devices with a vault code. Works offline.',
          'Deleted links go to a Trash with undo.',
          'Not on the App Store yet.',
        ],
      },
      theme: {
        bg: '#fbd9cd',
        surface: '#fff8f3',
        text: '#23242a',
        muted: '#5d5b5c',
        accent: '#f2795f',
        onAccent: '#23242a',
        font: "'Plus Jakarta Sans', 'Geist Variable', sans-serif",
        display: "'Fraunces Variable', Georgia, serif",
        radius: 16,
      },
    },
  ] as Project[],

  // Cycles one at a time on its tile.
  achievements: [
    { big: '1st', title: 'Runner-Up · HackForGov 5 CTF', detail: '12 teams · DICT XII', year: '2026' },
    { big: '2nd', title: 'Runner-Up · Hack for Gov CTF', detail: 'DICT XII', year: '2025' },
    { big: 'Map', title: 'Community Mapping System', detail: 'Fatima, Uhaw, General Santos City' },
    { big: 'JITS', title: 'Finance & Transportation Officer', detail: 'Junior IT Society, MSU-GSC' },
  ] as Achievement[],

  education: {
    short: 'BSIT', // the big text on the tile
    degree: 'BS Information Technology',
    school: 'Mindanao State University – General Santos',
    years: '2024 – now',
  },

  // The tools tile. Add or remove names freely; each group is one row.
  stackHeading: 'Full-stack, web to phone',
  stack: [
    { group: 'Web', items: ['React', 'Next.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'three.js'] },
    { group: 'Mobile', items: ['Swift', 'SwiftUI', 'Kotlin', 'Capacitor'] },
    { group: 'Backend & data', items: ['Node.js', 'Express', 'Supabase', 'PostgreSQL', 'SQLite', 'MongoDB'] },
    { group: 'AI & security', items: ['Python', 'YOLO', 'Computer vision', 'CTF'] },
  ],

  // Smaller projects, text only. They share one tile.
  sideProjects: [
    {
      name: 'Weekly Stars',
      blurb: 'A daily word becomes a weekly constellation.',
      platform: 'iPhone · Android',
      status: 'in-progress',
      details: {
        about: ["Each day's word becomes a star. On day 7 the week's stars join into a constellation, with a quote and a letter."],
        points: ['Works offline. Data stays on the phone.', 'Home-screen widgets.', 'Not on a real phone yet.'],
      },
      theme: {
        bg: '#000000',
        surface: 'rgb(255 255 255 / 0.06)',
        text: '#ffffff',
        muted: 'rgb(255 255 255 / 0.64)',
        accent: '#ffffff',
        onAccent: '#000000',
        font: "'Geist Variable', sans-serif",
        display: "'Instrument Serif', Georgia, serif",
        radius: 24,
      },
    },
    {
      name: 'Study Planner',
      blurb: 'A calm study tracker.',
      platform: 'Web',
      status: 'in-progress',
      details: { about: ['A calm, ADHD-friendly study tracker.'], points: ['React, Vite and Tailwind.'] },
      theme: {
        bg: '#f7eee1',
        surface: '#fdf8f1',
        text: '#3b1f2b',
        muted: '#6d4b58',
        accent: '#9c3a50',
        onAccent: '#ffffff',
        font: "'Nunito Variable', sans-serif",
        display: "'Fraunces Variable', Georgia, serif",
        radius: 24,
      },
    },
  ] as SideProject[],

  contactHeading: 'Have a project or an internship?',
  // What people can hire you for, shown beside the contact details.
  services: ['Websites and web apps', 'iPhone and Android apps', 'Backends, APIs and databases'],
  email: 'llorenklintvincent@gmail.com',
  languages: 'English · Tagalog · Cebuano',
  links: [
    { label: 'GitHub', href: 'https://github.com/cyph35' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/klint-vincent-lloren-developergenji' },
    { label: 'CV', href: '/cv.pdf' },
  ] as Link[],

  footer: '© 2026 Klint Vincent Lloren',
};
