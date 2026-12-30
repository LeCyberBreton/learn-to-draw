// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La séance de dessin : le chronomètre facultatif et les pauses proposées (MIN-02 à MIN-06). Rien n'est enregistré ni sonore.
 * Testé sans navigateur.
 */

/** Le compte avance chaque seconde. */
export const BEAT_MS = 1000;

/** Un tel écart entre deux secondes : l'appareil dormait. Ce temps ne compte pas. */
export const ASLEEP_MS = 60 * 1000;

/**
 * Compte le temps où une sous-étape est affichée, et propose une pause quand il est assez long.
 * @param {Document} page
 * @param {object} the
 * @param {() => boolean} the.shown vrai quand une sous-étape est affichée
 * @param {() => boolean} the.free vrai si rien n'empêche de proposer une pause : ni lecture en cours, ni autre message
 * @param {() => number} the.first minutes avant la première pause proposée, selon l'âge (MIN-03)
 * @param {(now: { offer: boolean, time: number | null }) => void} the.onChange `offer` : le message attend une réponse ; `time` : le
 *   temps du chronomètre, en millisecondes, ou `null` s'il est éteint
 * @param {() => number} [the.clock]
 * @returns {{ sync: () => void, begin: () => void, skip: () => void, rest: () => void, toggle: () => void }} `sync` : à appeler après chaque
 *   changement d'écran ; `begin` : une autre leçon ; `skip` : « Continuer » ; `rest` : la pause commence ; `toggle` : lance ou arrête le chronomètre
 */
export function createSession(page, { shown, free, first, onChange, clock = () => performance.now() }) {
  let worked = 0, skipped = false, offer = false, time = null, last = 0, beat = null;

  function count() {
    const now = clock(), spent = now - last;
    last = now;
    if (spent >= ASLEEP_MS) return;
    worked += spent;
    if (time !== null) time += spent;
  }

  function tell() {
    const limit = first() * 60 * 1000 / (skipped ? 2 : 1); // après un refus, la moitié de la durée (MIN-05)
    if (beat !== null && worked >= limit && free()) offer = true; // il reste jusqu'à la réponse (ACC-10)
    onChange({ offer, time });
  }

  function sync() {
    if (beat !== null) count();
    const on = shown() && !page.hidden;
    if (on && beat === null) {
      last = clock();
      beat = setInterval(() => { count(); tell(); }, BEAT_MS);
    } else if (!on && beat !== null) {
      clearInterval(beat);
      beat = null;
    }
    tell();
  }

  /** Le compte repart de zéro après une réponse. */
  function restart(refused) {
    sync();
    worked = 0;
    skipped = refused;
    offer = false;
    tell();
  }

  page.addEventListener('visibilitychange', sync);
  return {
    sync,
    begin() { time = null; restart(false); },
    skip() { restart(true); },
    rest() { restart(false); },
    toggle() { sync(); time = time === null ? 0 : null; tell(); }
  };
}
