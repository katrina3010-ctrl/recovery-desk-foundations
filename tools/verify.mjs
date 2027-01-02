import { lstat, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const canonicalMarkPath = 'brand/lockup.svg';
const requiredIconPaths = {
  standard192: 'brand/icon-192.png',
  standard512: 'brand/icon-512.png',
  maskable512: 'brand/icon-maskable-512.png',
};
const expectedIconHashes = {
  standard192: 'ee9f04ef76a2a3c9c11680c6ef7d3b72725d634b8badde3937a7c41a19ac0b51',
  standard512: 'c7a60b3139366bb65fa8e86a967a3e0e6e12f0a89de90f64caad6fc32700a94b',
  maskable512: '0ce8fdc745f395e1a44ba51c94653ec5db413cb02e29136d8bcdad31721f5c4c',
};
// The one logo and every icon drawn from it (tools/build-app-icons.mjs). A changed byte fails the check.
export const logoFiles = {
  'og-image.png': 'f3f130e0e34887d081249dab020b1413121f578dc97e6b636161e361ff1776aa',
  'lockup.svg': 'd77064681fbcec2346bd117223ad9640292f62c39dcccdcf0f12f359514e12a3',
  'icon.svg': 'd77064681fbcec2346bd117223ad9640292f62c39dcccdcf0f12f359514e12a3',
  'apple-touch-icon.png': 'a1db488722c6d69d48bd0aa111db2f0831a0e9f4e98203c2f5e254162115f264',
  'favicon.ico': 'e874219a744007837f36540acec807c9ac4c879a35b40ad559b3810dffb3d581',
};
// The one set of menu icons (brand.menuIcons in contract.json). A changed drawing, size or line weight fails the check.
export const menuIconsPrint = '77932837f7348cb28fd65039c964787e41e263dabc5c53fc73c657b75ec65bf5';
const requiredColourKeys = ['teal', 'tealLight', 'tealInk', 'tealDeep', 'ink', 'nearBlack', 'white', 'paper', 'surface', 'surfaceAlt', 'line', 'lineStrong', 'ruleRest', 'muted', 'muted2', 'slate', 'rail', 'railSage', 'railAmber', 'railCoral', 'railDanger', 'paperBloom', 'panelEdge', 'paleTeal', 'okBg', 'okInk', 'gold', 'goldDeep', 'coral', 'coralDeep', 'coralBg', 'coralLine', 'danger', 'dangerDeep', 'dangerBg', 'dangerLine'];
const requiredTypeKeys = ['body', 'display', 'data'];
const expectedTypeStacks = {
  body: 'Instrument Sans, Arial, sans-serif',
  display: 'Fraunces, Georgia, serif',
  data: 'IBM Plex Mono, Consolas, monospace',
};
const expectedServices = [
  ['hub', 'Company Hub', 'katrina3010-ctrl/recovery-desk-website', 'company-hub/', 'https://recovery-desk-company.vercel.app/', 'Company navigation'],
  ['website', 'Website', 'katrina3010-ctrl/recovery-desk-website', '/', 'https://recovery-desk-website.vercel.app/', 'Public company information and product overview'],
  ['product', 'Product', 'katrina3010-ctrl/RTW-Desk', '/', 'https://rtw-desk.vercel.app/', 'Return-to-work worker and case tool'],
  ['hq', 'HQ', 'katrina3010-ctrl/recovery-desk-hq', '/', 'https://recovery-desk-hq.vercel.app/', 'Internal operations and support'],
];

const cssStack = value => value.split(',').map((family, index) => {
  const clean = family.trim();
  return index === 0 ? `"${clean}"` : clean;
}).join(', ');
const cssName = name => name.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);
const exactKeys = (value, expected) => value && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).sort().join('|') === [...expected].sort().join('|');
export function resolveMarkPath(markPath) {
  if (markPath !== canonicalMarkPath) return null;
  const resolved = path.resolve(root, markPath);
  const brandRoot = `${path.resolve(root, 'brand')}${path.sep}`;
  return resolved.startsWith(brandRoot) ? resolved : null;
}
export function resolveIconPath(name, iconPath) {
  if (!Object.hasOwn(requiredIconPaths, name) || iconPath !== requiredIconPaths[name]) return null;
  const resolved = path.resolve(root, requiredIconPaths[name]);
  const brandRoot = `${path.resolve(root, 'brand')}${path.sep}`;
  return resolved.startsWith(brandRoot) ? resolved : null;
}
const renderCoreCss = contract => [
  ':root {',
  ...requiredColourKeys.map(name => `  --rd-${cssName(name)}: ${contract.brand.colours[name]};`),
  ...requiredTypeKeys.map(name => `  --rd-font-${name}: ${cssStack(contract.brand.type[name])};`),
  '}',
  '',
].join('\n');

