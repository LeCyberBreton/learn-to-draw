// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Installation : le bouton « Installer », toujours visible tant que l'appli n'est pas ouverte depuis son icône.
 */
import { installSteps } from './texts.js';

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

/**
 * Prépare le bouton « Installer ».
 * @param {() => string} getAge l'âge choisi, pour le ton des étapes
 * @param {() => void} onOpen appelée quand la fenêtre des étapes s'ouvre
 */
export function setupInstall(getAge, onOpen) {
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
    document.getElementById('d-steps').innerHTML = installSteps(platform(navigator.userAgent), getAge()).map(s => `<li>${s}</li>`).join('');
    dlg.showModal();
    onOpen();
  });
  sync();
}
