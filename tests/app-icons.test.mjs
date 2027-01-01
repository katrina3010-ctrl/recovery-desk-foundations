import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apps = ['product', 'website', 'hq', 'hub', 'readiness'];
const lockup = readFileSync(path.join(root, 'brand/lockup.svg'), 'utf8').replace(/\r\n/g, '\n').trim();
const icon = (app, name) => ({ src: `/app-icons/${app}/${name}.png`, sizes: '512x512', type: 'image/png', purpose: name.includes('maskable') ? 'maskable' : 'any' });

// A pretend app: the pinned master files plus one app's icons, checked by its own copy of the gate.
function site(change = () => {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'rd-gate-'));
  cpSync(path.join(root, 'brand'), path.join(dir, 'brand'), { recursive: true });
  cpSync(path.join(root, 'app-icons/hq'), path.join(dir, 'app-icons/hq'), { recursive: true });
  for (const name of ['favicon.ico', 'apple-touch-icon.png']) cpSync(path.join(root, 'app-icons/hq', name), path.join(dir, name));
  const files = {};
  for (const name of readdirSync(path.join(dir, 'brand'))) {
    let bytes = readFileSync(path.join(dir, 'brand', name));
    if (/\.(json|css|svg)$/.test(name)) bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
    files[`brand/${name}`] = createHash('sha256').update(bytes).digest('hex');
  }
  writeFileSync(path.join(dir, 'brand/foundations.lock.json'), JSON.stringify({ files }));
  const manifest = icons => writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify({ icons }));
  manifest([icon('hq', 'icon-512'), icon('hq', 'icon-maskable-512')]);
  change(dir, manifest);
  const run = spawnSync(process.execPath, [path.join(dir, 'brand/check-brand.mjs')], { encoding: 'utf8' });
  rmSync(dir, { recursive: true, force: true });
  return { ok: run.status === 0, text: run.stdout + run.stderr };
}

test('every app icon is the one logo with only the tile colour changed', () => {
  assert.deepEqual(readdirSync(path.join(root, 'app-icons')).sort(), [...apps].sort());
  const plain = svg => svg.trim().replace(/stop-color="#[0-9a-f]{6}"/g, 'stop-color=""');
  const seen = new Map();
  for (const app of apps) {
    const svg = readFileSync(path.join(root, 'app-icons', app, 'icon.svg'), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(plain(svg), plain(lockup));
    seen.set(app, svg.trim());
  }
  assert.equal(seen.get('product'), lockup, 'Product wears the logo as it is');
  assert.equal(seen.get('website'), lockup, 'Website matches Product');
  assert.equal(new Set(seen.values()).size, 4, 'HQ, Hub and Readiness each have their own colour');
});

test('each Windows icon holds all six sizes', () => {
  for (const app of apps) {
    const bytes = readFileSync(path.join(root, 'app-icons', app, 'favicon.ico'));
    const sizes = Array.from({ length: bytes.readUInt16LE(4) }, (_, i) => bytes[6 + 16 * i] || 256);
    assert.deepEqual(sizes, [16, 24, 32, 48, 64, 256]);
  }
});

test('the gate passes a site with its own app icons, and one that has not moved yet', () => {
  const own = site(); assert.ok(own.ok, own.text);
  const old = site((dir, manifest) => {
    rmSync(path.join(dir, 'app-icons'), { recursive: true });
    for (const name of ['favicon.ico', 'apple-touch-icon.png']) cpSync(path.join(root, 'brand', name), path.join(dir, name));
    manifest([{ src: '/brand/icon-512.png', purpose: 'any' }]);
  });
  assert.ok(old.ok, old.text);
});

test('the gate stops every way an odd icon could get in', () => {
  const stops = (change, words) => { const result = site(change); assert.ok(!result.ok); assert.match(result.text, words); };
  stops(dir => writeFileSync(path.join(dir, 'app-icons/hq/icon-192.png'), 'x'), /differs from the approved hq icon/);
  stops(dir => rmSync(path.join(dir, 'app-icons/hq/icon-maskable-192.png')), /is missing/);
  stops(dir => cpSync(path.join(root, 'app-icons/hub/favicon.ico'), path.join(dir, 'favicon.ico')), /differs from the approved hq icon/);
  stops(dir => cpSync(path.join(root, 'app-icons/hub'), path.join(dir, 'app-icons/hub'), { recursive: true }), /more than one app/);
  stops(dir => { mkdirSync(path.join(dir, 'app-icons/other')); writeFileSync(path.join(dir, 'app-icons/other/x.png'), 'x'); }, /not in an approved/);
  stops(dir => cpSync(path.join(root, 'app-icons/hq/icon-192.png'), path.join(dir, 'brand/icon-192.png')), /differs from the master/);
  stops((dir, manifest) => manifest([{ ...icon('hq', 'icon-maskable-512'), purpose: 'any' }]), /wrong purpose/);
  stops((dir, manifest) => manifest([{ ...icon('hq', 'icon-512'), purpose: 'any maskable' }]), /wrong purpose/);
  stops((dir, manifest) => manifest([{ src: '/brand/icon-512.png', purpose: 'any' }]), /not an approved hq icon/);
});
