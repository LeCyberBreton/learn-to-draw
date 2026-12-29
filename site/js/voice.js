// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La voix de l'appareil : son choix, le découpage en phrases et la lecture, phrase par phrase. Testé sans navigateur.
 */

/** La vitesse de lecture, d'office et avec « Plus lentement » (VOI-03). */
export const RATE = 1, SLOW_RATE = 0.7;

/** Une langue écrite comme sur le Web : Android écrit « fr_FR ». */
const tag = lang => lang.replaceAll('_', '-');

/**
 * La voix qui lit : dans la langue de l'application, et sur l'appareil seulement, car une voix distante envoie le texte
 * à un serveur (VOI-02). La voix d'office de l'appareil passe d'abord.
 * @param {SpeechSynthesisVoice[]} voices
 * @param {string} locale par exemple « fr »
 * @returns {SpeechSynthesisVoice|null}
 */
export function pickVoice(voices, locale) {
  const local = voices.filter(v => v.localService === true && tag(v.lang).toLowerCase().split('-')[0] === locale);
  return local.find(v => v.default) ?? local.find(v => tag(v.lang).toLowerCase() === `${locale}-${locale}`) ?? local[0] ?? null;
}

/**
 * Les phrases d'un texte et leur place. Un signe suivi d'un guillemet fermant ne finit pas la phrase.
 * @param {string} text
 * @returns {{ start: number, end: number, text: string }[]}
 */
export function sentences(text) {
  return [...text.matchAll(/\S.*?(?:[.!?…]+(?=\s|$)(?!\s*»)|$)/gsu)]
    .filter(([s]) => /[\p{L}\d]/u.test(s))
    .map(({ 0: s, index }) => ({ start: index, end: index + s.length, text: s }));
}

/**
 * Lit des textes, une phrase à la fois. La pause arrête la voix et retient la phrase, relue ensuite depuis son début :
 * sur Android, `pause()` du navigateur arrête tout, et rien n'annonce les mots lus.
 * @param {SpeechSynthesis|undefined} synth absent si le navigateur ne sait pas lire
 * @param {string} locale
 * @param {(state: 'idle'|'reading'|'paused', now: { block: number, start: number, end: number }|null) => void} onChange
 *   `block` : le rang du texte en cours ; `start` et `end` : la phrase lue
 */
export function createSpeaker(synth, locale, onChange) {
  let queue = [], at = 0, state = 'idle', slow = false;
  let current = null; // la phrase dite ; la garder évite aussi que le navigateur l'oublie avant la fin

  const voice = () => synth ? pickVoice(synth.getVoices(), locale) : null;

  /** Fait taire la voix ; la phrase abandonnée ne compte plus, même si le navigateur annonce sa fin plus tard. */
  function hush() {
    if (!current) return;
    current = null;
    synth.cancel();
  }

  function set(next) {
    state = next;
    onChange(state, state === 'idle' ? null : queue[at]);
  }

  function stop() {
    hush();
    if (state !== 'idle') set('idle');
  }

  /** Dit la phrase en cours, puis la suivante. Une erreur arrête la lecture : le texte reste à l'écran. */
  function say() {
    hush();
    const chosen = voice();
    if (!chosen || at >= queue.length) { stop(); return; }
    const words = new SpeechSynthesisUtterance(queue[at].text);
    words.voice = chosen;
    words.lang = tag(chosen.lang);
    words.rate = slow ? SLOW_RATE : RATE;
    words.onend = () => { if (current === words) { current = null; at++; say(); } };
    words.onerror = () => { if (current === words) stop(); };
    current = words;
    set('reading');
    synth.speak(words);
  }

  return {
    stop,
    /** Vrai si une voix de l'appareil peut lire (VOI-06). */
    ready: () => voice() !== null,
    /** Lit ces textes depuis le début. */
    start(texts) {
      stop();
      queue = texts.flatMap((text, block) => sentences(text).map(s => ({ block, ...s })));
      at = 0;
      say();
    },
    pause() { if (state === 'reading') { hush(); set('paused'); } },
    resume() { if (state === 'paused') say(); },
    /** Change de vitesse ; la phrase en cours est reprise. */
    setSlow(on) { slow = on; if (state === 'reading') say(); }
  };
}
