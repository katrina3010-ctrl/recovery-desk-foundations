import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { resolveIconPath, resolveMarkPath, verifyContract } from '../tools/verify.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contract = JSON.parse(await readFile(path.join(root, 'brand', 'contract.json'), 'utf8'));
const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const css = await readFile(path.join(root, 'brand', 'core.css'), 'utf8');
const mark = await readFile(path.join(root, contract.brand.mark));
const icons = Object.fromEntries(await Promise.all(Object.entries(contract.brand.icons).map(async ([name, asset]) => [name, await readFile(path.join(root, asset))])));
const base = { contract, packageJson, css, mark, icons };

test('shared Recovery Desk contract validates without network access', () => {
  assert.deepEqual(verifyContract(base), []);
});

test('a changed font fallback stack fails the contract check', () => {
  const changed = structuredClone(contract);
  changed.brand.type.body = 'Instrument Sans, Comic Sans MS, sans-serif';
  assert.ok(verifyContract({ ...base, contract: changed }).some(error => error.includes('exact generated output')));
});

test('CSS syntax in a font stack is rejected before rendering', () => {
  const changed = structuredClone(contract);
  changed.brand.type.body = 'Instrument Sans, sans-serif; --rd-danger: #fff';
  const errors = verifyContract({ ...base, contract: changed });
  assert.ok(errors.some(error => error.includes('approved font stack')));
});

test('unapproved brand tokens are rejected', () => {
  const changed = structuredClone(contract);
  changed.brand.colours.debug = '#000000';
  assert.ok(verifyContract({ ...base, contract: changed }).some(error => error.includes('unapproved keys')));
});

test('unapproved internal company fields cannot enter the public contract', () => {
  const changed = structuredClone(contract);
  changed.company.internalNote = 'private operational note';
  assert.ok(verifyContract({ ...base, contract: changed }).some(error => error.includes('Company entry contains missing or unapproved fields')));
});

test('an extra CSS override fails the generated-output check', () => {
  const changedCss = `${css}:root { --rd-teal: #c0482c; }\n`;
  assert.ok(verifyContract({ ...base, css: changedCss }).some(error => error.includes('exact generated output')));
});

test('changed mark bytes fail the contract check', () => {
  assert.ok(verifyContract({ ...base, mark: Buffer.from(`${mark.toString()}\n`) }).some(error => error.includes('reviewed SVG')));
});

test('changed app icon bytes fail the contract check', () => {
  const changed = { ...icons, standard192: Buffer.from(`${icons.standard192.toString('base64')}tampered`) };
  assert.ok(verifyContract({ ...base, icons: changed }).some(error => error.includes('standard192')));
});

test('mark paths cannot leave the canonical brand directory', () => {
  assert.equal(resolveMarkPath('brand/recovery-desk-mark.svg') !== null, true);
  assert.equal(resolveMarkPath('../../../../dev/zero'), null);
  assert.equal(resolveMarkPath('brand/alternate.svg'), null);
});

test('icon paths must match the canonical path before filesystem access', () => {
  assert.equal(resolveIconPath('standard192', 'brand/icon-192.png') !== null, true);
  assert.equal(resolveIconPath('standard192', 'brand/link/icon-192.png'), null);
  assert.equal(resolveIconPath('standard192', 'brand/../outside.png'), null);
  assert.equal(resolveIconPath('unapproved', 'brand/icon-192.png'), null);
});

test('changed company identity fails the contract check', () => {
  const changed = structuredClone(contract);
  changed.company.legalName = 'Different Company Pty Ltd';
  assert.ok(verifyContract({ ...base, contract: changed }).some(error => error.includes('approved public identity')));
});

test('candidate contract cannot pass the release gate', () => {
  const candidate = structuredClone(contract);
  candidate.status = 'candidate';
  const errors = verifyContract({ ...base, contract: candidate, releaseRequested: true, releaseTag: 'v1.1.0' });
  assert.ok(errors.some(error => error.includes('requires contract status released')));
});

test('a released contract rejects a mismatched version tag', () => {
  const errors = verifyContract({ ...base, releaseRequested: true, releaseTag: 'v1.0.1' });
  assert.ok(errors.some(error => error.includes('requires the exact Git tag v1.1.0')));
});
