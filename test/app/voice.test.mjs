// La lecture à voix haute : choix de la voix, phrases, commandes (VOI-01 à VOI-06).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES, COURSES, TONE_COUNTS, courseOf, lessonOf, offersReading } from '../../site/js/levels.js';
import { locale, stepTexts } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { RATE, SLOW_RATE, createSpeaker, pickVoice, sentences } from '../../site/js/voice.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html'), css = read('site/css/app.css');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const voice = (name, lang, localService = true, isDefault = false) => ({ name, lang, localService, default: isDefault });

globalThis.SpeechSynthesisUtterance ??= class { constructor(text) { this.text = text; } };

/** Une synthèse vocale simulée : `end()` finit la phrase dite. */
function fake(voices = [voice('locale', 'fr-FR')]) {
  const said = [], synth = { voices, cancelled: 0, getVoices: () => synth.voices, speak: u => said.push(u), cancel: () => { synth.cancelled++; } };
  const states = [];
  const speaker = createSpeaker(synth, 'fr', (state, now) => states.push([state, now && [now.block, now.start, now.end]]));
  return { synth, said, states, speaker, texts: () => said.map(u => u.text), end: () => said.at(-1).onend() };
}

test('une voix distante n’est jamais choisie, même seule (VOI-02)', () => {
  const remote = voice('distante', 'fr-FR', false, true);
  assert.equal(pickVoice([remote], 'fr'), null);
  assert.equal(pickVoice([{ ...remote, localService: undefined }], 'fr'), null, 'sans réponse claire, elle est écartée');
  assert.equal(pickVoice([remote, voice('locale', 'fr-CA')], 'fr').name, 'locale');
  const { speaker, said } = fake([remote]);
  assert.equal(speaker.ready(), false);
  speaker.start(['Bonjour.']);
  assert.equal(said.length, 0);
});

test('la voix est française : celle d’office, sinon celle de France, sinon une autre (VOI-02)', () => {
  const all = [voice('en', 'en-US', true, true), voice('ca', 'fr-CA'), voice('fr', 'fr_FR'), voice('be', 'fr-BE', true, true)];
  assert.equal(pickVoice(all, locale).name, 'be');
  assert.equal(pickVoice(all.slice(0, 3), locale).name, 'fr', 'Android écrit fr_FR');
  assert.equal(pickVoice(all.slice(0, 2), locale).name, 'ca');
  assert.equal(pickVoice([all[0], voice('frison', 'fry-NL')], locale), null);
});

test('les phrases couvrent tout le texte affiché, sans le changer (VOI-01)', () => {
  const cut = s => sentences(s).map(x => x.text);
  assert.deepEqual(cut('Une case est grande ? Mesure-la : 4,5 cm. Bravo !'), ['Une case est grande ?', 'Mesure-la : 4,5 cm.', 'Bravo !']);
  assert.deepEqual(cut('Dis « Quoi ? » et trace'), ['Dis « Quoi ? » et trace']);
  assert.deepEqual(cut(''), []);
  for (const age of Object.keys(AGES)) for (const course of COURSES) {
    const { short, tones } = courseOf(age, course);
    for (const count of short ? [tones] : TONE_COUNTS) for (const drawing of [false, true]) {
      const lesson = lessonOf(short, count, drawing);
      lesson.forEach((_, at) => {
        for (const s of Object.values(stepTexts(lesson, at, age, count)).flat()) {
          assert.equal(cut(s).join(' '), s.replace(/(?<=[.!?…])\s+(?!»)/gu, ' '), s);
          for (const { start, end, text } of sentences(s)) assert.equal(s.slice(start, end), text);
        }
      });
    }
  }
});

test('les textes sont lus dans l’ordre, une phrase à la fois, puis la lecture finit (VOI-01, VOI-04)', () => {
  const { speaker, said, states, texts, end } = fake();
  speaker.start(['Un. Deux.', 'Trois.']);
  assert.deepEqual(texts(), ['Un.']);
  assert.deepEqual([said[0].voice.name, said[0].lang, said[0].rate], ['locale', 'fr-FR', RATE]);
  end(); end(); end();
  assert.deepEqual(texts(), ['Un.', 'Deux.', 'Trois.']);
  assert.deepEqual(states, [['reading', [0, 0, 3]], ['reading', [0, 4, 9]], ['reading', [1, 0, 6]], ['idle', null]]);
});

