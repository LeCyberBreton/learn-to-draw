// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le bouton « retour » de l'appareil (UX-03) : l'historique du navigateur garde une page par écran à remonter. Il ne contient
 * qu'un rang, jamais la photo ni le niveau. Testé sans navigateur.
 */

/** Le rang d'une page de l'historique ; 0 : celle où l'application s'est ouverte. */
const rankOf = state => Number.isInteger(state?.depth) && state.depth > 0 ? state.depth : 0;

/**
 * Un navigateur garde environ 50 pages et oublie les plus anciennes : au-delà, revenir à la première ne ferait plus rien. Une leçon par
 * zone peut compter plus de sous-étapes ; chaque geste dans la page rend alors les retours déjà utilisés.
 */
export const MOST_PAGES = 40;

/**
 * Suit le retour de l'appareil.
 * @param {{ history: History, addEventListener: Function }} page `window`
 * @param {() => number} count combien de retours séparent ce qui est affiché de la sortie
 * @param {() => void} back revient d'un écran, ou ferme la fenêtre ouverte : `count()` diminue
 * @returns {{ sync: () => void }} `sync` : à appeler après chaque changement d'écran, dans le geste de la personne
 */
export function followBack({ history, addEventListener }, count, back) {
  let extra = 0; // les retours sans page, au-delà de `MOST_PAGES` : la dernière page est toujours l'endroit affiché
  const measure = () => { extra = Math.max(0, count() - MOST_PAGES); }, depth = () => Math.max(0, count() - extra);
  let at = rankOf(history.state), busy = false; // après un rechargement, l'ancien rang est encore là
  history.scrollRestoration = 'manual'; // chaque écran s'ouvre en haut

  /** Revient sur la bonne page de l'historique ; `popstate` le confirme. */
  const leave = extra => { busy = true; history.go(-extra); };

  function sync() {
    if (busy) return;
    measure();
    const wanted = depth();
    if (wanted < at) { leave(at - wanted); return; }
    try {
      for (; at < wanted; at++) history.pushState({ depth: at + 1 }, '');
    } catch (e) { /* trop de changements à la suite pour ce navigateur : le prochain écran complète */ }
  }

  addEventListener('popstate', ({ state }) => {
    const ours = busy;
    at = rankOf(state);
    if (ours) measure();
    busy = true; // les écrans traversés ne touchent pas à l'historique
    // Un appui long peut remonter plusieurs pages d'un coup.
    for (let left = depth(); !ours && left > at;) {
      back();
      const now = depth();
      if (now >= left) break;
      left = now;
    }
    busy = false;
    // Rien n'est ajouté ici : sans geste dans la page, le navigateur sauterait toutes les pages de l'application au retour suivant.
    if (depth() < at) leave(at - depth()); // « suivant » du navigateur, ou un écran qui n'existe plus
  });
  return { sync };
}
