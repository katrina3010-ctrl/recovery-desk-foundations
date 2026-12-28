// Draws every app icon from brand/lockup.svg, the one approved logo. Run: node tools/build-icons.mjs
// Needs Playwright available to Node; nothing else.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_FROM || root, 'x.js'))('playwright');
const lockup = (await readFile(path.join(root, 'brand/lockup.svg'), 'utf8')).trim();

// Full-bleed square for phones: the system rounds or crops it, so the gradient must reach every edge.
// `scale` shrinks the swoosh toward the centre so a circular crop never cuts it.
const square = scale => lockup
  .replace('<rect x="2" y="2" width="36" height="36" rx="11" fill="url(#rdgrad)"/>', '<rect width="40" height="40" fill="url(#rdgrad)"/>')
  .replace('<svg x="6.5" y="10" width="27" height="21"', `<svg x="${20 - 13.5 * scale}" y="${20.5 - 10.5 * scale}" width="${27 * scale}" height="${21 * scale}"`);

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
async function png(svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0}svg.root{display:block}</style>${svg.replace('<svg ', `<svg class="root" width="${size}" height="${size}" `)}`);
  return page.screenshot({ omitBackground: true });
}
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at); head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map(image => image.data)]);
}
const out = (name, data) => writeFile(path.join(root, 'brand', name), data);
await out('icon-192.png', await png(lockup, 192));
await out('icon-512.png', await png(lockup, 512));
await out('icon-maskable-512.png', await png(square(0.82), 512));
await out('apple-touch-icon.png', await png(square(1), 180));
const small = [];
for (const size of [16, 32, 48]) small.push({ size, data: await png(lockup, size) });
await out('favicon.ico', ico(small));
await out('icon.svg', lockup + '\n');
await browser.close();
console.log('Icons drawn from brand/lockup.svg.');
