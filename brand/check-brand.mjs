// The brand gate, shared by every app. Do not edit in an app: it comes from the Foundations release.
// Fails when a served logo or icon differs from the master, when an extra logo file appears,
// or when a web app manifest points at an icon that is not part of the master set.
// A site with an app-icons/<app>/ folder uses that app's own tab, phone and taskbar icons.
// Those files are checked just as strictly, against the hashes below. Everything in brand/ stays the master.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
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
    'favicon.ico': 'ba12e14992b3a3896bd321215eab90ec1793dfbcf2ef2488df0f87d9b8a75f6e',
  },
  website: {
    'icon.svg': '61c5eb9a46bc5cb1b2d1f963f715edf2256f856df2741724577503270fcaba1a',
    'icon-192.png': '4ebb12d10bfd70052f7f37dac1e162453b33165bdb630ce812b6d51602489c8e',
    'icon-512.png': '498434ebb57cef128c5b7696088d168edf9619687a0a2f4a03510a01ae7756b9',
    'icon-maskable-192.png': 'bf9c8917b83a3f3e83b189dc34538595ce9de072264e122b6e44a2179eab0def',
    'icon-maskable-512.png': 'fed43a0d12f61d1a758b3fd76975c2964d204bf76a9200814e6c2d3b534d093d',
    'apple-touch-icon.png': '5634689b6eaf1283242b1e4f8bc5f6dd922556c9e5065753508f708b425394ff',
    'favicon.ico': 'ba12e14992b3a3896bd321215eab90ec1793dfbcf2ef2488df0f87d9b8a75f6e',
  },
  hq: {
    'icon.svg': '8c1b1c8f8d4d70d9e0bb34c1ebeaa82ac2bf1f510ea39265b668f72ff188cd2a',
    'icon-192.png': '57290944f3b339797863769b14bcc57faf227e58cac5ee0afdf36416380d4cfe',
    'icon-512.png': 'd987b75d4e65ba892e913ac4d8c036613830e182237d67d52aa6aae3724135db',
    'icon-maskable-192.png': 'd2b58a53d4f6b9882df2b756a4498b6810faf11bb6a714e9362db196209931da',
    'icon-maskable-512.png': 'd4bb1588b1b15b65fe1a5694a2b687eef52b56997f409c21c93395ce2a4cd914',
    'apple-touch-icon.png': 'f4b25027eca84fd24094081ce01b55b25084b2a39df6b45d718bf971c228a695',
    'favicon.ico': 'b415c2236649073875e3a22268ba235d9e8db4bfc65be1501b2cd92562a43344',
  },
  hub: {
    'icon.svg': 'c375fbb42ffbf567b67f3d5c0b7ae6a55b5fae5b27398b2eee03fe49a8fb1690',
    'icon-192.png': '3034956ca9d61f82bd94342116ebb028282261bff2447d9f02fda8b2cc078797',
    'icon-512.png': 'ad3951dd42a63a268e7ad9d7919879b07e8e3dd200c4adea6ca73e83e7db12a4',
    'icon-maskable-192.png': '4a26b0f29070923d5df871f2278648f8be11a34e5bd6908cb0823619701210a0',
    'icon-maskable-512.png': 'b3a589107b28da01941e1f4e6ada8bc0a95776860900f4d7dcbdaeef8ab5b28e',
    'apple-touch-icon.png': '2fde3618ef9ce31bb02e42bce115bfff36557ab5f08b4483196fd411be903436',
    'favicon.ico': '310927b5437eaf7ee4378391d214b785ddb13f21ced04f492f2c69c298a906fb',
  },
  readiness: {
    'icon.svg': '4c12faafb6a32b18ec6b1ebd472a785b45414fe6bea6325305af4ee603941f28',
    'icon-192.png': '74c0249e2fb1d7cabe02626d83eb8718aba38ea7af5fc9c8adf38a6ce8febe60',
    'icon-512.png': 'dc205c38ffd5ede53dba720f57c6e2d9d40ee5eda7f19a9c5bb08dd9ad5b0646',
    'icon-maskable-192.png': '6501a5679273aacead24d733d6211829cfe6eea0721022cc2826584567460f0b',
    'icon-maskable-512.png': '22305bdd5553f388e8c7358cee5da4306e992afa46553b19b33c53d9c93a6989',
    'apple-touch-icon.png': 'e8b88b5580f3b6b48e472c6f4d7fcaae27d8c7d77588b137fd45058ad206ed6c',
    'favicon.ico': 'be63cd5db75d98e85328f54a39e04b1411baf48d175f946a04feb7831b833d7d',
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
  if (name.endsWith('.webmanifest')) {
    for (const icon of JSON.parse(await readFile(file, 'utf8')).icons ?? []) {
      const base = path.posix.basename(icon.src);
      if (app ? !(icon.src.replace(/^\//, '') === `app-icons/${app}/${base}` && Object.hasOwn(appIcons[app], base)) : !names.includes(base)) problems.push(`${shown} points at ${icon.src}, which is not ${app ? `an approved ${app}` : 'a master'} icon`);
      // A full square icon is only for phones, which crop it. Offered as an ordinary icon it shows as a flat square on a computer.
      if ((icon.purpose ?? 'any') !== (base.includes('maskable') ? 'maskable' : 'any')) problems.push(`${shown} gives ${icon.src} the wrong purpose`);
    }
  }
}
if (!checked) problems.push('no brand files were found to check');
if (problems.length) { console.error(`Brand check failed:\n- ${problems.join('\n- ')}`); process.exitCode = 1; }
else console.log(`Brand check passed: ${checked} logo and icon files match the master.`);
