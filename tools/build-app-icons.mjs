// Draws every logo and icon picture from brand/lockup.svg: one set for each app into app-icons/<app>/, and the company
// green set into brand/. Run: node tools/build-app-icons.mjs
// Every set is brand/lockup.svg with only the tile colour changed: same tile, same swoosh, same gold dot, same size.
// Needs sharp available to Node (set SHARP_FROM to a folder that has it); nothing else.
// After a change, copy the hashes this prints into brand/check-brand.mjs and tools/verify.mjs.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(process.env.SHARP_FROM || root, 'x.js'))('sharp');
const lockup = (await readFile(path.join(root, 'brand/lockup.svg'), 'utf8')).replace(/\r\n/g, '\n').trim();

// Top left, middle and bottom right of the tile. Product, Website and Hub are what the public sees, so they keep
// the logo's own emerald. HQ and Readiness have a colour each.
const emerald = ['#2fb285', '#1f7d5c', '#123a2c'];
const tiles = {
  product: emerald,
  website: emerald,
  hub: emerald,
  hq: ['#4a86dc', '#2458a6', '#122f5e'],
  readiness: ['#8a9fb0', '#56697a', '#27333e'],
};
const swap = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`Expected exactly one "${from}" in lockup.svg`);
  return text.replace(from, to);
};
const tinted = colours => emerald.reduce((svg, from, i) => swap(svg, `stop-color="${from}"`, `stop-color="${colours[i]}"`), lockup);
// Full-bleed square for phones, which crop it themselves. `scale` keeps the swoosh inside a circular crop.
const square = (svg, scale) => swap(
  swap(svg, '<rect x="2" y="2" width="36" height="36" rx="11" fill="url(#rdgrad)"/>', '<rect width="40" height="40" fill="url(#rdgrad)"/>'),
  '<svg x="6.5" y="10" width="27" height="21"', `<svg x="${20 - 13.5 * scale}" y="${20.5 - 10.5 * scale}" width="${27 * scale}" height="${21 * scale}"`);
const draw = (svg, size) => sharp(Buffer.from(swap(svg, 'viewBox="0 0 40 40"', `width="${size}" height="${size}" viewBox="0 0 40 40"`)));
const png = (svg, size) => draw(svg, size).png({ compressionLevel: 9 }).toBuffer();

// Windows icon: plain 32-bit pictures for the small sizes, which every part of Windows reads, and a PNG for 256.
async function bitmap(image, size) {
  const pixels = await image.ensureAlpha().raw().toBuffer();
  const maskRow = Math.ceil(size / 32) * 4, head = Buffer.alloc(40), colour = Buffer.alloc(size * size * 4), mask = Buffer.alloc(maskRow * size);
  head.writeUInt32LE(40, 0); head.writeInt32LE(size, 4); head.writeInt32LE(size * 2, 8);
  head.writeUInt16LE(1, 12); head.writeUInt16LE(32, 14); head.writeUInt32LE(colour.length + mask.length, 20);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const from = (y * size + x) * 4, row = size - 1 - y, to = (row * size + x) * 4;
    colour[to] = pixels[from + 2]; colour[to + 1] = pixels[from + 1]; colour[to + 2] = pixels[from]; colour[to + 3] = pixels[from + 3];
    if (!pixels[from + 3]) mask[row * maskRow + (x >> 3)] |= 128 >> (x & 7);
  }
  return Buffer.concat([head, colour, mask]);
}
// The small sizes. Same tile, corners, line and padding as the big icon, but the gap round the tile is a whole number of
// pixels, so its edge is sharp. Without that, a 16 pixel icon has a faint outer edge, and Chrome stretches it on the taskbar.
const SMALL = [16, 20, 24, 32, 40, 48];
const onPixels = (svg, size) => {
  const gap = Math.max(1, Math.round(size * 0.05)), tile = size - 2 * gap;
  return swap(svg, 'viewBox="0 0 40 40"', `viewBox="${2 - gap * 36 / tile} ${2 - gap * 36 / tile} ${size * 36 / tile} ${size * 36 / tile}"`);
};
async function small(svg, size) {
  const view = onPixels(svg, size);
  return sharp(Buffer.from(swap(view, '<svg xmlns="http://www.w3.org/2000/svg" viewBox', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox`)));
}
async function ico(svg) {
  const images = [];
  for (const size of SMALL) images.push({ size, data: await bitmap(await small(svg, size), size) });
  images.push({ size: 64, data: await bitmap(draw(svg, 64), 64) });
  images.push({ size: 256, data: await png(svg, 256) });
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size % 256, at); head.writeUInt8(size % 256, at + 1);
    head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map(image => image.data)]);
}

for (const [app, colours] of Object.entries(tiles)) {
  const svg = tinted(colours), dir = path.join(root, 'app-icons', app);
  await mkdir(dir, { recursive: true });
  const files = {
    'icon.svg': Buffer.from(`${svg}\n`),
    'icon-192.png': await png(svg, 192),
    'icon-512.png': await png(svg, 512),
    'icon-maskable-192.png': await png(square(svg, 0.82), 192),
    'icon-maskable-512.png': await png(square(svg, 0.82), 512),
    'apple-touch-icon.png': await png(square(svg, 1), 180),
    'favicon.ico': await ico(svg),
  };
  // The green set is the same picture in every place it is used.
  if (app === 'product') for (const name of ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.ico']) {
    await writeFile(path.join(root, 'brand', name), files[name]);
  }
  console.log(`  ${app}: {`);
  for (const [name, data] of Object.entries(files)) {
    await writeFile(path.join(dir, name), data);
    console.log(`    '${name}': '${createHash('sha256').update(data).digest('hex')}',`);
  }
  console.log('  },');
}
