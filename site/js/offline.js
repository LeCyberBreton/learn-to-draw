// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file État hors connexion : demande au service worker combien de fichiers du site il garde (OFF-02).
 */

/**
 * L'état des fichiers gardés, ou null si le navigateur n'en garde pas ou ne répond pas.
 * @param {ServiceWorkerContainer|undefined} container `navigator.serviceWorker`, absent de certains navigateurs
 * @param {number} wait le temps laissé au service worker pour répondre, en millisecondes
 * @returns {Promise<{ ready: boolean, kept: number, total: number }|null>}
 */
export async function offlineStatus(container, wait = 3000) {
  const reg = await container?.getRegistration().catch(() => undefined); // refusé quand les données du site sont bloquées
  // Sans version active, rien ne répond hors connexion. Une version en attente est la plus à jour.
  const worker = reg?.active && (reg.waiting ?? reg.active);
  if (!worker) return null;
  const { port1, port2 } = new MessageChannel();
  const answer = await new Promise(resolve => {
    const timer = setTimeout(resolve, wait, null); // une ancienne version ne connaît pas la question
    port1.onmessage = e => { clearTimeout(timer); resolve(e.data); };
    worker.postMessage('files', [port2]);
  });
  port1.close();
  return answer && { ready: answer.kept === answer.total, kept: answer.kept, total: answer.total };
}
