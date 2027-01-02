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
const print = (app, name) => createHash('sha256').update(readFileSync(path.join(root, app === 'brand' ? 'brand' : `app-icons/${app}`, name))).digest('hex').slice(0, 8);
const address = (app, name) => `/app-icons/${app}/${name}?v=${print(app, name)}`;
const four = app => ['icon-192', 'icon-512', 'icon-maskable-192', 'icon-maskable-512'].map(name => { const size = name.match(/\d+$/)[0]; return { src: address(app, `${name}.png`), sizes: `${size}x${size}`, type: 'image/png', purpose: name.includes('maskable') ? 'maskable' : 'any' }; });
const page = (ico, png, apple) => `<html><head><link rel="shortcut icon" href="${ico}"><link rel="icon" type="image/png" sizes="192x192" href="${png}"><link rel="apple-touch-icon" href="${apple}"></head></html>`;
const goodPage = page(address('hq', 'favicon.ico'), address('hq', 'icon-192.png'), address('hq', 'apple-touch-icon.png'));

// A pretend app: the pinned master files plus one app's icons, checked by its own copy of the gate.
function site(change = () => {}, args = [], after = () => {}) {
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
  manifest(four('hq'));
  writeFileSync(path.join(dir, 'index.html'), goodPage);
  change(dir, manifest);
  const run = spawnSync(process.execPath, [path.join(dir, 'brand/check-brand.mjs'), ...args], { encoding: 'utf8' });
  after(dir);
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
  for (const app of ['product', 'website', 'hub']) assert.equal(seen.get(app), lockup, `${app} wears the company logo as it is`);
  assert.equal(new Set(seen.values()).size, 3, 'HQ and Readiness each have their own colour');
});

// Every small picture inside a Windows icon, as rows of [red, green, blue, seen].
function pictures(app) {
  const bytes = readFileSync(path.join(root, 'app-icons', app, 'favicon.ico'));
  return Array.from({ length: bytes.readUInt16LE(4) }, (_, i) => {
    const at = 6 + 16 * i, size = bytes[at] || 256, from = bytes.readUInt32LE(at + 12);
    if (size === 256) return { size };
    return { size, at: (x, y) => { const p = from + 40 + ((size - 1 - y) * size + x) * 4; return [bytes[p + 2], bytes[p + 1], bytes[p], bytes[p + 3]]; } };
  });
}

test('each Windows icon holds every size Windows and Chrome ask for', () => {
  for (const app of apps) assert.deepEqual(pictures(app).map(p => p.size), [16, 20, 24, 32, 40, 48, 64, 256]);
});

test('every small size has the same gap, corners and shape in all five apps, and its own colour', () => {
  const shapes = {};
  for (const app of apps) for (const { size, at } of pictures(app).filter(p => p.size <= 48)) {
    const seen = Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => at(x, y)[3]));
    const gap = Math.max(1, Math.round(size * 0.05)), mid = size >> 1, last = size - 1;
    for (const [x, y] of [[mid, gap - 1], [gap - 1, mid], [mid, last - gap + 1], [last - gap + 1, mid]]) assert.equal(seen[y][x], 0, `${app} ${size}: clear gap`);
    for (const [x, y] of [[mid, gap], [gap, mid], [mid, last - gap], [last - gap, mid]]) assert.equal(seen[y][x], 255, `${app} ${size}: sharp edge`);
    assert.equal(seen[gap][gap], 0, `${app} ${size}: round corner`);
    const text = JSON.stringify(seen); shapes[size] ??= text; assert.equal(text, shapes[size], `${app} ${size}: same shape as the others`);
    const [r, g, b] = at(Math.floor(size * 0.8), Math.floor(size * 0.7));
    const colour = g > r + 15 && g > b + 15 ? 'green' : b > r + 50 ? 'blue' : b > g && g > r ? 'grey' : 'other';
    assert.equal(colour, { hq: 'blue', readiness: 'grey' }[app] ?? 'green', `${app} ${size}`);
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
  const first = change => (dir, manifest) => manifest(four('hq').map((icon, i) => (i ? icon : { ...icon, ...change })));
  stops(first({ purpose: 'any maskable' }), /wrong purpose/);
  stops(first({ sizes: '512x512' }), /wrong purpose, size or type/);
  stops(first({ src: '/brand/icon-192.png' }), /address must be/);
  stops((dir, manifest) => manifest(four('hq').slice(1)), /must list/);
});

