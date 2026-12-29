// Copies the Music in Style web app into www/ for the native shell.
// Usage: node scripts/sync-web.mjs [sourceDir]   (default: web-src)
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(import.meta.url), '..', '..');
const src = resolve(process.argv[2] || join(here, 'web-src'));
const out = join(here, 'www');

// The in-browser instrument separation models (~115 MB) are not bundled into the app;
// they stay on the website until a download-on-demand path exists.
const SKIP = new Set(['sep']);
const MAX_FILE = 5 * 1024 * 1024;

if (!existsSync(join(src, 'index.html'))) {
  console.error('No index.html in ' + src);
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(src, out, {
  recursive: true,
  filter: (p) => {
    const rel = relative(src, p);
    if (!rel) return true;
    const top = rel.split(sep)[0];
    if (SKIP.has(top)) return false;
    if (statSync(p).isFile() && statSync(p).size > MAX_FILE) return false;
    return true;
  },
});
cpSync(join(here, 'native', 'native.js'), join(out, 'native.js'));
cpSync(join(here, 'native', 'native.css'), join(out, 'native.css'));

let html = readFileSync(join(out, 'index.html'), 'utf8');
html = html.replace(
  /<meta name="viewport" content="([^"]*)">/,
  (m, c) => (c.includes('viewport-fit') ? m : `<meta name="viewport" content="${c},viewport-fit=cover">`)
);
if (!html.includes('src="native.js"')) {
  const tag = '<link rel="stylesheet" href="native.css"><script src="native.js" defer></script>';
  const i = html.indexOf('</head>');
  if (i < 0) throw new Error('index.html has no </head>');
  html = html.slice(0, i) + tag + html.slice(i);
}
writeFileSync(join(out, 'index.html'), html);
console.log('www/ ready from ' + src);
