import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contract = JSON.parse(await readFile(path.join(root, 'brand', 'contract.json'), 'utf8'));
const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const css = await readFile(path.join(root, 'brand', 'core.css'), 'utf8');
const mark = await readFile(path.join(root, contract.brand.mark), 'utf8');
const errors = [];
const fail = message => errors.push(message);
const requiredColourKeys = ['teal', 'tealLight', 'tealInk', 'tealDeep', 'ink', 'nearBlack', 'white', 'paper', 'surface', 'surfaceAlt', 'line', 'muted', 'gold', 'coral', 'danger'];
const requiredTypeKeys = ['body', 'display', 'data'];
const expectedServices = [
  ['hub', 'Company Hub', 'katrina3010-ctrl/recovery-desk-website', 'company-hub/', 'https://recovery-desk-company.vercel.app/'],
  ['website', 'Website', 'katrina3010-ctrl/recovery-desk-website', '/', 'https://recovery-desk-website.vercel.app/'],
  ['product', 'Product', 'katrina3010-ctrl/RTW-Desk', '/', 'https://rtw-desk.vercel.app/'],
  ['hq', 'HQ', 'katrina3010-ctrl/recovery-desk-hq', '/', 'https://recovery-desk-hq.vercel.app/'],
];

if (contract.schemaVersion !== 1 || !/^\d+\.\d+\.\d+$/.test(contract.contractVersion)) fail('Contract schema or semantic version is invalid.');
if (contract.contractVersion !== packageJson.version) fail('package.json and contract.json versions must match.');
if (!['candidate', 'released'].includes(contract.status)) fail('Contract status must be candidate or released.');
if (process.argv.includes('--release')) {
  if (contract.status !== 'released') fail('A release check requires contract status released.');
  const expectedTag = `v${contract.contractVersion}`;
  if (process.env.GITHUB_REF_NAME !== expectedTag) fail(`A release check requires the exact Git tag ${expectedTag}.`);
}
if (contract.company?.displayName !== 'Recovery Desk' || !contract.company?.legalName || contract.company?.tradingAs !== 'Recovery Desk') fail('Company identity fields are missing or inconsistent.');
if (contract.company?.locale !== 'en-AU') fail('Company language must be Australian English.');
for (const key of requiredColourKeys) if (!Object.hasOwn(contract.brand?.colours ?? {}, key)) fail(`Required colour token is missing: ${key}.`);
for (const key of requiredTypeKeys) if (typeof contract.brand?.type?.[key] !== 'string' || !contract.brand.type[key]) fail(`Required type token is missing: ${key}.`);
if (!Array.isArray(contract.services) || contract.services.length !== expectedServices.length) fail('Exactly four service entries are required.');
for (const [index, expected] of expectedServices.entries()) {
  const service = contract.services?.[index];
  if (!service) continue;
  const [key, name, repository, sourcePath, url] = expected;
  if (service.key !== key || service.name !== name || service.repository !== repository || service.sourcePath !== sourcePath || service.url !== url) fail(`${key}: service identity, repository, source path or production URL differs from the approved map.`);
  if (typeof service.role !== 'string' || !service.role.trim()) fail(`${key}: service role is missing.`);
}
if (!mark.includes('viewBox="13 14 80 62"') || !mark.includes('cx="82" cy="26" r="9"')) fail('Canonical mark artwork is incomplete or has changed unexpectedly.');
for (const [name, value] of Object.entries(contract.brand.colours)) {
  if (!/^#[0-9a-f]{6}$/i.test(value)) fail(`Invalid colour token: ${name}.`);
  if (!css.includes(`--rd-${name.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`)}: ${value};`)) fail(`core.css is out of sync with contract colour ${name}.`);
}
for (const [name, value] of Object.entries(contract.brand.type)) {
  const token = name === 'body' ? 'body' : name === 'display' ? 'display' : 'data';
  if (!css.includes(`--rd-font-${token}: "${value.split(',')[0]}",`)) fail(`core.css is out of sync with contract type ${name}.`);
}

if (errors.length) {
  console.error(`Foundations check failed (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Foundations v${contract.contractVersion} passed: canonical mark, ${contract.services.length} service entries and shared core tokens.`);
}