test('a page can only name an icon at an address that carries its picture, and --fix puts it in', () => {
  const write = text => dir => writeFileSync(path.join(dir, 'index.html'), text);
  const stops = (text, words) => { const result = site(write(text)); assert.ok(!result.ok); assert.match(result.text, words); };
  const old = page('/favicon.ico', '/app-icons/hq/icon-192.png', '/apple-touch-icon.png');
  stops(old, /names \/favicon\.ico, but the address must be \/app-icons\/hq\/favicon\.ico\?v=/);
  stops(goodPage.replace(/\?v=\w+/, '?v=00000000'), /address must be/);
  stops(goodPage.replaceAll('/hq/', '/hub/'), /address must be/);
  stops('<html><head></head></html>', /does not name its icon/);
  const fixed = site(write(old), ['--fix'], dir => assert.equal(readFileSync(path.join(dir, 'index.html'), 'utf8'), goodPage));
  assert.ok(fixed.ok, fixed.text);
  const customer = page(...['favicon.ico', 'icon-192.png', 'apple-touch-icon.png'].map(name => `brand/${name}?v=${print('brand', name)}`));
  const green = site(dir => writeFileSync(path.join(dir, 'sign.html'), customer));
  assert.ok(green.ok, green.text);
});

test('the picture shown when a link is shared has an address that changes with it, and --fix puts it in', () => {
  const right = `https://site.example/og-image.png?v=${print('brand', 'og-image.png')}`;
  const shared = address => goodPage.replace('</head>', `<meta property="og:image" content="${address}"><meta name='twitter:image' content='${address}'></head>`);
  const write = (text, file = 'index.html') => dir => writeFileSync(path.join(dir, file), text);
  assert.ok(site(write(shared(right))).ok);
  for (const old of ['https://site.example/og-image.png', 'https://site.example/og-image.png?v=00000000', `${right}&x=1`, 'https://site.example/og-image.png#x']) {
    const result = site(write(shared(old))); assert.ok(!result.ok, old); assert.match(result.text, /og-image\.png\S*, but the address must be https:\/\/site\.example\/og-image\.png\?v=/);
    const fixed = site(write(shared(old)), ['--fix'], dir => assert.equal(readFileSync(path.join(dir, 'index.html'), 'utf8'), shared(right))); assert.ok(fixed.ok, fixed.text);
  }
  // A script that writes pages is held to it as well. A plain list of files to copy is not an address.
  assert.ok(!site(write('const page = `<meta property="og:image" content="${SITE}/og-image.png">`;', 'build.mjs')).ok);
  assert.ok(site(write("const copy = ['og-image.png', 'favicon'];", 'build.mjs')).ok);
});

test('an icon line counts however it is written', () => {
  const result = (text, args, after) => site(dir => writeFileSync(path.join(dir, 'index.html'), text), args, after);
  const ico = address('hq', 'favicon.ico'), old = '/favicon.ico';
  // the same line, spelt every way a browser still reads, at the address under test
  const ways = {
    'capital letters': at => `<LINK REL="ICON" HREF="${at}">`,
    'single quotes': at => `<link rel='icon' href='${at}'>`,
    'no quotes': at => `<link rel=icon href=${at}>`,
    'address first': at => `<link href="${at}" rel="icon">`,
    'spaces round the equals sign': at => `<link rel = "icon" href = "${at}">`,
    'several lines': at => `<link\n  rel="icon"\n  href="${at}"\n>`,
    'words the other way round': at => `<link rel="icon shortcut" href="${at}">`,
    'an extra word': at => `<link rel="alternate icon" href="${at}">`,
    'extra spaces in the words': at => `<link rel=" shortcut  icon " href="${at}">`,
    'a bracket in another part': at => `<link title="a > b" rel="icon" href="${at}">`,
    'a right address in a part browsers ignore': at => `<link rel="icon" data-href="${ico}" href="${at}">`,
    'a wrong word in a part browsers ignore': at => `<link data-rel="stylesheet" rel="icon" href="${at}">`,
    'closed like XML': at => `<link rel="icon" href="${at}"/>`,
  };
  for (const [way, line] of Object.entries(ways)) {
    const bad = result(goodPage.replace('</head>', `${line(old)}</head>`));
    assert.ok(!bad.ok, `${way}: an old address got through`);
    assert.match(bad.text, /names \/favicon\.ico, but the address must be/, way);
    const good = result(`<html><head>${line(ico)}</head></html>`);
    assert.ok(good.ok, `${way}: ${good.text}`);
    result(`<html><head>${line(old)}</head></html>`, ['--fix'], dir => assert.ok(readFileSync(path.join(dir, 'index.html'), 'utf8').includes(ico), `${way}: --fix left the old address`));
  }
  for (const rel of ['apple-touch-icon-precomposed', 'Apple-Touch-Icon']) assert.match(result(goodPage.replace('</head>', `<link rel="${rel}" href="/apple-touch-icon.png"></head>`)).text, /address must be \/app-icons\/hq\/apple-touch-icon/);
});