export function verifyContract({ contract, packageJson, css, mark, icons = {}, releaseRequested = false, releaseTag }) {
  const errors = [];
  const fail = message => errors.push(message);
  if (!exactKeys(contract, ['schemaVersion', 'contractVersion', 'status', 'company', 'brand', 'services'])) fail('Contract contains missing or unapproved top-level fields.');
  if (!exactKeys(contract.company, ['displayName', 'legalName', 'tradingAs', 'locale'])) fail('Company entry contains missing or unapproved fields.');
  if (!exactKeys(contract.brand, ['mark', 'icons', 'type', 'colours', 'menuIcons'])) fail('Brand entry contains missing or unapproved fields.');
  if (contract.schemaVersion !== 1 || !/^\d+\.\d+\.\d+$/.test(contract.contractVersion)) fail('Contract schema or semantic version is invalid.');
  if (contract.contractVersion !== packageJson.version) fail('package.json and contract.json versions must match.');
  if (!['candidate', 'released'].includes(contract.status)) fail('Contract status must be candidate or released.');
  if (releaseRequested) {
    if (contract.status !== 'released') fail('A release check requires contract status released.');
    const expectedTag = `v${contract.contractVersion}`;
    if (releaseTag !== expectedTag) fail(`A release check requires the exact Git tag ${expectedTag}.`);
  }
  if (contract.company?.displayName !== 'Recovery Desk' || contract.company?.legalName !== 'REKLAW GROUP PTY LTD' || contract.company?.tradingAs !== 'Recovery Desk') fail('Company identity fields differ from the approved public identity.');
  if (contract.company?.locale !== 'en-AU') fail('Company language must be Australian English.');
  if (contract.brand?.mark !== canonicalMarkPath) fail('Contract mark path must name the canonical in-repository SVG.');
  if (!exactKeys(contract.brand?.icons, Object.keys(requiredIconPaths))) fail('Icon set contains missing or unapproved fields.');
  for (const [name, expectedPath] of Object.entries(requiredIconPaths)) {
    if (contract.brand?.icons?.[name] !== expectedPath) fail(`Icon path differs from the approved in-repository asset: ${name}.`);
  }
  if (createHash('sha256').update(JSON.stringify(contract.brand?.menuIcons ?? null)).digest('hex') !== menuIconsPrint) fail('Menu icons differ from the reviewed set.');
  if (!exactKeys(contract.brand?.colours, requiredColourKeys)) fail('Colour token set contains missing or unapproved keys.');
  if (!exactKeys(contract.brand?.type, requiredTypeKeys)) fail('Type token set contains missing or unapproved keys.');
  for (const key of requiredColourKeys) if (!Object.hasOwn(contract.brand?.colours ?? {}, key)) fail(`Required colour token is missing: ${key}.`);
  for (const key of requiredTypeKeys) {
    if (contract.brand?.type?.[key] !== expectedTypeStacks[key]) fail(`Type token ${key} differs from the approved font stack.`);
  }
  if (!Array.isArray(contract.services) || contract.services.length !== expectedServices.length) fail('Exactly four service entries are required.');
  for (const [index, expected] of expectedServices.entries()) {
    const service = contract.services?.[index];
    if (!service) continue;
    if (!exactKeys(service, ['key', 'name', 'role', 'url', 'repository', 'sourcePath'])) fail(`Service ${index + 1} contains missing or unapproved fields.`);
    const [key, name, repository, sourcePath, url, role] = expected;
    if (service.key !== key || service.name !== name || service.repository !== repository || service.sourcePath !== sourcePath || service.url !== url || service.role !== role) fail(`${key}: service identity, role, repository, source path or production URL differs from the approved map.`);
  }
  const normalisedMark = Buffer.isBuffer(mark) ? mark.toString('utf8').replace(/\r\n/g, '\n') : mark.replace(/\r\n/g, '\n');
  const markHash = createHash('sha256').update(normalisedMark).digest('hex');
  if (markHash !== logoFiles['lockup.svg']) fail('Canonical mark artwork differs from the reviewed SVG.');
  for (const [name, expectedHash] of Object.entries(expectedIconHashes)) {
    if (!Buffer.isBuffer(icons[name]) || createHash('sha256').update(icons[name]).digest('hex') !== expectedHash) fail(`Canonical app icon differs from the reviewed asset: ${name}.`);
  }
  for (const [name, value] of Object.entries(contract.brand?.colours ?? {})) {
    if (!/^#[0-9a-f]{6}$/i.test(value)) fail(`Invalid colour token: ${name}.`);
  }
  if (css.replace(/\r\n/g, '\n') !== renderCoreCss(contract)) fail('core.css is not the exact generated output of contract.json; extra or overridden token values are not allowed.');
  return errors;
}

async function main() {
  const contract = JSON.parse(await readFile(path.join(root, 'brand', 'contract.json'), 'utf8'));
  const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const css = (await readFile(path.join(root, 'brand', 'core.css'), 'utf8')).replace(/\r\n/g, '\n');
  const safeMarkPath = resolveMarkPath(contract.brand?.mark);
  if (!safeMarkPath) {
    console.error('Foundations check failed (1):');
    console.error('- Contract mark path must name the canonical in-repository SVG.');
    process.exitCode = 1;
    return;
  }
  const brandInfo = await lstat(path.join(root, 'brand'));
  const markInfo = await lstat(safeMarkPath);
  if (!brandInfo.isDirectory() || brandInfo.isSymbolicLink() || !markInfo.isFile() || markInfo.isSymbolicLink() || markInfo.size > 8192) {
    console.error('Foundations check failed (1):');
    console.error('- Canonical mark must be a regular SVG file no larger than 8 KB.');
    process.exitCode = 1;
    return;
  }
  const mark = await readFile(safeMarkPath);
  const releaseRequested = process.argv.includes('--release');
  const releaseTag = releaseRequested ? process.env.GITHUB_REF_NAME : undefined;
  const icons = {};
  for (const [name, expectedPath] of Object.entries(requiredIconPaths)) {
    const resolved = resolveIconPath(name, contract.brand?.icons?.[name]);
    if (!resolved || contract.brand?.icons?.[name] !== expectedPath) continue;
    const info = await lstat(resolved).catch(() => null);
    if (info?.isFile() && !info.isSymbolicLink() && info.size <= 2 * 1024 * 1024) icons[name] = await readFile(resolved);
  }
  const errors = verifyContract({ contract, packageJson, css, mark, icons, releaseRequested, releaseTag });
  for (const [name, expectedHash] of Object.entries(logoFiles)) {
    const bytes = await readFile(path.join(root, 'brand', name)).catch(() => null);
    const clean = bytes && /\.svg$/.test(name) ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes;
    if (!clean || createHash('sha256').update(clean).digest('hex') !== expectedHash) errors.push(`Logo file differs from the reviewed asset: ${name}.`);
  }
  if (errors.length) {
    console.error(`Foundations check failed (${errors.length}):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`Foundations v${contract.contractVersion} passed: canonical mark, ${contract.services.length} service entries and shared core tokens.`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
