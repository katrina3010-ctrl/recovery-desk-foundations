// The brand gate, shared by every app. Do not edit in an app: it comes from the Foundations release.
// Fails when a served logo or icon differs from the master, when an extra logo file appears,
// or when a web app manifest points at an icon that is not part of the master set.
// A site with an app-icons/<app>/ folder uses that app's own tab, phone and taskbar icons.
// Those files are checked just as strictly, against the hashes below. Everything in brand/ stays the master.
//
// Browsers keep a page's icon for days and never ask for it again at the same address. So every icon a page or manifest
// names must carry the first 8 letters of that picture's own fingerprint, like /app-icons/hq/favicon.ico?v=8a85a555.
// A changed picture then always has a new address. The picture shown when a link is shared (og-image.png) follows the same rule,
// because other websites keep a copy of it for weeks. To put the right addresses in: node brand/check-brand.mjs --fix
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contract = JSON.parse(await readFile(path.join(root, 'brand/contract.json'), 'utf8'));
const pins = JSON.parse(await readFile(path.join(root, 'brand/foundations.lock.json'), 'utf8')).files;
const names = ['lockup.svg', 'icon.svg', 'apple-touch-icon.png', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og-image.png'];
// Drawn from the master by tools/build-app-icons.mjs in Foundations.
const appIcons = {
  product: {
    'icon.svg': 'd77064681fbcec2346bd117223ad9640292f62c39dcccdcf0f12f359514e12a3',
    'icon-192.png': 'ee9f04ef76a2a3c9c11680c6ef7d3b72725d634b8badde3937a7c41a19ac0b51',
    'icon-512.png': 'c7a60b3139366bb65fa8e86a967a3e0e6e12f0a89de90f64caad6fc32700a94b',
    'icon-maskable-192.png': '2b53d3cb60ffbe0bb9a3267f8960b9d1ca6fbbe1a97d8608a7e8ebd4cdd40a18',
    'icon-maskable-512.png': '0ce8fdc745f395e1a44ba51c94653ec5db413cb02e29136d8bcdad31721f5c4c',
    'apple-touch-icon.png': 'a1db488722c6d69d48bd0aa111db2f0831a0e9f4e98203c2f5e254162115f264',
    'favicon.ico': 'e874219a744007837f36540acec807c9ac4c879a35b40ad559b3810dffb3d581',
  },
  website: {
    'icon.svg': 'd77064681fbcec2346bd117223ad9640292f62c39dcccdcf0f12f359514e12a3',
    'icon-192.png': 'ee9f04ef76a2a3c9c11680c6ef7d3b72725d634b8badde3937a7c41a19ac0b51',
    'icon-512.png': 'c7a60b3139366bb65fa8e86a967a3e0e6e12f0a89de90f64caad6fc32700a94b',
    'icon-maskable-192.png': '2b53d3cb60ffbe0bb9a3267f8960b9d1ca6fbbe1a97d8608a7e8ebd4cdd40a18',
    'icon-maskable-512.png': '0ce8fdc745f395e1a44ba51c94653ec5db413cb02e29136d8bcdad31721f5c4c',
    'apple-touch-icon.png': 'a1db488722c6d69d48bd0aa111db2f0831a0e9f4e98203c2f5e254162115f264',
    'favicon.ico': 'e874219a744007837f36540acec807c9ac4c879a35b40ad559b3810dffb3d581',
  },
  hub: {
    'icon.svg': 'd77064681fbcec2346bd117223ad9640292f62c39dcccdcf0f12f359514e12a3',
    'icon-192.png': 'ee9f04ef76a2a3c9c11680c6ef7d3b72725d634b8badde3937a7c41a19ac0b51',
    'icon-512.png': 'c7a60b3139366bb65fa8e86a967a3e0e6e12f0a89de90f64caad6fc32700a94b',
    'icon-maskable-192.png': '2b53d3cb60ffbe0bb9a3267f8960b9d1ca6fbbe1a97d8608a7e8ebd4cdd40a18',
    'icon-maskable-512.png': '0ce8fdc745f395e1a44ba51c94653ec5db413cb02e29136d8bcdad31721f5c4c',
    'apple-touch-icon.png': 'a1db488722c6d69d48bd0aa111db2f0831a0e9f4e98203c2f5e254162115f264',
    'favicon.ico': 'e874219a744007837f36540acec807c9ac4c879a35b40ad559b3810dffb3d581',
  },
  hq: {
    'icon.svg': 'ec686af8ca959d81d08676806e5822fb981ba368db6713fc167a481f30120d0d',
    'icon-192.png': '307906d06f2bac4fbcb7b0a6c025e35a8674a4f82962124232c2fbae1aca8af2',
    'icon-512.png': '25330e72fd7a0a6a6ff7091632b66f511956dbfe8c9552832a3b85a567fa335b',
    'icon-maskable-192.png': '10821237af3dabde7819eda2b5faa85057640c59836edb9b0315a696299bb517',
    'icon-maskable-512.png': '5a475bfbd92915cea602fffe61c254d99a153dd205ba99e699f4e28baedcb4ab',
    'apple-touch-icon.png': '04e791459aead1d11432e562a23db2e1497fb5433fe0e630b3b41bbdb338fd40',
    'favicon.ico': 'e344d57998b4250a646d835ce1696ff8b2dfc4ed6969d1223b2db4fca712cf18',
  },
  readiness: {
    'icon.svg': '55da5d2bd2f38ae666f7c6c779ee70b9fce9c65115befaea017ccdd2426df18b',
    'icon-192.png': '05a67fd2eb42a42bf5f06a2c847b4c6f356ee26d05b136511c6f85d673b3a791',
    'icon-512.png': 'f48da6f4056eb78ccec245e47bdc469861e2b3d8de5d91a00632aec5ba25affd',
    'icon-maskable-192.png': '37a4b34302f33509afb1bd14d72266446bcae63e3f4bdf7801d2f51d8a16afd9',
    'icon-maskable-512.png': '6f15943593376a4365f9d720108f0fa2ca42e736c5fcd6612bf0253fe64b9ba9',
    'apple-touch-icon.png': 'a68a2d780a9c005aa77d04f9529c540bb83fcf611f3432d60649cb26ac11d85d',
    'favicon.ico': '747a482b6b9f45b37ca97eb71e373a6104cb4f43ba3fa537f70f50c6bd6c9035',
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
// The logo's curve, wherever a page draws it itself. It must be the master's, so an older drawing can't stay behind in one app.
const curve = (await readFile(path.join(root, 'brand/lockup.svg'), 'utf8')).match(/\bd="(M [^"]*Z)"/)[1];
const drawnCurve = /M\s*16\.11[\s,]+7[\d.]+[-\d.\s,a-z]{40,}?Z/gi;
// The share picture's full web address, in a page or in the script that writes pages. ${...} stands for the site's address there.
const shareAddress = /(?:https?:\/\/|\$\{)[^\s"'`<>]*?\/og-image\.png(?:[?#][^\s"'`<>]*)?/gi;
const shareName = `og-image.png?v=${pins['brand/og-image.png'].slice(0, 8)}`;
// The one set of menu icons, from contract.json. A page uses it in either of two ways, and --fix writes both:
//   a script keeps the whole set on one line, const MENU_ICONS = {...}; and draws MENU_ICONS.open + MENU_ICONS[name] + '</svg>'
//   a page's own markup names each one: <svg data-menu-icon="settings"></svg>
const { size, line, drawings } = contract.brand.menuIcons;
const openIcon = `viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`;
const iconLine = `const MENU_ICONS = ${JSON.stringify({ open: `<svg ${openIcon}`, ...drawings })};`;
const iconSet = /\bconst MENU_ICONS\s*=.*/g;
const iconInPage = /<svg\b[^>]*\bdata-menu-icon="([\w-]+)"[^>]*>.*?<\/svg>/gs;
let addresses = 0, curves = 0, menuIcons = 0;
for (const file of all) {
  const shown = path.relative(root, file).replaceAll('\\', '/'), name = path.basename(file);
  // A build tool sits outside the site it writes, so it follows the one site there is.
  const app = appFor(file) ?? (sites.size === 1 ? [...sites.values()][0] : null);
  if (!app && name.endsWith('.webmanifest')) for (const icon of JSON.parse(await readFile(file, 'utf8')).icons ?? []) {
    if (!names.includes(path.posix.basename(icon.src.split('?')[0]))) problems.push(`${shown} points at ${icon.src}, which is not a master icon`);
  }
  if (name === 'check-brand.mjs' || !app || !/\.(html?|webmanifest|[cm]?[jt]sx?|py)$/i.test(name)) continue;
  const written = await readFile(file, 'utf8');
  const text = written.replace(drawnCurve, old => {
    curves++;
    if (old !== curve && !fix) problems.push(`${shown} draws an old logo curve; run node brand/check-brand.mjs --fix`);
    return fix ? curve : old;
  }).replace(shareAddress, old => {
    const right = old.replace(/og-image\.png.*$/i, shareName); addresses++;
    if (old !== right && !fix) problems.push(`${shown} names ${old}, but the address must be ${right}`);
    return fix ? right : old;
  }).replace(iconSet, old => {
    menuIcons++;
    if (old !== iconLine && !fix) problems.push(`${shown} has its own copy of the menu icons; run node brand/check-brand.mjs --fix`);
    return fix ? iconLine : old;
  }).replace(iconInPage, (old, icon) => {
    menuIcons++;
    if (!Object.hasOwn(drawings, icon)) { problems.push(`${shown} names the menu icon ${icon}, which is not in the shared set`); return old; }
    const right = `<svg data-menu-icon="${icon}" ${openIcon}${drawings[icon]}</svg>`;
    if (old !== right && !fix) problems.push(`${shown} draws the ${icon} menu icon its own way; run node brand/check-brand.mjs --fix`);
    return fix ? right : old;
  });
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
  if (fix && now !== written) { await writeFile(file, now); console.log(`Put the right picture address, logo curve or menu icons in ${shown}`); }
}
if (!checked) problems.push('no brand files were found to check');
if (problems.length) { console.error(`Brand check failed:\n- ${problems.join('\n- ')}`); process.exitCode = 1; }
else console.log(`Brand check passed: ${checked} logo and icon files match the master, ${addresses} picture addresses are right, and ${curves} logos drawn inside pages use the master curve.${menuIcons ? ' The menu icons are the shared set.' : ''}`);
