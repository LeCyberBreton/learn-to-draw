// Accessibilité : contrastes et tailles calculés depuis la CSS, noms des commandes (ACC-06 à ACC-08, ACC-11, SEN-01).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES } from '../../site/js/levels.js';
import { read } from './site_files.mjs';

const css = read('site/css/app.css').replace(/\/\*[\s\S]*?\*\//g, '');
const page = read('site/index.html');

/** Les règles de la CSS, blocs @media compris : [sélecteur, déclarations]. */
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => [selector.trim(), body]);
const isTheme = selector => selector.startsWith(':root') && !selector.includes(' ');
const variables = body => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));

/** Les variables vues à un âge. */
const theme = age => Object.assign({}, ...rules.filter(([s]) => s === ':root' || s === `:root[data-age="${age}"]`).map(([, body]) => variables(body)));

/** Une couleur en [rouge, vert, bleu, opacité]. */
function parse(color) {
  if (/^#[0-9a-f]{6}$/i.test(color)) return [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).concat(1);
  const m = color.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  assert.ok(m, `couleur illisible : ${color}`);
  return m.slice(1).map(Number);
}

/** Une couleur posée sur un fond opaque. */
const over = ([r, g, b, a], back) => [r, g, b].map((v, i) => v * a + back[i] * (1 - a)).concat(1);

/** Le contraste de deux couleurs opaques, selon WCAG 2.2. */
function contrast(a, b) {
  const [light, dark] = [a, b].map(color => {
    const [red, green, blue] = color.slice(0, 3).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }).sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Chaque couleur de texte, et les fonds où elle est écrite. « --tint sur --bg » : un fond transparent sur un autre. */
const TEXT = {
  '--ink': ['--bg', '--card', '--soft', '--tint sur --bg', '--tint sur --card', '--tint sur --soft', '--veil sur --bg'],
  '--mute': ['--bg', '--card', '--soft', '--tint sur --bg'],
  '--accent-d': ['--bg', '--card', '--veil sur --bg', '--tint sur --bg', '--tint sur --card'],
  '--accent-ink': ['--accent', '--accent-d', '--ink'],
  '--err': ['--bg']
};
/** Les bords et les repères utiles ; --line ne fait que décorer. */
const GRAPHIC = {
  '--edge': ['--bg', '--card'],
  '--accent': ['--bg', '--card', '--tint sur --bg', '--tint sur --card', '--tint sur --soft'],
  '--ink': ['--bg', '--card', '--tint sur --bg']
};

const background = (vars, name) => {
  const [top, under] = name.split(' sur ');
  return under ? over(parse(vars[top]), parse(vars[under])) : parse(vars[top]);
};

test('les textes et les repères sont assez contrastés à chaque âge (ACC-02, ACC-07)', () => {
  assert.equal(contrast([0, 0, 0], [255, 255, 255]), 21);
  for (const age of Object.keys(AGES)) {
    const vars = theme(age);
    const check = (pairs, least) => {
      for (const [color, backs] of Object.entries(pairs)) for (const back of backs) {
        const ratio = contrast(parse(vars[color]), background(vars, back));
        assert.ok(ratio >= least, `${age} : ${color} sur ${back} : ${ratio.toFixed(2)} au lieu de ${least}`);
      }
    };
    check(TEXT, age === 'senior' ? 7 : 4.5);
    check(GRAPHIC, 3);
  }
});

test('chaque couleur de la CSS vient d’une variable vérifiée (ACC-07)', () => {
  for (const [selector, body] of rules.filter(([s]) => !isTheme(s))) {
    assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i, selector);
    for (const [, name] of body.matchAll(/(?:^|[\s;])color:\s*var\((--[\w-]+)\)/g)) assert.ok(TEXT[name], `${selector} : ${name}`);
  }
});

test('les cibles ont la taille de l’âge, petits boutons compris (ACC-06, SEN-01)', () => {
  const sizes = { enfant: ['18px', '52px'], ado: ['16px', '44px'], adulte: ['16px', '44px'], senior: ['21px', '58px'] };
  for (const age of Object.keys(AGES)) assert.deepEqual([theme(age)['--fs'], theme(age)['--tap']], sizes[age], age);
  for (const [selector, body] of rules) {
    for (const [, value] of body.matchAll(/min-height:\s*([^;]+);/g)) assert.equal(value, 'var(--tap)', selector);
  }
  for (const target of ['.btn', '.chip', '.choice', '.detail input']) {
    assert.ok(rules.some(([s, body]) => s === target && body.includes('min-height: var(--tap);')), target);
  }
});

test('deux cibles voisines sont à 8 px au moins (ACC-06)', () => {
  for (const group of ['.top-b', '.choices', '.tools', '.nav']) {
    const gap = rules.find(([s, body]) => s === group && /[\s;]gap:/.test(body))?.[1].match(/[\s;]gap:\s*([\d.]+)rem/)?.[1];
    assert.ok(gap * 16 >= 8, `${group} : ${gap}rem`);
  }
});

test('aucun texte des seniors n’est réduit, et la taille du navigateur est respectée (SEN-01)', () => {
  const vars = theme('senior');
  for (const [selector, body] of rules) {
    for (const [, value] of body.matchAll(/font-size:\s*([^;]+);/g)) {
      if (selector === 'html') { assert.equal(value, 'max(var(--fs), 100%)'); continue; }
      const size = value.replace(/^var\((--[\w-]+)\)$/, (_, name) => vars[name]);
      assert.match(size, /^[\d.]+rem$/, selector);
      assert.ok(parseFloat(size) >= 1, `${selector} : ${size}`);
    }
  }
});

test('le contour de focus fait 3 px et n’est retiré à aucune commande (ACC-11)', () => {
  assert.ok(rules.some(([s, body]) => s === ':focus-visible' && body.includes('outline: 3px solid var(--ink);')));
  const without = rules.filter(([, body]) => /outline:\s*(?:none|0)/.test(body)).map(([s]) => s);
  // Le titre reçoit le focus du code ; le contour d'un choix entoure tout son bouton.
  assert.deepEqual(without, ['[tabindex="-1"]:focus', '.choice input:focus-visible']);
  assert.ok(rules.some(([s, body]) => s === '.file:has(:focus-visible), .choice:has(:focus-visible)' && body.includes('outline: 3px solid')));
  assert.doesNotMatch(page, /tabindex="[1-9]/, 'l’ordre du clavier est celui de la page');
});

test('chaque commande a un nom et chaque écran un titre qui reçoit le focus (ACC-08)', () => {
  const app = read('site/js/app.js');
  for (const [button] of page.matchAll(/<button\b[\s\S]*?<\/button>/g)) {
    // Le nom est sur le bouton, ou dans le mot qui suit son icône (ENF-02).
    const id = button.match(/<span id="([^"]*)"/)?.[1];
    const filled = id && app.includes(`$('${id}').textContent = `);
    assert.ok(/\sdata-t(?:-label)?="/.test(button) || filled, button);
  }
  // Un champ prend le nom du <label> qui l'entoure.
  const labelled = [...page.matchAll(/<label\b[\s\S]*?<\/label>/g)].map(m => m[0]).filter(s => /data-t="/.test(s)).join('');
  for (const [part] of page.matchAll(/<g [^>]*role="button"[^>]*>/g)) assert.match(part, /tabindex="0".*\sdata-t-label="/);
  for (const [tag] of page.matchAll(/<input\b[^>]*>/g)) assert.ok(labelled.includes(tag), tag);
  for (const [screen] of page.matchAll(/<section\b[\s\S]*?<\/section>/g)) assert.match(screen, /<h2 tabindex="-1"/);
});
