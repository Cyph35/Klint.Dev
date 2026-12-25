// Renders resume/resume.html to public/resume.pdf with the installed Google Chrome.
// Run from the project folder: node resume/build.mjs
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const html = fileURLToPath(new URL('./resume.html', import.meta.url));
const pdf = fileURLToPath(new URL('../public/resume.pdf', import.meta.url));
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

execFileSync(chrome, ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, `file://${html}`], { stdio: 'inherit' });
console.log('Wrote', pdf);
