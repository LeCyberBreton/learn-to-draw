// Cohérence du site publié : version, fichiers gardés hors connexion, pas de style en ligne.
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { files, nameFrom, read, root, site } from './site_files.mjs';

test('la version du service worker suit package.json et le CHANGELOG', () => {
  const v = JSON.parse(read('package.json')).version;
  assert.ok(read('site/sw.js').includes(`const VERSION = '${v}'`));
  assert.ok(read('CHANGELOG.md').includes(`## [${v}]`));
});

test('le service worker garde tous les fichiers du site (HL-01)', () => {
  const sw = read('site/sw.js');
  const listed = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  // index.html est gardé sous « ./ » : Cloudflare redirige /index.html vers /, et une réponse redirigée ne peut pas servir une page.
  assert.ok(!listed.includes('index.html'), 'index.html doit être gardé sous ./ seulement');
  assert.match(sw, /\[\s*'\.\/'/);
  const all = files(site).map(f => nameFrom(site, f)).filter(f => !['sw.js', '_headers', 'index.html'].includes(f));
  for (const f of all) assert.ok(listed.includes(f), `${f} manque dans FILES de sw.js`);
  for (const f of listed) assert.ok(all.includes(f), `${f} est dans sw.js mais pas dans site/`);
});

test('aucun style en ligne (la politique de sécurité les refuse)', () => {
  for (const f of files(site).filter(f => /\.(html|js)$/.test(f))) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!/\sstyle=|\.style\b|<style/.test(s), nameFrom(root, f));
  }
});

/** Ce que l'hébergeur envoie : les textes compressés, les images PNG telles quelles, car elles le sont déjà. */
const sent = f => f.endsWith('.png') ? statSync(f).size : gzipSync(readFileSync(f)).length;

test('le premier chargement reste léger (NF-02, PERF-01 : moins de 300 Ko, compressés)', () => {
  const total = files(site).reduce((s, f) => s + sent(f), 0);
  assert.ok(total < 300 * 1024, `${Math.round(total / 1024)} Ko`);
});

test('les fichiers gardés dans le cache restent légers (OFF-06 : moins de 1 Mo, sans compression)', () => {
  const list = read('site/sw.js').match(/const FILES = \[([\s\S]*?)\];/)[1];
  const kept = [...list.matchAll(/'\.\/([^']*)'/g)].map(([, name]) => name || 'index.html');
  assert.equal(new Set(kept).size, kept.length, 'aucun fichier en double');
  assert.ok(kept.length > 30, 'la liste est lue en entier');
  const total = kept.reduce((s, name) => s + statSync(join(site, name)).size, 0);
  assert.ok(total < 1024 * 1024, `${Math.round(total / 1024)} Ko`);
});
