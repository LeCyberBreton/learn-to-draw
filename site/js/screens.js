// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le passage d'un écran à l'autre : fonctions testées sans navigateur (UX-01).
 */
import { stepBack } from './zoneway.js';

/**
 * L'écran d'ouverture : le niveau la première fois, puis l'accueil.
 * @param {boolean} known le niveau a déjà été choisi
 * @returns {string}
 */
export const firstScreen = known => known ? 's-accueil' : 's-profil';

/**
 * L'écran qui suit le choix du niveau : l'accueil la première fois, sinon les réglages, d'où il s'ouvre.
 * @param {boolean} known le niveau avait déjà été choisi
 * @returns {string}
 */
export const afterLevel = known => known ? 's-reglages' : 's-accueil';

/**
 * L'écran où ramènent les réglages : celui d'où ils ont été ouverts. Si un nouvel âge a changé la grille avant le début de la leçon,
 * elle est à revoir ; une leçon commencée garde la sienne (NIV-12).
 * @param {string} from l'écran d'où les réglages ont été ouverts
 * @param {boolean} hasImage l'image de la leçon est encore là
 * @returns {string}
 */
export const afterSettings = (from, hasImage) => ['s-modele', 's-zones'].includes(from) && !hasImage ? 's-feuille' : from;

/**
 * L'écran où ramène l'arrêt de l'analyse : la feuille si elle est choisie, sinon le recadrage, ou le choix de photo pour l'image
 * d'exemple (ANA-03).
 * @param {boolean} cropping une photo est en cours de recadrage
 * @param {boolean} onSheet la feuille est choisie : le score est déjà calculé
 * @param {boolean} [resumed] un projet gardé est en cours de reprise : il n'a plus ni feuille ni cadre à choisir
 * @returns {string}
 */
export const beforeAnalysis = (cropping, onSheet, resumed = false) => resumed ? 's-accueil' : onSheet ? 's-feuille' : cropping ? 's-cadre' : 's-photo';

/**
 * L'écran où ramène « Retour » depuis le recadrage : le résultat, si la personne en venait et que rien n'a changé (CAD-06),
 * sinon le choix de photo.
 * @param {boolean} analysed le score de ce cadre est encore là
 * @returns {string}
 */
export const beforeCrop = analysed => analysed ? 's-resultat' : 's-photo';

/**
 * L'écran où ramène « Retour » depuis la feuille : le résultat, ou, si le score a échoué (ANA-07), le recadrage ou le choix de photo.
 * @param {boolean} scored le score est connu
 * @param {boolean} cropping la photo à recadrer est encore ouverte
 * @returns {string}
 */
export const beforeSheet = (scored, cropping) => scored ? 's-resultat' : cropping ? 's-cadre' : 's-photo';

/**
 * L'écran où ramène « Retour » depuis le rendu final : la feuille, ou l'accueil pour un projet repris, dont la feuille est fixée (DON-06).
 * @param {boolean} [resumed]
 * @returns {string}
 */
export const beforeGoal = resumed => resumed ? 's-accueil' : 's-feuille';

/**
 * Ce que montre le retour de l'appareil (UX-03) : l'écran d'avant, ou la sous-étape d'avant.
 * @typedef {{ screen: string, at?: number, way?: number[], zones?: object[] | null, lesson?: object[], known?: boolean, cropping?: boolean, scored?: boolean, hasImage?: boolean, goal?: boolean, resumed?: boolean, begun?: boolean,
 *   from?: string, privacyFrom?: string, pencilsFrom?: string }} Place
 *   `at` : le rang de la sous-étape ; `way`, `zones`, `lesson` : comme pour `stepBack()` ; `cropping` : la photo à recadrer est ouverte ; `scored` : son score est connu ; `hasImage` : l'image
 *   de la leçon est prête ; `goal` : le rendu final est peint ; `resumed` : la leçon est un projet repris, sans photo à recadrer ; `begun` : la leçon a commencé ; `from`, `privacyFrom`, `pencilsFrom` : d'où s'ouvrent les réglages, la
 *   vie privée et le guide de crayons
 * @param {Place} place
 * @returns {Place | null} `null` : le retour quitte l'application
 */
export function previous(place) {
  const { screen, at = 0, way = [], zones = null, lesson = [], known, cropping, scored, hasImage, goal, resumed, begun } = place, to = id => ({ ...place, screen: id });
  switch (screen) {
    case 's-profil': return known ? to('s-reglages') : null;
    case 's-reglages': return to(afterSettings(place.from, hasImage));
    case 's-vieprivee': return to(place.privacyFrom);
    case 's-crayons': return to(place.pencilsFrom);
    case 's-photo': case 's-dessins': return to('s-accueil');
    case 's-dessin': return to('s-dessins');
    case 's-cadre': return to(beforeCrop(scored));
    // Le score est oublié : « Retour », depuis le recadrage, ramène alors au choix de photo, et pas de nouveau ici.
    case 's-resultat': return cropping ? { ...to('s-cadre'), scored: false } : to('s-photo');
    case 's-analyse': case 's-echec': return to(beforeAnalysis(cropping, hasImage, resumed));
    case 's-feuille': return to(beforeSheet(scored, cropping));
    case 's-modele': return to(beforeGoal(resumed));
    case 's-zones': return to(begun ? 's-lecon' : 's-modele');
    case 's-lecon': return at > 0 ? { ...place, ...stepBack({ at, way, zones }, lesson) } : to(goal ? 's-modele' : beforeGoal(resumed));
    case 's-pause': case 's-fin': return to('s-lecon');
    default: return null;
  }
}

/**
 * Combien de retours séparent un écran de la sortie.
 * @param {Place} place
 * @returns {number}
 */
export function depthOf(place) {
  let n = 0;
  for (let p = previous(place); p; p = previous(p)) n++;
  return n;
}

/**
 * Vrai si l'en-tête montre « Réglages » : l'accueil a déjà son bouton, sauf s'il propose « Reprendre » (SEN-06) ; le niveau, la vie privée et le guide de crayons
 * s'ouvrent depuis les réglages. La pause a ses propres boutons. « Mes dessins » s'ouvre depuis l'accueil, qui a le sien. L'analyse dure quelques secondes : on attend, on annule ou on choisit la suite.
 * @param {string} screen l'identifiant de l'écran affiché
 * @param {boolean} [resume] l'accueil propose « Reprendre »
 * @returns {boolean}
 */
export const showsSettingsButton = (screen, resume = false) => screen === 's-accueil' ? resume : ![ 's-reglages', 's-profil', 's-vieprivee', 's-crayons', 's-analyse', 's-echec', 's-pause', 's-dessins', 's-dessin'].includes(screen);

/**
 * Met deux parties voisines dans cet ordre. Celle qui a le focus ne bouge pas : elle le perdrait, par exemple quand on tourne l'appareil (UX-09).
 * @param {Element} first
 * @param {Element} second
 * @param {Element | null} focused l'élément qui a le focus
 */
export function putFirst(first, second, focused) {
  if (first.contains(focused)) first.after(second); else second.before(first);
}
