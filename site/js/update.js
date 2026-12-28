// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Hors connexion et mises à jour : enregistre le service worker et prévient quand une nouvelle
 * version attend. Rien n'est rechargé sans l'accord de la personne (OFF-04).
 */

/** Les écrans où recharger n'interrompt rien ; pendant la leçon, la photo serait perdue. */
const CALM_SCREENS = ['s-accueil', 's-fin'];

/**
 * Vrai si le bandeau peut s'afficher sur cet écran.
 * @param {string} screen l'identifiant de l'écran affiché
 * @returns {boolean}
 */
export const canOffer = screen => CALM_SCREENS.includes(screen);

/**
 * Enregistre le service worker et surveille les nouvelles versions.
 * @param {ServiceWorkerContainer} container `navigator.serviceWorker`
 * @param {() => void} onReady appelée quand une nouvelle version est prête et attend l'accord
 * @param {() => void} reload recharge la page
 * @returns {Promise<{ check: () => void, accept: () => void }>} `check` cherche une nouvelle version,
 *   `accept` active celle qui attend puis recharge la page
 */
export async function watchUpdates(container, onReady, reload) {
  const reg = await container.register('sw.js');
  // Sans version active, c'est la première installation : il n'y a rien à annoncer.
  const announce = () => { if (reg.waiting && reg.active) onReady(); };
  const follow = () => { if (reg.installing) reg.installing.addEventListener('statechange', announce); };
  reg.addEventListener('updatefound', follow);
  follow();
  announce();
  return {
    check: () => { reg.update().catch(() => { /* hors connexion : on réessaiera */ }); },
    accept: () => {
      if (!reg.waiting) { reload(); return; } // déjà activée depuis un autre onglet
      container.addEventListener('controllerchange', reload, { once: true });
      reg.waiting.postMessage('activate');
    }
  };
}
