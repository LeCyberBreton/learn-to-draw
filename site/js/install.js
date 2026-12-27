// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Hors connexion et installation : le service worker, et le bouton « Installer » toujours visible
 * tant que l'appli n'est pas ouverte depuis son icône.
 */

/** La demande d'installation du navigateur (Chrome, Edge, Android), gardée jusqu'au clic ; null sinon. */
let prompt = null;

/** Vrai quand l'appli tourne depuis son icône. */
const running = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/**
 * Le type d'appareil, pour expliquer les bonnes étapes.
 * @param {string} ua
 * @returns {'ios'|'android'|'desktop'}
 */
export function platform(ua) {
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return /Android/.test(ua) ? 'android' : 'desktop';
}

const STEPS = {
  ios: ['Dans Safari, touche le bouton <b>Partager</b> (un carré avec une flèche vers le haut).', 'Fais défiler et touche <b>Sur l’écran d’accueil</b>.', 'Touche <b>Ajouter</b>, en haut à droite.'],
  android: ['Touche le menu <b>⋮</b>, en haut à droite.', 'Touche <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.', 'Confirme avec <b>Installer</b>.'],
  desktop: ['Dans Chrome ou Edge, clique sur l’icône d’installation à droite de la barre d’adresse.', 'Ou ouvre cette page sur ton téléphone, puis utilise le bouton <b>Installer</b>.']
};

export function setupInstall() {
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* sans service worker, l'appli marche quand même en ligne */ });
  }
  const btn = document.getElementById('b-install');
  const dlg = document.getElementById('d-install');
  const sync = () => { btn.hidden = running(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; sync(); });
  addEventListener('appinstalled', () => { prompt = null; btn.hidden = true; });
  btn.addEventListener('click', async () => {
    if (prompt) {
      const e = prompt;
      prompt = null;
      try { await e.prompt(); } catch (err) { /* déjà utilisée */ }
      return;
    }
    document.getElementById('d-steps').innerHTML = STEPS[platform(navigator.userAgent)].map(s => `<li>${s}</li>`).join('');
    dlg.showModal();
  });
  sync();
}
