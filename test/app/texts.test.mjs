// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES, STEPS, UI, pick, paperText } from '../../site/js/texts.js';

test('chaque étape de chaque âge a ses textes', () => {
  for (const [age, a] of Object.entries(AGES)) {
    assert.ok(a.steps.length >= 3 && a.steps.length <= 4);
    for (const s of a.steps) for (const k of ['title', 'tip', 'why', 'extra']) assert.ok(STEPS[s][age]?.[k], `${s}/${age}/${k}`);
    for (const k of Object.keys(UI)) assert.ok(pick(UI[k], age), `${k}/${age}`);
  }
});

test('la grille tient sur une A4', () => {
  assert.match(paperText(4, 3, 'ado'), /à l’horizontale, trace 4 colonnes et 3 lignes, avec des cases de 6 cm/);
  assert.match(paperText(3, 4, 'adulte'), /à la verticale, tracez 3 colonnes et 4 lignes, avec des cases de 6 cm/);
});
