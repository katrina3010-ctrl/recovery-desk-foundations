// The brand gate, shared by every app. Do not edit in an app: it comes from the Foundations release.
// Fails when a served logo or icon differs from the master, when an extra logo file appears,
// or when a web app manifest points at an icon that is not part of the master set.
// A site with an app-icons/<app>/ folder uses that app's own tab, phone and taskbar icons.
// Those files are checked just as strictly, against the hashes below. Everything in brand/ stays the master.
//
// Browsers keep a page's icon for days and never ask for it again at the same address. So every icon a page or manifest
// names must carry the first 8 letters of that picture's own fingerprint, like /app-icons/hq/favicon.ico?v=8a85a555.
// A changed picture then always has a new address. To put the right addresses in: node brand/check-brand.mjs --fix
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pins = JSON.parse(await readFile(path.join(root, 'brand/foundations.lock.json'), 'utf8')).files;
const names = ['lockup.svg', 'icon.svg', 'apple-touch-icon.png', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og-image.png'];
// Drawn from the master by tools/build-app-icons.mjs in Foundations.
const appIcons = {
  product: {
    'icon.svg': '61c5eb9a46bc5cb1b2d1f963f715edf2256f856df2741724577503270fcaba1a',
    'icon-192.png': '4ebb12d10bfd70052f7f37dac1e162453b33165bdb630ce812b6d51602489c8e',
    'icon-512.png': '498434ebb57cef128c5b7696088d168edf9619687a0a2f4a03510a01ae7756b9',
    'icon-maskable-192.png': 'bf9c8917b83a3f3e83b189dc34538595ce9de072264e122b6e44a2179eab0def',
    'icon-maskable-512.png': 'fed43a0d12f61d1a758b3fd76975c2964d204bf76a9200814e6c2d3b534d093d',
    'apple-touch-icon.png': '5634689b6eaf1283242b1e4f8bc5f6dd922556c9e5065753508f708b425394ff',
    'favicon.ico': '13ff0d8e081ab04934497f23caff11790ff502d994a1554b311bac1d006f3c99',
  },
  website: {
    'icon.svg': '61c5eb9a46bc5cb1b2d1f963f715edf2256f856df2741724577503270fcaba1a',
    'icon-192.png': '4ebb12d10bfd70052f7f37dac1e162453b33165bdb630ce812b6d51602489c8e',
    'icon-512.png': '498434ebb57cef128c5b7696088d168edf9619687a0a2f4a03510a01ae7756b9',
    'icon-maskable-192.png': 'bf9c8917b83a3f3e83b189dc34538595ce9de072264e122b6e44a2179eab0def',
    'icon-maskable-512.png': 'fed43a0d12f61d1a758b3fd76975c2964d204bf76a9200814e6c2d3b534d093d',
    'apple-touch-icon.png': '5634689b6eaf1283242b1e4f8bc5f6dd922556c9e5065753508f708b425394ff',
    'favicon.ico': '13ff0d8e081ab04934497f23caff11790ff502d994a1554b311bac1d006f3c99',
  },
  hub: {
    'icon.svg': '61c5eb9a46bc5cb1b2d1f963f715edf2256f856df2741724577503270fcaba1a',
    'icon-192.png': '4ebb12d10bfd70052f7f37dac1e162453b33165bdb630ce812b6d51602489c8e',
    'icon-512.png': '498434ebb57cef128c5b7696088d168edf9619687a0a2f4a03510a01ae7756b9',
    'icon-maskable-192.png': 'bf9c8917b83a3f3e83b189dc34538595ce9de072264e122b6e44a2179eab0def',
    'icon-maskable-512.png': 'fed43a0d12f61d1a758b3fd76975c2964d204bf76a9200814e6c2d3b534d093d',
    'apple-touch-icon.png': '5634689b6eaf1283242b1e4f8bc5f6dd922556c9e5065753508f708b425394ff',
    'favicon.ico': '13ff0d8e081ab04934497f23caff11790ff502d994a1554b311bac1d006f3c99',
  },
  hq: {
    'icon.svg': '8c1b1c8f8d4d70d9e0bb34c1ebeaa82ac2bf1f510ea39265b668f72ff188cd2a',
    'icon-192.png': '57290944f3b339797863769b14bcc57faf227e58cac5ee0afdf36416380d4cfe',
    'icon-512.png': 'd987b75d4e65ba892e913ac4d8c036613830e182237d67d52aa6aae3724135db',
    'icon-maskable-192.png': 'd2b58a53d4f6b9882df2b756a4498b6810faf11bb6a714e9362db196209931da',
    'icon-maskable-512.png': 'd4bb1588b1b15b65fe1a5694a2b687eef52b56997f409c21c93395ce2a4cd914',
    'apple-touch-icon.png': 'f4b25027eca84fd24094081ce01b55b25084b2a39df6b45d718bf971c228a695',
    'favicon.ico': '8a85a555f72ce469b81939a87c7eab61ec30a6c59d386dc0cce954efb2af6779',
  },
  readiness: {
    'icon.svg': '4c12faafb6a32b18ec6b1ebd472a785b45414fe6bea6325305af4ee603941f28',
    'icon-192.png': '74c0249e2fb1d7cabe02626d83eb8718aba38ea7af5fc9c8adf38a6ce8febe60',
    'icon-512.png': 'dc205c38ffd5ede53dba720f57c6e2d9d40ee5eda7f19a9c5bb08dd9ad5b0646',
    'icon-maskable-192.png': '6501a5679273aacead24d733d6211829cfe6eea0721022cc2826584567460f0b',
    'icon-maskable-512.png': '22305bdd5553f388e8c7358cee5da4306e992afa46553b19b33c53d9c93a6989',
    'apple-touch-icon.png': 'e8b88b5580f3b6b48e472c6f4d7fcaae27d8c7d77588b137fd45058ad206ed6c',
    'favicon.ico': 'fc6d18cccf62816c8a8d3ad8eb87c84cd0a54556bd922b665b89daa993252faa',
  },
};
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
const all = await walk(root);
// Each site (this folder, a nested site or a public/ folder) has at most one app-icons/<app>/ folder.
const sites = new Map();
for (const file of all) {
  const at = file.split(path.sep), i = at.lastIndexOf('app-icons');
  if (i < 0) continue;
  const site = at.slice(0, i).join(path.sep), app = at.length === i + 3 ? at[i + 1] : '';
  if (!Object.hasOwn(appIcons, app)) { problems.push(`${path.relative(root, file)} is not in an approved app-icons folder`); continue; }
  if (sites.has(site) && sites.get(site) !== app) problems.push(`${path.relative(root, site) || '.'} has icons for more than one app`);
  sites.set(site, app);
}
for (const [site, app] of sites) for (const name of Object.keys(appIcons[app])) {
  if (!all.includes(path.join(site, 'app-icons', app, name))) problems.push(`app-icons/${app}/${name} is missing`);
}
function appFor(file) {
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    if (sites.has(dir)) return sites.get(dir);
    if (dir === root || dir === path.dirname(dir)) return null;
  }
}
for (const file of all) {
  const app = appFor(file), inBrand = path.basename(path.dirname(file)) === 'brand', own = app && !inBrand ? appIcons[app] : {};
  const name = path.basename(file), shown = path.relative(root, file).replaceAll('\\', '/');
  if (names.includes(name) || Object.hasOwn(own, name)) {
    let bytes = await readFile(file);
    if (name.endsWith('.svg')) bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
    if (createHash('sha256').update(bytes).digest('hex') !== (own[name] ?? pins[`brand/${name}`])) problems.push(own[name] ? `${shown} differs from the approved ${app} icon` : `${shown} differs from the master`);
    checked++;
  } else if (looksLikeBrand.test(name)) problems.push(`${shown} is an extra logo or icon file; only the master set is allowed`);
}

