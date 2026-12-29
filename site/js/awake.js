// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'écran allumé pendant la leçon (PRJ-16) : demande au navigateur de retarder la mise en veille. Testé sans navigateur.
 */

/** Sans un geste pendant une heure, la personne est sans doute partie : la veille normale revient. */
export const IDLE_MS = 60 * 60 * 1000;

/** Les gestes qui comptent. `click` aussi : Safari n'accepte la première demande que dans un appui terminé. */
const TOUCHES = ['pointerdown', 'click', 'keydown', 'wheel'];

/**
 * Garde l'écran allumé tant qu'il le faut.
 * @param {Document} page
 * @param {WakeLock|undefined} wakeLock `navigator.wakeLock`, absent de certains navigateurs
 * @param {() => boolean} needed vrai quand une sous-étape est affichée
 * @param {(refused: boolean) => void} onAnswer appelée après chaque réponse ; `true` : l'écran peut s'éteindre
 * @returns {{ sync: () => void }} `sync` : à appeler après chaque changement d'écran
 */
export function keepAwake(page, wakeLock, needed, onAnswer) {
  let lock = null, asking = false, again = false, idle = false, timer;
  const wanted = () => needed() && !idle && !page.hidden;

  async function sync() {
    if (!wanted()) {
      lock?.release();
      lock = null;
      return;
    }
    if (asking) { again = true; return; }
    if (lock) return;
    if (!wakeLock) { onAnswer(true); return; }
    asking = true;
    again = false;
    const got = await wakeLock.request('screen').catch(() => null); // refusé, par exemple pour économiser la batterie
    asking = false;
    if (got && !got.released) {
      lock = got;
      // Le navigateur le reprend quand la page est cachée ; le retour ou le prochain geste le redemande.
      got.addEventListener('release', () => { if (lock === got) lock = null; });
      onAnswer(false);
    }
    if (!wanted()) sync(); // la personne a quitté la leçon entre-temps
    else if (!lock && again) sync(); // elle a touché l'écran, ou est revenue, pendant la demande
    else if (!lock) onAnswer(true);
  }

  /** Repart pour une heure. */
  function touch() {
    idle = false;
    clearTimeout(timer);
    timer = setTimeout(() => { idle = true; sync(); }, IDLE_MS);
    sync();
  }

  for (const type of TOUCHES) page.addEventListener(type, touch, { capture: true, passive: true });
  page.addEventListener('visibilitychange', () => { if (page.hidden) sync(); else touch(); });
  touch();
  return { sync };
}
