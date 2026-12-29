// The brand gate, shared by every app. Do not edit in an app: it comes from the Foundations release.
// Fails when a served logo or icon differs from the master, when an extra logo file appears,
// or when a web app manifest points at an icon that is not part of the master set.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pins = JSON.parse(await readFile(path.join(root, 'brand/foundations.lock.json'), 'utf8')).files;
const names = ['lockup.svg', 'icon.svg', 'apple-touch-icon.png', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og-image.png'];
const looksLikeBrand = /(logo|lockup|favicon|icon|swoosh|mark|og-image)[^/]*\.(svg|png|ico|jpe?g|webp)$/i;
// Folders that are never served. brand-kit is the owner's reference pack, not part of an app.
const skip = new Set(['node_modules', 'dist', '.git', '.vercel', 'brand-kit', 'go-live', 'tests', 'tests_browser', 'tests_repo', 'tests_db']);
async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await walk(full)); else found.push(full);
  }
  return found;
}
const problems = [];
let checked = 0;
for (const file of await walk(root)) {
  const name = path.basename(file), shown = path.relative(root, file).replaceAll('\\', '/');
  if (names.includes(name)) {
    let bytes = await readFile(file);
    if (name.endsWith('.svg')) bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
    if (createHash('sha256').update(bytes).digest('hex') !== pins[`brand/${name}`]) problems.push(`${shown} differs from the master`);
    checked++;
  } else if (looksLikeBrand.test(name)) problems.push(`${shown} is an extra logo or icon file; only the master set is allowed`);
  if (name.endsWith('.webmanifest')) {
    for (const icon of JSON.parse(await readFile(file, 'utf8')).icons ?? []) {
      if (!names.includes(path.posix.basename(icon.src))) problems.push(`${shown} points at ${icon.src}, which is not a master icon`);
    }
  }
}
if (!checked) problems.push('no brand files were found to check');
if (problems.length) { console.error(`Brand check failed:\n- ${problems.join('\n- ')}`); process.exitCode = 1; }
else console.log(`Brand check passed: ${checked} logo and icon files match the master.`);
