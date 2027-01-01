# Conventions de l'application

[Spécifications](specifications.md) › Conventions

Les règles de travail communes à tous les projets (commits, pull requests, confidentialité,
agents d'IA, réglages GitHub) sont dans [les specs du modèle](../specs/0_index.md). Ce fichier ne
garde que ce qui est propre à cette application.

## Où va quoi

| Sujet | Règle |
| ----- | ----- |
| Commits, signature, branches | [COM](../specs/6_commits.md) et [PR](../specs/7_pull_requests.md) |
| Données personnelles et valeurs fictives | [CONF](../specs/2_confidentialite.md) : prénoms `Martin` et `Jean`, aucune photo de personne réelle |
| Agents d'IA | [AGENTS.md](../../AGENTS.md) et [IA](../specs/10_agents_ia.md) |
| Contrôles avant fusion | `npm run check` ([CTL](../specs/11_controles.md)) |

## Versions

MAJEUR.MINEUR.CORRECTIF, étiquette `vMAJEUR.MINEUR.CORRECTIF`. La même version figure dans
`package.json`, dans `VERSION` de `site/sw.js` et dans `CHANGELOG.md` (un test le vérifie).
Les notes de version se rédigent au fil de l'eau sous « Non publié », pour la personne qui
utilise l'application, avec les codes d'exigence.

Un jalon (0.2, par exemple) est livré par petites pull requests. Chaque fusion publie le site :
rien d'inachevé n'est visible à l'écran. Une pull request qui change `site/` prend la version
0.1.x suivante ; la dernière du jalon passe à 0.2.0. Le jalon 0.3 suit la même règle, de 0.2.1 à
0.3.0 : une pull request préparée avant la 0.2.0 prend son numéro au moment de la fusion. Il en va de même
pour le jalon 0.4, de 0.3.1 à 0.4.0.

## Spécifications de l'application

Tout changement de comportement met à jour [les spécifications](specifications.md) dans la même
pull request : nouvelle exigence avec un nouveau code, ou critère modifié. Un code n'est
jamais réutilisé. Le dépôt décrit ce qui est livré, le jalon en cours et celui dont le
développement a commencé, pas le détail de la suite.

Une pull request qui change l'affichage dit quelles largeurs et quels âges ont été vérifiés à la
main (I18N-05, UX-09).

## Code

- Chaque fichier commence par la licence (`SPDX-License-Identifier: AGPL-3.0-only`) et une
  ligne `@file` qui dit son rôle ; chaque fonction exportée a un commentaire JSDoc.
- Commentaires et noms de fichiers en français ou en anglais simple ; textes de l'interface
  dans `site/js/texts/fr.js` seulement (I18N-01). Un test le vérifie. La page de calibrage, réservée au poste, garde ses
  textes avec elle.
- Aucun style en ligne : pas d'attribut `style`, pas de `element.style`. Un aspect qui change
  se fait par une classe ou un attribut (`data-age`, `aria-pressed`). Un test le vérifie, et la
  politique de sécurité les refuse.
- Le traitement d'image reste fait de fonctions pures dans `image.js`, `outlines.js`, `target.js`, `layers.js`, `guides.js`, `paint.js`, `cells.js`, `complexity.js`, `zones.js` et `analysis.js`, testées par `npm test`.
  Un long calcul y rend la main par morceaux (`…Steps`), pour l'avancement et l'annulation (ANA-03).
  Leurs seuils sont dans `tuning.js` seulement (ANA-08).
- Pas de nouvelle dépendance sans justification dans la pull request
  ([CHA](../specs/9_dependances.md)).

## Textes

- Enfants et ados : tutoiement, phrases courtes ; pour les enfants, deux phrases de 12 mots au plus
  (ENF-01). Adultes et seniors : vouvoiement.
- Chaque consigne dit quoi faire sur la feuille ; le « pourquoi » dit ce que la méthode
  corrige. Pas de jargon sans explication : un nouveau terme de dessin s'ajoute à `terms`, avec un
  mot pour chaque âge (NIV-09).
- Pour les seniors : aucune pression de temps, droit à l'erreur affiché.
- Typographie française : apostrophe typographique (’), espace avant « : ; ! ? », guillemets
  « ».

## Images

Aucune photo d'une personne réelle dans le dépôt, les tickets ou les pull requests. Pour les
tests et les captures, utiliser l'image d'exemple de l'application. Les icônes sont générées par
`npm run icons` à partir de `site/icons/icon.svg`, en 64 couleurs et sans métadonnées
([CONF-023](../specs/2_confidentialite.md#traces-du-poste-de-travail)).
