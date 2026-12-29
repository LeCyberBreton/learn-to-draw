// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le passage d'un écran à l'autre : fonctions testées sans navigateur (UX-01).
 */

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
 * L'écran où ramènent les réglages : celui d'où ils ont été ouverts. Si un nouvel âge a changé la grille, elle est à revoir
 * avant la leçon ; ensuite, la photo est à choisir de nouveau.
 * @param {string} from l'écran d'où les réglages ont été ouverts
 * @param {boolean} hasImage l'image de la leçon est encore là
 * @returns {string}
 */
export const afterSettings = (from, hasImage) => {
  if (hasImage) return from;
  return { 's-modele': 's-feuille', 's-lecon': 's-photo', 's-fin': 's-photo' }[from] ?? from;
};

/**
 * L'écran où ramène l'arrêt de l'analyse : la feuille si elle est choisie, sinon le recadrage, ou le choix de photo pour l'image
 * d'exemple (ANA-03).
 * @param {boolean} cropping une photo est en cours de recadrage
 * @param {boolean} onSheet la feuille est choisie : le score est déjà calculé
 * @returns {string}
 */
export const beforeAnalysis = (cropping, onSheet) => onSheet ? 's-feuille' : cropping ? 's-cadre' : 's-photo';

/**
 * L'écran où ramène « Retour » depuis le recadrage : le résultat, si la personne en venait et que rien n'a changé (CAD-06),
 * sinon le choix de photo.
 * @param {boolean} analysed le score de ce cadre est encore là
 * @returns {string}
 */
export const beforeCrop = analysed => analysed ? 's-resultat' : 's-photo';

/**
 * Vrai si l'en-tête montre « Réglages » : l'accueil a déjà son bouton ; le niveau, la vie privée et le guide de crayons
 * s'ouvrent depuis les réglages. L'analyse dure quelques secondes : on attend, on annule ou on choisit la suite.
 * @param {string} screen l'identifiant de l'écran affiché
 * @returns {boolean}
 */
export const showsSettingsButton = screen => !['s-accueil', 's-reglages', 's-profil', 's-vieprivee', 's-crayons', 's-analyse', 's-echec'].includes(screen);

/**
 * Met deux parties voisines dans cet ordre. Celle qui a le focus ne bouge pas : elle le perdrait, par exemple quand on tourne l'appareil (UX-09).
 * @param {Element} first
 * @param {Element} second
 * @param {Element | null} focused l'élément qui a le focus
 */
export function putFirst(first, second, focused) {
  if (first.contains(focused)) first.after(second); else second.before(first);
}
