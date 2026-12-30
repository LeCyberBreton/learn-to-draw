// Téléphone et tablette : l'image à gauche, la consigne et les outils à droite (UX-09).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { putFirst } from '../../site/js/screens.js';
import { read } from './site_files.mjs';

const css = read('site/css/app.css').replace(/\/\*[\s\S]*?\*\//g, ''), page = read('site/index.html'), app = read('site/js/app.js');
const screens = [...page.matchAll(/<section id="([^"]+)" class="([^"]+)"[\s\S]*?<\/section>/g)];

/** Le contenu d'un bloc @media, accolades comprises. */
function media(query) {
  const from = css.indexOf(`@media ${query} {\n  html { --head`) + 1 || css.indexOf(`@media ${query} {`) + 1;
  assert.ok(from, query);
  return css.slice(from, css.indexOf('\n}', from));
}

test('chaque écran qui montre l’image a un titre, une image et une suite, et eux seuls (UX-09)', () => {
  const split = screens.filter(([, , names]) => names.split(' ').includes('split')).map(([, id]) => id);
  assert.deepEqual(split, ['s-cadre', 's-feuille', 's-modele', 's-zones', 's-lecon']);
  for (const [html, id] of screens) {
    const parts = [...html.matchAll(/^ {6}<\w+(?: class="([^"]*)")?/gm)].map(m => m[1] ?? '');
    if (!split.includes(id)) { assert.ok(!html.includes('<canvas'), id); continue; }
    assert.equal(parts[0], 'head', id);
    assert.equal(parts.filter(c => c === 'pane').length, 1, id);
    assert.ok(parts.length >= 3 && parts.length <= 4, `${id} : la grille a deux rangées à droite`);
    const pane = html.split('<div class="pane">')[1];
    assert.ok(pane.includes('<canvas'), id);
  }
});

test('deux colonnes égales dès 600 px, puis 60 % et 40 % dès 768 px (UX-09)', () => {
  const two = media('(min-width: 600px)'), tablet = media('(min-width: 768px)');
  assert.match(two, /\.split \{ display: grid; grid-template: auto auto 1fr \/ minmax\(0, 1fr\) minmax\(0, 1fr\);/);
  assert.match(tablet, /\.split \{ grid-template-columns: minmax\(0, 3fr\) minmax\(0, 2fr\); \}/);
  assert.ok(css.indexOf('@media (min-width: 768px)') > css.indexOf('.split { display: grid'), 'la règle la plus large vient après');
  assert.doesNotMatch(css.slice(0, css.indexOf('@media (min-width: 600px) {')), /\.split/, 'une colonne en dessous de 600 px');
  assert.ok(app.includes("matchMedia('(min-width: 600px)')"), 'le code change l’ordre à la même largeur que la CSS');
});

test('la consigne et les outils changent d’ordre sans déplacer la partie qui a le focus (UX-09, ACC-11)', () => {
  const parent = [];
  const part = inside => {
    const self = {
      moved: 0,
      contains: el => el === inside,
      put(at) { parent.splice(parent.indexOf(self), 1); parent.splice(at(), 0, self); self.moved++; },
      before: el => el.put(() => parent.indexOf(self)),
      after: el => el.put(() => parent.indexOf(self) + 1)
    };
    return self;
  };
  const inTools = {}, inSay = {}, tools = part(inTools), say = part(inSay);
  for (const [focused, still] of [[inTools, tools], [inSay, say], [null, null]]) {
    for (const [first, second] of [[say, tools], [tools, say]]) {
      parent.splice(0, 2, tools, say);
      tools.moved = say.moved = 0;
      putFirst(first, second, focused);
      assert.deepEqual(parent.map(p => p === first), [true, false]);
      if (still) assert.equal(still.moved, 0);
    }
  }
});
