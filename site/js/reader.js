// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La lecture à voix haute à l'écran : les boutons, les textes à lire et la phrase surlignée.
 */
import { createSpeaker } from './voice.js';

const $ = id => document.getElementById(id);

/** Les textes ouverts de la sous-étape, le geste d'abord (VOI-01). Dans une liste, chaque ligne visible est un texte. */
function openTexts() {
  const act = $('st-act');
  const others = [...document.querySelectorAll('[data-read]')].filter(el => el !== act)
    .flatMap(el => el.matches('ul') ? [...el.children] : [el]);
  return [act, ...others].filter(el => !el.closest('[hidden], details:not([open])'));
}

/**
 * Prépare la lecture de la leçon.
 * @param {string} locale la langue des textes
 * @returns {{ start: () => void, stop: () => void, sync: () => void, isReading: () => boolean }} `sync` : cherche de nouveau une voix
 */
export function setupReader(locale) {
  const synth = globalThis.speechSynthesis;
  let blocks = [], marked = null, slow = false, reading = false;

  /** Surligne la phrase lue (VOI-04) ; le texte ne change pas. */
  function mark(now) {
    if (marked) marked.textContent = marked.textContent; // retire l'ancien repère
    marked = now && blocks[now.block];
    if (!marked) return;
    const s = marked.textContent;
    const phrase = Object.assign(document.createElement('mark'), { textContent: s.slice(now.start, now.end) });
    marked.replaceChildren(s.slice(0, now.start), phrase, s.slice(now.end));
  }

  /** Montre les boutons utiles. Si celui du clavier disparaît, le focus passe à celui qui le remplace. */
  function showButtons(state) {
    const had = $('voice').contains(document.activeElement) && document.activeElement;
    $('b-listen').hidden = state !== 'idle';
    $('voice-tools').hidden = state === 'idle';
    $('b-pause').hidden = state !== 'reading';
    $('b-resume').hidden = state !== 'paused';
    if (had && had.closest('[hidden]')) $({ idle: 'b-listen', reading: 'b-pause', paused: 'b-resume' }[state]).focus({ preventScroll: true });
  }

  const speaker = createSpeaker(synth, locale, (state, now) => { reading = state === 'reading'; mark(now); showButtons(state); });

  /** Sans voix de l'appareil, l'aide remplace les commandes (VOI-06). */
  function sync() {
    const ready = speaker.ready();
    if (!ready) speaker.stop();
    for (const el of document.querySelectorAll('[data-voice]')) el.hidden = (el.dataset.voice === 'yes') !== ready;
  }

  function start() {
    sync(); // certains navigateurs n'annoncent pas l'arrivée des voix
    speaker.stop();
    blocks = openTexts();
    speaker.start(blocks.map(el => el.textContent));
  }

  $('b-listen').addEventListener('click', start);
  $('b-again-voice').addEventListener('click', start);
  $('b-pause').addEventListener('click', speaker.pause);
  $('b-resume').addEventListener('click', speaker.resume);
  $('b-slow').addEventListener('click', () => {
    slow = !slow;
    $('b-slow').setAttribute('aria-pressed', String(slow));
    speaker.setSlow(slow);
  });
  synth?.addEventListener?.('voiceschanged', sync);
  addEventListener('pagehide', speaker.stop); // sinon la voix peut continuer sans la page
  sync();
  return { start, stop: speaker.stop, sync, isReading: () => reading };
}