// Pages a customer opens keep the company's green icon, whichever app they are in.
const customerPages = ['sign.html'];
const fix = process.argv.includes('--fix');
const sizesOf = base => base.match(/-(\d+)\.png$/)?.[1];
const everyIcon = ['icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'];
// An icon line counts however it is written: capitals, single quotes, no quotes, any order, over several lines.
const linkTag = /<link\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;
function attributes(tag) {
  const parts = new Map();
  for (const m of tag.matchAll(/([^\s"'<>\/=\\]+)\s*=\s*(?:\\?(["'])(.*?)\\?\2|([^\s"'>]+))/gs)) {
    const name = m[1].toLowerCase(), value = m[3] ?? m[4];
    // The first one counts, as in a browser.
    if (!parts.has(name)) parts.set(name, { value, quoted: m[3] !== undefined, from: m.index + m[0].lastIndexOf(value), to: m.index + m[0].lastIndexOf(value) + value.length });
  }
  return parts;
}
const iconAddress = /[^\s"'`()=<>,]*(?:favicon\.ico|apple-touch-icon[\w-]*\.png)(?:\?[\w=&.-]*)?/gi;
const iconByScript = /\brel\\?["'`]?\s*(?:=|,|:)\s*\\?["'`]?(?:[\w-]+\s+)*(?:icon|apple-touch-icon[\w-]*|mask-icon)\b(?!-)/i;
let addresses = 0;
for (const file of all) {
  const shown = path.relative(root, file).replaceAll('\\', '/'), name = path.basename(file);
  // A build tool sits outside the site it writes, so it follows the one site there is.
  const app = appFor(file) ?? (sites.size === 1 ? [...sites.values()][0] : null);
  if (!app && name.endsWith('.webmanifest')) for (const icon of JSON.parse(await readFile(file, 'utf8')).icons ?? []) {
    if (!names.includes(path.posix.basename(icon.src.split('?')[0]))) problems.push(`${shown} points at ${icon.src}, which is not a master icon`);
  }
  if (name === 'check-brand.mjs' || !app || !/\.(html?|webmanifest|[cm]?[jt]sx?|py)$/i.test(name)) continue;
  const text = await readFile(file, 'utf8');
  const green = customerPages.includes(name);
  const address = (old, base) => {
    const hash = green ? pins[`brand/${base}`] : appIcons[app][base];
    return hash && `${/^(\/|\.\/)?/.exec(old)[0]}${green ? 'brand' : `app-icons/${app}`}/${base}?v=${hash.slice(0, 8)}`;
  };
  let now = text;
  const check = (old, base, canFix = fix) => {
    const right = address(old, base); addresses++;
    if (old === right) return old;
    if (!right) problems.push(`${shown} names ${old}, which is not an approved icon`);
    else if (!canFix) problems.push(`${shown} names ${old}, but the address must be ${right}`);
    return right ?? old;
  };
  if (name.endsWith('.webmanifest')) {
    const icons = JSON.parse(text).icons ?? [];
    for (const icon of icons) {
      const base = path.posix.basename(icon.src.split('?')[0]), size = sizesOf(base);
      now = now.replace(`"${icon.src}"`, `"${check(icon.src, base)}"`);
      // A full square icon is only for phones, which crop it. Offered as an ordinary icon it shows as a flat square on a computer.
      if (icon.purpose !== (base.includes('maskable') ? 'maskable' : 'any') || icon.sizes !== `${size}x${size}` || icon.type !== 'image/png') problems.push(`${shown} gives ${icon.src} the wrong purpose, size or type`);
    }
    if (icons.map(icon => path.posix.basename(icon.src.split('?')[0])).join() !== everyIcon.join()) problems.push(`${shown} must list ${everyIcon.join(', ')}`);
  } else {
    const isPage = /\.html?$/i.test(name), rest = [];
    let named = false, last = 0;
    now = '';
    for (const found of text.matchAll(linkTag)) {
      const tag = found[0], parts = attributes(tag);
      rest.push(text.slice(last, found.index)); now += text.slice(last, found.index); last = found.index + tag.length;
      const rel = (parts.get('rel')?.value ?? '').toLowerCase().split(/\s+/), apple = rel.some(word => word.startsWith('apple-touch-icon'));
      if (!apple && !rel.includes('icon') && !rel.includes('mask-icon')) { rest.push(tag); now += tag; continue; }
      const href = parts.get('href');
      if (!href) { problems.push(`${shown} has an icon line with no address`); now += tag; continue; }
      if (!apple) named = true;
      const base = apple ? 'apple-touch-icon.png' : rel.includes('shortcut') ? 'favicon.ico' : path.posix.basename(href.value.split('?')[0]);
      const right = check(href.value, base);
      now += right === href.value ? tag : tag.slice(0, href.from) + (href.quoted ? right : `"${right}"`) + tag.slice(href.to);
    }
    rest.push(text.slice(last)); now += text.slice(last);
    // Whatever is left outside those lines: an icon's file named some other way, or an icon put in by a script, where no check can follow it.
    for (const part of rest) {
      if (isPage) for (const [old] of part.matchAll(iconAddress)) check(old, path.posix.basename(old.split('?')[0]), false);
      if (iconByScript.test(part)) problems.push(`${shown} sets its icon from a script or in a way this check can't read; name it in a plain <link> line in the page`);
    }
    // A page that names no icon gets /favicon.ico, an address that never changes.
    if (isPage && /<head[\s>]/i.test(text) && !named) problems.push(`${shown} does not name its icon`);
  }
  if (fix && now !== text) { await writeFile(file, now); console.log(`Put the right icon address in ${shown}`); }
}
if (!checked) problems.push('no brand files were found to check');
if (problems.length) { console.error(`Brand check failed:\n- ${problems.join('\n- ')}`); process.exitCode = 1; }
else console.log(`Brand check passed: ${checked} logo and icon files match the master, and ${addresses} icon addresses are right.`);
