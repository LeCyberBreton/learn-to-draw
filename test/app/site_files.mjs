// Lecture des fichiers du dépôt, partagée par les tests de l'application.
// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../..', import.meta.url));
export const site = join(root, 'site');

/** Lit un fichier texte, par son chemin depuis la racine du dépôt. */
export const read = p => readFileSync(join(root, p), 'utf8');

/** Tous les fichiers d'un dossier, sous-dossiers compris. */
export const files = dir => readdirSync(dir).flatMap(f => statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]);

/** Le chemin depuis un dossier, avec des « / » même sous Windows. */
export const nameFrom = (dir, f) => relative(dir, f).replaceAll(sep, '/');