test('la pause retient la phrase, et la vitesse la reprend (VOI-03)', () => {
  const { speaker, synth, said, states, texts, end } = fake();
  speaker.start(['Un. Deux. Trois.']);
  end();
  speaker.pause();
  assert.equal(synth.cancelled, 1);
  assert.equal(states.at(-1)[0], 'paused');
  said.at(-1).onend(); // la fin annoncée après l'arrêt ne fait pas avancer
  speaker.setSlow(true);
  assert.equal(said.length, 2, 'changer de vitesse pendant la pause ne relance rien');
  speaker.resume();
  assert.deepEqual(texts(), ['Un.', 'Deux.', 'Deux.']);
  assert.equal(said.at(-1).rate, SLOW_RATE);
  speaker.setSlow(false);
  assert.deepEqual([said.at(-1).text, said.at(-1).rate], ['Deux.', RATE]);
  assert.ok(SLOW_RATE < RATE);
});

test('arrêter, relancer ou une erreur ne laissent jamais deux lectures (VOI-03)', () => {
  const { speaker, synth, said, states, texts } = fake();
  speaker.stop();
  assert.deepEqual([synth.cancelled, states.length], [0, 0], 'rien à arrêter');
  speaker.start(['Un. Deux.']);
  const [old] = said;
  speaker.start(['Trois. Quatre.']);
  old.onend(); old.onerror();
  assert.deepEqual(texts(), ['Un.', 'Trois.']);
  said[1].onerror();
  assert.equal(states.at(-1)[0], 'idle', 'une erreur rend « Écouter »');
  speaker.resume();
  assert.equal(said.length, 2);
});

test('une voix retirée arrête la lecture, un navigateur sans voix aussi (VOI-02, VOI-06)', () => {
  const { speaker, synth, said, states, end } = fake();
  speaker.start(['Un. Deux.']);
  synth.voices = [voice('distante', 'fr-FR', false)];
  end();
  assert.equal(said.length, 1);
  assert.equal(states.at(-1)[0], 'idle');
  const none = createSpeaker(undefined, 'fr', () => assert.fail());
  assert.equal(none.ready(), false);
  none.start(['Un.']); none.pause(); none.resume(); none.stop();
});

// ---------- La page ----------

test('la leçon marque tous ses textes à lire, et rien d’autre (VOI-01)', () => {
  const lesson = page.match(/<section id="s-lecon"[\s\S]*?<\/section>/)[0];
  const marked = [...page.matchAll(/<\w+ [^>]*data-read[ >][^>]*/g)].map(([tag]) => tag);
  assert.ok(marked.every(tag => lesson.includes(tag)));
  assert.deepEqual(marked.map(tag => tag.match(/(?:id|data-t)="([^"]+)"/)[1]), ['st-only', 'cell-passes', 'cell-busy', 'mirror-note', 'st-paper', 'st-together', 'warmTitle', 'warmText', 'st-act', 'st-pencil', 'st-terms',
    'whyTitle', 'st-why', 'stuckTitle', 'st-stuck', 'stuckCalm', 'checkTitle', 'st-check']);
});

test('la lecture s’arrête quand la sous-étape ou l’écran change (VOI-03)', () => {
  for (const name of ['show', 'showTones']) assert.match(body(name), /^[^\n]*\n\s+reader\.stop\(\);/, name);
  assert.match(body('renderStep'), /showTones\(\)/);
});

test('la phrase lue est soulignée, pas seulement colorée (VOI-04)', () => {
  assert.match(css, /\nmark \{[^}]*text-decoration: underline/);
});

test('la lecture de chaque étape est éteinte d’office, gardée, et proposée aux enfants et aux seniors (VOI-05)', () => {
  assert.deepEqual(Object.keys(AGES).filter(offersReading), ['enfant', 'senior']);
  assert.match(app, /\n {2}read: false,/);
  assert.match(body('loadProfile'), /st\.read = p\.read === true/);
  assert.match(body('saveProfile'), /read: st\.read/);
  assert.match(body('renderStep'), /if \(st\.read\) reader\.start\(\)/);
  for (const id of ['s-profil', 's-reglages']) {
    const screen = page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))[0];
    assert.match(screen, /data-auto aria-pressed="false"[\s\S]*?data-t="readScreen"/, `${id} : le rappel suit le choix`);
  }
  for (const age of ['t', 'v', 'enfant']) assert.match(FR.ui.readScreen[age], /lecteur d’écran/);
});

test('sans voix, l’aide remplace « Écouter » ; les deux ne se montrent jamais ensemble (VOI-06)', () => {
  const lesson = page.match(/<section id="s-lecon"[\s\S]*?<\/section>/)[0];
  assert.match(lesson, /id="voice"[^>]*data-voice="yes" hidden/);
  assert.match(lesson, /id="voice-help" data-voice="no"/);
  assert.match(read('site/js/reader.js'), /el\.hidden = \(el\.dataset\.voice === 'yes'\) !== ready/);
});
