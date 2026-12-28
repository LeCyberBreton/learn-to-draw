# Méthode de dessin

[Spécifications](specifications.md) › Méthode de dessin

Ce fichier décrit les traits, le rendu final et les étapes de la leçon dans la version 0.2. Les
gris, les tons et le banc d'images sont dans
[Préparation et analyse de l'image](analyse_image.md), avec le sens des états, les données
personnelles et les cas d'abus.

## Pourquoi

En 0.1, même une personne qui recopie chaque étape sans erreur obtient un dessin où la scène ne se
reconnaît plus. Le flou efface les petits éléments, les couleurs de même clarté se confondent, il
n'y a pas de vrai noir, et la leçon s'arrête aux premières ombres sans montrer le résultat visé.

La version 0.2 montre dès le début un rendu final proche de la photo, puis y mène par des
sous-étapes courtes. Chacune dit quoi ajouter, où, et comment vérifier.

## Récits

- En tant que personne qui dessine, je veux voir le dessin à atteindre afin de rester motivée.
- En tant que débutant, je veux des sous-étapes détaillées afin de savoir exactement quoi ajouter.
- En tant que personne vite perdue dans les détails, je veux une seule case à l'écran afin de
  savoir quoi dessiner maintenant.

## Traits (ANA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ANA-12 | Trouver les limites des surfaces (révise IMG-02). | Les limites viennent de la couleur et de la texture : deux couleurs de même clarté sont séparées, et un feuillage dense donne quelques surfaces, pas une nuée de petits traits. | Prévu 0.2 |
| ANA-13 | Classer les limites sur deux niveaux. | Les grandes masses d'abord, puis les surfaces voisines à l'intérieur. Le second niveau garde toutes les limites du premier ; augmenter « Détails » n'en retire jamais. | Prévu 0.2 |
| ANA-18 | Trouver les bords droits. | Les bords longs et droits (toit, mur, poteau) sont repérés à part et tracés droits. | Prévu 0.2 |
| ANA-19 | Suivre l'encrage d'un dessin. | Avec « Dessin » (PRJ-19), l'étape 2 suit d'abord les lignes sombres et fines d'origine, puis les limites entre deux aplats de couleur sans ligne noire. Elle remplace les bords droits d'ANA-18. | Prévu 0.2 |

## Rendu final (IMG)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| IMG-11 | Montrer le dessin à atteindre. | Un rendu au crayon, nuancé et proche de la photo, s'affiche avant la première étape, puis à côté de chaque sous-étape ; sur un petit écran, un bouton l'agrandit. Il est calculé sur l'appareil, sans IA. Pour les enfants, il est en couleurs, comme leur dernière étape. | Prévu 0.2 |
| IMG-12 | Le présenter comme un modèle. | Le texte dit que c'est un modèle à viser, pas le résultat promis, au ton de l'âge. | Prévu 0.2 |

## Étapes et sous-étapes (ETA)

Pour les ados, les adultes et les seniors, cinq étapes s'ajoutent sur la même feuille. Avec cinq
tons, elles comptent douze sous-étapes :

| Sous-étape | La personne | Contrôle avant de continuer |
| ---------- | ----------- | --------------------------- |
| 1a. Grille | Trace la grille, très léger | Le nombre de cases est juste. |
| 1b. Grandes masses | Trace les limites des plus grandes surfaces | Chaque ligne coupe la grille au bon endroit. |
| 1c. Surfaces voisines | Sépare les éléments qui se touchent | Chaque élément a sa propre forme. |
| 2. Bords droits | Ajoute toits, murs, poteaux, case par case | Les objets construits se reconnaissent. |
| 3a. Gris clair | Couvre tout, sauf les parties blanches | Les blancs du papier sont préservés. |
| 3b. Gris moyen | Repasse sur tout ce qui est moyen ou foncé | Trois tons se distinguent. |
| 3c. Gris foncé | Repasse sur les parties foncées | Les éléments voisins se détachent. |
| 3d. Noirs | Appuie dans les creux les plus sombres | Le point le plus noir est au bon endroit. |
| 4a. Ombres | Découpe les ombres en petites touches | Yeux plissés, le dessin ressemble au modèle. |
| 4b. Lumières | Ouvre les reflets à la gomme | Les points clairs sont au bon endroit. |
| 5a. Textures | Suggère feuilles, herbe ou poils par de petits traits | La texture suit la forme, sans tout copier. |
| 5b. Nuances | Adoucit les passages entre les tons | Le dessin se compare au rendu final. |

L'étape 3 a une sous-étape par ton, sauf le blanc du papier : quatre pour 5 tons, trois pour
4 tons, deux pour 3 tons (NIV-06, NIV-13).

Avec « Dessin » (PRJ-19), l'étape 2 devient « Traits du dessin » : la personne suit les lignes
d'origine, puis les limites entre les couleurs, et vérifie que les lignes se rejoignent comme sur
le modèle. Les autres étapes ne changent pas.

Les enfants gardent trois étapes, avec moins de sous-étapes : les grandes formes (grille, grandes
masses), les traits (surfaces voisines, bords droits), puis les couleurs.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-07 | Construire le dessin par couches (révise ETA-01). | L'ordre et le nombre d'étapes et de sous-étapes suivent l'âge et le nombre de tons, comme ci-dessus ; chaque sous-étape s'ajoute au même dessin. | Prévu 0.2 |
| ETA-08 | Détailler chaque sous-étape (révise ETA-02). | Chacune a son image, une consigne et un contrôle, aux quatre tons. Le contrôle est un conseil : il ne bloque pas la suite. | Prévu 0.2 |
| ETA-09 | Montrer ce qui est nouveau. | Aux étapes de tracé, les traits à ajouter ressortent des traits déjà posés par leur couleur et leur épaisseur. | Prévu 0.2 |
| ETA-10 | Situer la personne. | « Étape 3 sur 5, sous-étape 2 sur 4 » est affiché et annoncé (ACC-08). La durée conseillée selon l'âge vaut pour une sous-étape. | Prévu 0.2 |
| ETA-11 | Pouvoir s'arrêter. | Dès la fin de l'étape 3, où le dessin se tient seul, « Terminer ici » mène à l'écran de fin, avec un encouragement. | Prévu 0.2 |

L'affichage d'office de la grille (NIV-05) devient : à toutes les étapes pour « Jamais ou
presque », aux étapes 1 et 2 pour « Un peu », à la première seulement pour « À l'aise ».

## Case par case (ETA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-12 | Travailler une case à la fois. | La case choisie remplit l'écran, ses voisines restent visibles en pâle. Elle couvre sa part exacte de l'image. On change de case avec des boutons, au doigt ou au clavier (ACC-05). Le mode est facultatif à chaque étape, et proposé d'office à l'étape 2. | Prévu 0.2 |
| ETA-13 | Donner des points de passage. | Des repères montrent où les traits principaux coupent les bords de la case ; deux cases voisines ont les mêmes repères sur leur bord commun. | Prévu 0.2 |
| ETA-14 | Aider dans les cases chargées. | Une case chargée reçoit une sous-grille de 2 × 2. La taille minimale de NIV-10 vaut pour la case entière, pas pour la sous-grille. | Prévu 0.2 |
| ETA-15 | Suivre l'avancement. | La personne marque une case comme faite ; « n cases sur N » est affiché en texte et gardé pendant la leçon, sans être enregistré. | Prévu 0.2 |
| ETA-16 | Retrouver les petits éléments. | Une case ouverte est analysée de nouveau sur la photo d'origine, gardée en mémoire vive seulement (ANA-01) : un élément trop petit à l'échelle de la page y redevient lisible. | Prévu 0.2 |

## Mesure de la fidélité (TST)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| TST-05 | Mesurer les contours conservés. | Sur le banc d'images, un test calcule la part des contours de l'image présents dans les tons à tracer (fin de l'étape 3), pour « Photo » et pour « Dessin », avec un détecteur indépendant du code de l'application. Cette part ne baisse pas d'une version à l'autre sans explication dans la pull request. | Prévu 0.2 |

Le rendu final n'est pas mesuré : il reprend en partie les gris de la photo, donc son résultat
serait toujours bon. La mesure suppose aussi une copie parfaite : seul un essai sur papier dit ce
qu'obtient un débutant.

## Limites connues

- Une foule ou un fond très chargé donne trop de traits, surtout avec « Dessin » : le conseil est
  de recadrer sur une partie (CPX-03).
- Une petite image, d'environ 320 pixels de large, garde des traits parasites.

## Hors périmètre

- Reconnaître automatiquement une photo ou un dessin (PRJ-19).
- Entourer son sujet à l'écran pour simplifier le fond.
- Traiter les visages à part : les yeux et la bouche passent par la case agrandie (ETA-16).
- Photographier son dessin pour le comparer (IMG-10).
