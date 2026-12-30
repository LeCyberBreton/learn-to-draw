// Accueil et réglages : le passage d'un écran à l'autre, les boutons principaux (UX-01, ENF-02, SEN-06).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { afterLevel, afterSettings, beforeAnalysis, beforeCrop, firstScreen, showsSettingsButton } from '../../site/js/screens.js';
import { canOffer } from '../../site/js/update.js';
import { read } from './site_files.mjs';

const page = read('site/index.html');
const screens = Object.fromEntries([...page.matchAll(/<section id="([^"]+)"[\s\S]*?<\/section>/g)].map(m => [m[1], m[0]]));
/** Les boutons principaux : tous ceux de la classe « btn », bouton de fichier compris. */
const buttons = html => [...html.matchAll(/<(button|label) class="btn[^>]*>[\s\S]*?<\/\1>/g)].map(m => m[0]);

test('le premier lancement ouvre le niveau, puis l’accueil ; les suivants, l’accueil (UX-01)', () => {
  assert.equal(firstScreen(false), 's-profil');
  assert.equal(afterLevel(false), 's-accueil');
  assert.equal(firstScreen(true), 's-accueil');
});

test('l’accueil propose « Nouveau projet » et « Réglages », sans bouton inactif (UX-01)', () => {
  const keys = buttons(screens['s-accueil']).map(b => b.match(/data-t="([^"]+)"/)[1]);
  assert.deepEqual(keys, ['reopen', 'newProject', 'settings']);
  assert.match(screens['s-accueil'], /id="b-reopen"[^>]* hidden/, '« Reprendre » attend un projet gardé (UX-02)');
  assert.doesNotMatch(page, /<button[^>]*\sdisabled/);
});

test('les réglages ramènent à l’écran d’où ils ont été ouverts (NIV-03)', () => {
  assert.equal(afterLevel(true), 's-reglages');
  for (const from of ['s-accueil', 's-photo', 's-resultat', 's-feuille', 's-modele', 's-zones', 's-lecon', 's-fin']) assert.equal(afterSettings(from, true), from);
  // Un nouvel âge a changé la grille avant la leçon : elle est à revoir. Une leçon commencée garde la sienne (NIV-12).
  for (const from of ['s-modele', 's-zones']) assert.equal(afterSettings(from, false), 's-feuille');
  for (const from of ['s-accueil', 's-photo', 's-cadre', 's-resultat', 's-feuille']) assert.equal(afterSettings(from, false), from);
});

test('« Annuler » ramène à la feuille si elle est choisie, sinon au recadrage, ou au choix de photo pour l’image d’exemple (ANA-03)', () => {
  assert.equal(beforeAnalysis(true, false), 's-cadre');
  assert.equal(beforeAnalysis(false, false), 's-photo');
  for (const cropping of [true, false]) assert.equal(beforeAnalysis(cropping, true), 's-feuille');
  assert.equal(beforeAnalysis(false, true, true), 's-accueil', 'un projet repris');
});

test('« Retour », depuis le recadrage, ramène au résultat si l’on en vient, sinon au choix de photo (CAD-06)', () => {
  assert.equal(beforeCrop(true), 's-resultat');
  assert.equal(beforeCrop(false), 's-photo');
});

test('« Réglages » est accessible depuis chaque écran, sans doublon, sauf pendant l’analyse', () => {
  const shown = Object.keys(screens).filter(id => showsSettingsButton(id));
  assert.deepEqual(shown, ['s-photo', 's-cadre', 's-resultat', 's-feuille', 's-modele', 's-zones', 's-lecon', 's-fin']);
  assert.equal(showsSettingsButton('s-accueil', true), true, 'à l’accueil, l’en-tête le montre si « Reprendre » prend sa place');
  assert.match(read('site/js/app.js'), /\$\('b-settings'\)\.hidden = !showsSettingsButton\(st\.screen, resume\);\s*\$\('b-home-settings'\)\.hidden = resume;/);
});

test('chaque écran cité par le code existe', () => {
  const code = ['app', 'screens', 'update'].map(f => read(`site/js/${f}.js`)).join('');
  for (const [, id] of code.matchAll(/'(s-[a-z]+)'/g)) assert.ok(screens[id], id);
});

test('chaque bouton principal a une icône et un mot (ENF-02)', () => {
  const all = buttons(page);
  assert.equal(all.length, (page.match(/class="btn/g) ?? []).length);
  for (const b of all) {
    const icon = b.match(/<svg class="ico" aria-hidden="true"><use href="#(i-[a-z]+)"\/><\/svg>/)?.[1];
    assert.ok(icon && page.includes(`<symbol id="${icon}"`), b);
    assert.match(b, /<span (?:data-t|id)="[^"]+"><\/span>/, b);
  }
});

test('un écran a au plus quatre boutons principaux, messages compris (SEN-06)', () => {
  const banner = buttons(page.match(/<div class="card update"[\s\S]*?<\/section>/)[0].split('<section')[0]).length;
  assert.equal(banner, 2);
  // Le message hors connexion s'affiche sur tous les écrans, mais jamais en même temps que le bandeau.
  const notice = buttons(page.split('<div class="toast"')[1]).filter(b => b.includes('id="b-offline"')).length;
  assert.equal(notice, 1);
  assert.match(read('site/js/app.js'), /canOffer\(st\.screen\) && \$\('offline'\)\.hidden/);
  for (const [id, html] of Object.entries(screens)) {
    const swapped = id === 's-accueil' ? 1 : 0; // « Reprendre » ou « Réglages », jamais les deux
    const n = buttons(html).length - swapped + Math.max(notice, canOffer(id) ? banner : 0);
    assert.ok(n >= 1 && n <= 4, `${id} : ${n}`);
  }
});
