// Cohérence du site publié : version, fichiers gardés hors connexion, pas de style en ligne.
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const site = join(root, 'site');
const read = p => readFileSync(join(root, p), 'utf8');
const files = dir => readdirSync(dir).flatMap(f => statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]);

test('la version du service worker suit package.json et le CHANGELOG', () => {
  const v = JSON.parse(read('package.json')).version;
  assert.match(read('site/sw.js'), new RegExp(`const VERSION = '${v.replace(/\./g, '\\.')}'`));
  assert.match(read('CHANGELOG.md'), new RegExp(`## \\[${v.replace(/\./g, '\\.')}\\]`));
});

test('le service worker garde tous les fichiers du site (HL-01)', () => {
  const sw = read('site/sw.js');
  const listed = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  // index.html est gardé sous « ./ » : Cloudflare redirige /index.html vers /, et une réponse redirigée ne peut pas servir une page.
  assert.ok(!listed.includes('index.html'), 'index.html doit être gardé sous ./ seulement');
  assert.match(sw, /\[\s*'\.\/'/);
  const all = files(site).map(f => relative(site, f).replaceAll(sep, '/')).filter(f => !['sw.js', '_headers', 'index.html'].includes(f));
  for (const f of all) assert.ok(listed.includes(f), `${f} manque dans FILES de sw.js`);
  for (const f of listed) assert.ok(all.includes(f), `${f} est dans sw.js mais pas dans site/`);
});

test('aucun style en ligne (la politique de sécurité les refuse)', () => {
  for (const f of files(site).filter(f => /\.(html|js)$/.test(f))) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!/\sstyle=|\.style\b|<style/.test(s), relative(root, f));
  }
});

test('le premier chargement reste léger (NF-02 : moins de 300 Ko)', () => {
  const total = files(site).reduce((s, f) => s + statSync(f).size, 0);
  assert.ok(total < 300 * 1024, `${Math.round(total / 1024)} Ko`);
});