test('an icon put in some other way is refused, not missed', () => {
  const stops = (text, words, file = 'index.html') => { const r = site(dir => writeFileSync(path.join(dir, file), text)); assert.ok(!r.ok, text); assert.match(r.text, words); };
  const add = extra => goodPage.replace('</head>', `${extra}</head>`);
  stops(add('<link rel="icon">'), /no address/);
  stops(add('<meta name="x" content="/favicon.ico">'), /names \/favicon\.ico, but the address must be/);
  stops(add("<script>const l=document.createElement('link');l.rel='icon';l.href=x;</script>"), /from a script/);
  stops("link.setAttribute('rel', 'shortcut icon');", /from a script/, 'app.js');
  stops("h('link', { rel: 'icon', href: x });", /from a script/, 'app.js');
  stops('const head = "<link rel=\\"icon\\" href=\\"/favicon.ico\\">";', /address must be/, 'build.mjs');
  const words = site(dir => writeFileSync(path.join(dir, 'app.js'), "const a = { rel: 'noopener' }; const b = 'icon'; const c = 'rel=\"stylesheet\"';"));
  assert.ok(words.ok, words.text);
});

test('a logo drawn inside a page uses the master curve, and --fix replaces an old one', () => {
  const curve = lockup.match(/\bd="(M [^"]*Z)"/)[1];
  assert.ok(/ C /.test(curve) && !/ L .* L /.test(curve), 'the curve is smooth, with one straight end');
  const old = 'M 16.11 73.00 L 20 72.9 L 26 71.6 L 33 68.7 L 40 64.5 L 47 59 L 54 52.4 L 82 34.5 L 82 17.5 L 15.9 67 Z';
  const put = d => dir => writeFileSync(path.join(dir, 'index.html'), goodPage.replace('</html>', `<symbol id="lkmk"><path d="${d}"/></symbol></html>`));
  const bad = site(put(old));
  assert.ok(!bad.ok); assert.match(bad.text, /draws an old logo curve/);
  const good = site(put(curve));
  assert.ok(good.ok, good.text); assert.match(good.text, /1 logos drawn inside pages/);
  const fixed = site(put(old), ['--fix'], dir => assert.ok(readFileSync(path.join(dir, 'index.html'), 'utf8').includes(curve)));
  assert.ok(fixed.ok, fixed.text);
});

test('the menu icons are one set: same style, no two alike, and an app can only use them as they are', () => {
  const { size, line, drawings } = JSON.parse(readFileSync(path.join(root, 'brand/contract.json'), 'utf8')).brand.menuIcons;
  assert.deepEqual([size, line], [19, 1.8]);
  assert.equal(new Set(Object.values(drawings)).size, Object.keys(drawings).length, 'two meanings never share a drawing');
  for (const [name, drawing] of Object.entries(drawings)) {
    assert.match(name, /^[a-z]+$/);
    assert.match(drawing, /^(<(path d|circle cx|rect x)="[^<>]*"\/>)+$/, name);
    assert.doesNotMatch(drawing, /stroke|fill|transform|style|class|["' ]on\w+=/, `${name} leaves colour, line and size to the set`);
  }
  const body = inside => goodPage.replace('</html>', `<body>${inside}</body></html>`);
  const write = text => dir => writeFileSync(path.join(dir, 'index.html'), text);
  let fixed = '';
  const raw = body('<svg class="x" data-menu-icon="settings" stroke-width="2"><path d="M1 1"/></svg><script>const MENU_ICONS = {};\nconst next = 1;</script>');
  const run = site(write(raw), ['--fix'], dir => { fixed = readFileSync(path.join(dir, 'index.html'), 'utf8'); });
  assert.ok(run.ok, run.text); assert.match(run.text, /The menu icons are the shared set/);
  assert.ok(fixed.includes(`stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${drawings.settings}</svg>`));
  const set = JSON.parse(fixed.match(/const MENU_ICONS = (.*);\nconst next = 1;/)[1]);
  assert.match(set.open, /^<svg viewBox="0 0 24 24" width="19" height="19" /); delete set.open; assert.deepEqual(set, drawings);
  const good = site(write(fixed)); assert.ok(good.ok, good.text);
  const stops = (text, words) => { const result = site(write(text)); assert.ok(!result.ok); assert.match(result.text, words); };
  stops(raw, /draws the settings menu icon its own way/);
  stops(fixed.replace('"home":"<path d=\\"M3', '"home":"<path d=\\"M4'), /its own copy of the menu icons/);
  stops(fixed.replace('data-menu-icon="settings"', 'data-menu-icon="cog"'), /names the menu icon cog, which is not in the shared set/);
});
