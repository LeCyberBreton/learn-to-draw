# Méthode de dessin

[Spécifications](specifications.md) › Méthode de dessin

Ce fichier décrit les traits, le dessin cible et les étapes de la leçon dans la version 0.2. Les
gris, les tons et le banc d'images sont dans
[Préparation et analyse de l'image](analyse_image.md), avec le sens des états, les données
personnelles et les cas d'abus.

## Pourquoi

En 0.1, même une personne qui recopie chaque étape sans erreur obtient un dessin où la scène ne se
reconnaît plus. Le flou efface les petits éléments, les couleurs de même clarté se confondent, il
n'y a pas de vrai noir, et la leçon s'arrête aux premières ombres sans montrer le résultat visé.

La version 0.2 construit le dessin par couches, vers un résultat visible dès le début. Un dessin
plus fidèle demande plus de traits : la personne peut donc travailler une case à la fois et
s'arrêter plus tôt.

## Récits

- En tant que personne qui dessine, je veux voir le dessin à atteindre afin de savoir où je vais.
- En tant que débutant, je veux vérifier chaque étape afin de corriger avant d'ajouter des détails.
- En tant que personne vite perdue dans les détails, je veux une seule case à l'écran afin de
  savoir quoi dessiner maintenant.

## Traits (ANA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ANA-12 | Trouver les contours utiles (révise IMG-02). | Deux couleurs de même clarté donnent un contour ; les textures fines sont atténuées sans effacer les bords nets. | Prévu 0.2 |
| ANA-13 | Classer les traits. | Les silhouettes, longues et marquées, ont un trait appuyé ; les détails ont un trait léger. Augmenter « Détails » ne retire jamais de trait. | Prévu 0.2 |

## Dessin cible (IMG)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| IMG-11 | Montrer le dessin à atteindre. | Avant la première étape, la cible s'affiche à côté de la photo et la personne choisit le niveau de détail. Un bouton la montre ensuite à chaque étape. Elle réunit exactement les tons, les traits et les accents des étapes ; pour les enfants, leurs tons et leurs traits. | Prévu 0.2 |

## Étapes (ETA)

Pour les ados, les adultes et les seniors :

| Étape | L'écran montre | La personne | Contrôle avant de continuer |
| ----- | -------------- | ----------- | --------------------------- |
| 1. Masses | 3 tons, formes simples | Trace la grille et place les grandes taches, très léger | Les masses touchent les bons bords de case. |
| 2. Silhouettes | Les traits longs | Trace le contour du sujet | De loin, le sujet se reconnaît. |
| 3. Détails | Les traits légers | Recopie case par case, du sujet vers le fond | Chaque trait entre dans la case et en sort au bon endroit. |
| 4. Valeurs | Les tons numérotés (NIV-06) | Ombre du plus clair au plus foncé | Yeux plissés, le dessin et la cible ont les mêmes taches. |
| 5. Accents | Les noirs les plus forts et les reflets | Appuie les noirs, ouvre les lumières à la gomme | Le plus noir et le plus clair sont au bon endroit. |
| 6. Comparaison | La photo, la cible et les points à vérifier | Corrige deux ou trois écarts, pas plus | Fin de la leçon. |

Les enfants gardent trois étapes : les grandes formes, les contours avec quelques détails, puis
les couleurs. Chacune a aussi son contrôle.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-07 | Construire le dessin par couches (révise ETA-01). | L'ordre et le nombre d'étapes suivent l'âge, comme ci-dessus ; chaque étape s'ajoute au même dessin. Les enfants ont trois étapes. | Prévu 0.2 |
| ETA-08 | Contrôler chaque étape (révise ETA-02). | Chaque étape a une consigne et un contrôle, aux quatre tons. Le contrôle est un conseil : il ne bloque pas la suite. | Prévu 0.2 |
| ETA-09 | Poser les accents. | L'étape montre les noirs les plus forts et les reflets, tirés de l'image ; sur une image sans contraste, elle le dit au lieu d'en inventer. | Prévu 0.2 |
| ETA-10 | Comparer à l'œil. | La dernière étape montre la photo, la cible et une courte liste de points à vérifier. Rien n'est photographié, mesuré ni noté. | Prévu 0.2 |
| ETA-11 | Pouvoir s'arrêter. | Dès la fin de l'étape 2, « Terminer ici » mène à l'écran de fin, avec un encouragement. | Prévu 0.2 |

La grille n'a plus d'étape à part : elle se trace au début de la première. Son affichage d'office
(NIV-05) devient : à toutes les étapes pour « Jamais ou presque », aux étapes 1 à 3 pour « Un peu »,
à la première seulement pour « À l'aise ».

## Case par case (ETA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-12 | Travailler une case à la fois. | La case choisie remplit l'écran, ses voisines restent visibles en pâle. Elle couvre sa part exacte de l'image. On change de case avec des boutons, au doigt ou au clavier (ACC-05). Le mode est facultatif, proposé d'office à l'étape « Détails ». | Prévu 0.2 |
| ETA-13 | Donner des points de passage. | Des repères montrent où les traits principaux coupent les bords de la case ; deux cases voisines ont les mêmes repères sur leur bord commun. | Prévu 0.2 |
| ETA-14 | Aider dans les cases chargées. | Une case chargée reçoit une sous-grille de 2 × 2. La taille minimale de NIV-10 vaut pour la case entière, pas pour la sous-grille. | Prévu 0.2 |
| ETA-15 | Suivre l'avancement. | La personne marque une case comme faite ; « n cases sur N » est affiché en texte et gardé pendant la leçon, sans être enregistré. | Prévu 0.2 |

## Mesure de la fidélité (TST)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| TST-05 | Mesurer les contours conservés. | Sur le banc d'images, un test calcule la part des contours de l'image présents dans la cible, avec un détecteur indépendant du code de l'application. Cette part ne baisse pas d'une version à l'autre sans explication dans la pull request. | Prévu 0.2 |

La mesure suppose une copie parfaite : seul un essai sur papier dit ce qu'obtient un débutant.

## Hors périmètre

- Choisir son sujet à l'écran pour simplifier le fond.
- Remplacer le feuillage ou le pelage par une consigne de texture.
- Photographier son dessin pour le comparer (IMG-10).
