# Suivi du jalon 0.4

Cette note garde le fil du jalon 0.4 d'une session à l'autre
([TAC-001 à TAC-005](../specs/14_taches_longues.md)). Elle est supprimée avec le dernier lot.

## Objectif

Progresser d'un dessin à l'autre : s'échauffer, se passer peu à peu des aides, garder ses dessins finis.
Les exigences sont dans [Progression](../application/progression.md).

## Étapes

Un lot est une pull request. Chaque lot met à jour les spécifications, les notes de version et cette
note, puis passe `npm run check`.

| Lot | Sujet | Exigences | État |
| --- | ----- | --------- | ---- |
| 1 | Spécifier le jalon | FON-001, FON-009, FON-010, TAC-001 | En relecture |
| 2 | Échauffement | ETA-06 | En relecture |
| 3 | Moins d'aides au fil des leçons | ETA-05, ETA-20 | En relecture |
| 4 | Garder un dessin, sans rien montrer | DON-09, DON-10 | En relecture |
| 5 | Écran « Mes dessins » | SUI-01, SUI-04, SUI-12, SUI-13 | En relecture |
| 6 | Enregistrer une copie de ses dessins | EXP-01, EXP-02, EXP-05, EXP-06, EXP-09 | En relecture |
| 7 | Rouvrir une copie | EXP-04, EXP-05, EXP-08 | En relecture |
| 8 | Version 0.4.0 | ACC-14, ARC-02, essais ci-dessous | À faire |

Les lots 2 et 3 sont indépendants. Les lots 4 à 7 se suivent : rien ne se voit ni ne s'enregistre avant le lot 5.

Ces pull requests sont empilées sur celles de la 0.3 et restent en brouillon jusqu'à la publication de
la 0.3.0.

## Essais à faire à la main

Sans photo ni nom dans cette note :

1. Faire l'échauffement aux quatre âges : la consigne suffit, et il tient en une minute environ (ETA-06).
2. Finir trois leçons : la proposition arrive au bon moment et se comprend (ETA-05).
3. Sur un téléphone, photographier un dessin sur papier, l'ajouter, fermer l'application, le revoir
   sans réseau, puis l'effacer (SUI-01, SUI-04, SUI-13).
4. Sur un téléphone Android puis un iPhone, enregistrer une copie, retrouver le fichier, puis le rouvrir sur un autre appareil (EXP-02, EXP-04).
   Sur un Mac, vérifier que Safari garde le .zip entier.

## Décisions

1. L'échauffement est replié sur l'écran du dessin à atteindre, plutôt que sur un écran de plus à passer.
2. Les aides ne diminuent jamais toutes seules : l'application propose l'expérience suivante.
3. La galerie garde des dessins finis. Le projet en cours reste unique.
4. « Avant/après » compare le modèle et le dessin ; l'ordre des dates montre les progrès.
5. Les dessins ont leur propre base : rien ne change dans celle du projet gardé.
6. L'âge et l'expérience ne sont pas gardés avec un dessin : rien ne s'en sert.
7. L'export et l'import sont dans la 0.4 : sans eux, changer d'appareil ferait perdre les dessins. La copie contient tous les dessins ;
   en choisir quelques-uns attendra un besoin.

## Problèmes rencontrés

- `gallery.js` répète une vingtaine de lignes de `store.js` (ouvrir la base, une transaction). Les réunir changerait un fichier de la 0.3 encore
  en relecture : à faire après sa fusion.
