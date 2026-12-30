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
sous-étapes courtes. Chacune montre peu de traits, dit quoi ajouter, pourquoi, quoi faire si ça
coince et comment vérifier. Les textes conviennent de 7 à 80 ans.

## Récits

- En tant que personne qui dessine, je veux voir le dessin à atteindre afin de rester motivée.
- En tant que débutant, je veux des sous-étapes détaillées afin de savoir exactement quoi ajouter.
- En tant que personne vite perdue dans les détails, je veux une seule case à l'écran afin de
  savoir quoi dessiner maintenant.

- En tant que senior débutant, je veux un parcours court qui me vouvoie afin de commencer sans
  me sentir dépassé.

## Traits (ANA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ANA-12 | Trouver les limites des surfaces (révise IMG-02). | Les limites viennent de la couleur et de la texture : deux couleurs de même clarté sont séparées, et un feuillage dense donne quelques surfaces, pas une nuée de petits traits. Une image chargée ne dépasse pas une longueur de traits fixée pour chaque niveau de « Détails ». | Fait 0.1.18 |
| ANA-13 | Classer les limites sur deux niveaux. | Les grandes masses d'abord, puis les surfaces voisines à l'intérieur. Le second niveau garde toutes les limites du premier ; augmenter « Détails » n'en retire jamais. | Fait 0.1.18 |
| ANA-18 | Trouver les bords droits. | Les bords longs et droits (toit, mur, poteau) sont repérés à part et tracés droits. Une limite de surface qui suit un de ces bords se pose dessus. Dans une texture, un bord doit ressortir pour compter. | Fait 0.1.18 |
| ANA-19 | Suivre l'encrage d'un dessin. | Avec « Dessin » (PRJ-19), l'étape 2 suit d'abord les lignes sombres et fines d'origine, puis les limites entre deux aplats de couleur sans ligne noire. Elle remplace les bords droits d'ANA-18. Les petits traits d'encrage attendent l'étape 4. Une limite qui longe une ligne d'encre n'est pas tracée deux fois (ANA-21). « Détails » vaut aussi pour l'encrage. Le parcours court montre l'encrage à l'étape des traits, sans ses petits traits. | Fait 0.1.21 |
| ANA-21 | Retirer les traits inutiles. | Avant le réglage « Détails » : une limite sans contraste visible est retirée, deux traits à moins de 3 mm sur la feuille n'en font qu'un, les petites dentelures sont lissées. Avec « Photo », les traits courts et isolés sont retirés aussi ; la case agrandie les retrouve (ETA-16). | Fait 0.1.18 |
| ANA-22 | Ajouter des repères de construction. | Des points marquent les endroits où l'enveloppe des grandes masses coupe la grille ; des lignes droites les relient. Pour les trois étapes, ces points sont numérotés, dans l'ordre où les relier. Une carte des ombres entoure en pointillé les parties sombres : le gris foncé et plus. Ces repères ont leur propre couleur et ne font pas partie du dessin final. | Fait 0.1.20 |

## Rendu final (IMG)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| IMG-11 | Montrer le dessin à atteindre. | Un rendu au crayon, nuancé et proche de la photo, s'affiche avant la première étape, puis à côté de chaque sous-étape ; sur un petit écran, un bouton l'agrandit. Il est calculé sur l'appareil, sans IA. Pour les enfants, il est en couleurs, comme leur dernière étape. | Fait 0.1.19 |
| IMG-12 | Le présenter comme un modèle. | Le texte dit que c'est un modèle à viser, pas le résultat promis, au ton de l'âge. | Fait 0.1.19 |
| IMG-13 | Finir en ajoutant du crayon. | Avec « Photo », les gris des étapes 3 et 4 sont un peu plus clairs que le rendu final. Après l'étape 4, au plus 5 % de la page reste à éclaircir à la gomme ; à 5e, l'image en demande au plus 5 %, les écarts de 9 sur 100 et plus. Un test mesure les deux sur le banc d'images, sauf S02 et S04, aux textures plus fines que la plus petite tache à tracer (ANA-11). Un écart de clarté de moins de 5 sur 100 ne compte pas : il se voit à peine. La mesure se fait avec 3, 4 et 5 tons. | Fait 0.1.34 |
| IMG-14 | Montrer un rendu faisable. | Avec « Photo », le rendu final n'a aucun détail plus fin qu'un trait de crayon, environ 0,7 mm sur la feuille choisie : un point devient une tache de cette largeur, et un test le mesure. | Fait 0.1.19 |

## Étapes et sous-étapes (ETA)

Pour les ados, les adultes et les seniors, cinq étapes s'ajoutent sur la même feuille. Avec cinq
tons, elles comptent quinze sous-étapes pour une photo et douze pour un dessin (PRJ-19) :

| Sous-étape | La personne | Contrôle avant de continuer |
| ---------- | ----------- | --------------------------- |
| 1a. Grille | Trace la grille, très léger | Les cases ont toutes la même taille. |
| 1b. Repères et enveloppe | Pose les points sur la grille, puis les relie par des lignes droites | Chaque point est sur la bonne ligne de la grille. |
| 1c. Formes | Arrondit l'enveloppe et sépare les éléments qui se touchent | Chaque élément a sa propre forme. |
| 2. Traits importants | Ajoute les bords droits utiles, du plus long au plus court | On devine déjà le sujet. |
| 3a. Carte des ombres | Entoure en pointillé les parties sombres | Yeux plissés, les mêmes parties ressortent. |
| 3b. Gris clair | Couvre tout, sauf les parties blanches | Les blancs du papier sont préservés. |
| 3c. Gris moyen | Repasse sur tout ce qui est moyen ou foncé | Trois tons se distinguent. |
| 3d. Gris foncé | Repasse à l'intérieur de la carte des ombres | Les éléments voisins se détachent. |
| 3e. Noirs | Appuie dans les creux les plus sombres | Le noir reste rare. |
| 4. Affiner | Découpe les ombres, ouvre les lumières à la gomme, ajoute les petits traits | De loin, le dessin ressemble au modèle. |
| 5a. Fondre (photo) | Efface la marche entre deux gris d'une même forme, sans franchir son bord | On ne voit plus où un gris s'arrête. |
| 5b. Modeler (photo) | Fonce les grandes zones de la carte d'aide, en couches légères | De loin, le côté clair et le côté sombre se voient. |
| 5c. Petites ombres (photo) | Pose les taches violettes de 2 mm et plus, à la mine arrondie | Yeux plissés, chaque forme se reconnaît. |
| 5d. Petits traits (photo) | Ajoute les traits violets plus fins, à la mine taillée, une case à la fois | Les petits traits suivent la forme. |
| 5e. Lumières et accents (photo) | Ouvre les lumières orange à la gomme, puis pose les derniers noirs | Le regard va d'abord vers le sujet. |
| 5a. Textures (dessin) | Suggère feuilles, herbe ou poils par de petits traits | La texture suit la forme, sans tout copier. |
| 5b. Nuances (dessin) | Adoucit les passages entre les tons | Le dessin se compare au rendu final. |

L'étape 3 a la carte des ombres, puis une sous-étape par ton, sauf le blanc du papier : cinq
sous-étapes pour 5 tons, quatre pour 4 tons, trois pour 3 tons (NIV-06, NIV-13). Avec une photo, la leçon
compte donc quinze, quatorze ou treize sous-étapes.

Avec « Dessin » (PRJ-19), l'étape 2 suit l'encrage principal, puis les limites entre les couleurs,
et l'étape 4 ajoute les petits traits d'encrage (ANA-19). L'étape 5 garde
deux sous-étapes.

Avec « Photo », l'étape 5 va des tons au rendu final en cinq paliers, du plus grand au plus petit.
Chacun demande un seul geste, avec un seul outil, sauf le dernier : la gomme, puis le crayon. Ce qui est
posé à un palier ne disparaît pas au suivant. Dans un feuillage, les derniers détails se suggèrent : personne ne
doit recopier chaque feuille.

Les enfants gardent trois étapes, avec moins de sous-étapes : les grandes formes (la grille, les
points numérotés à relier, le tour), les traits, puis les couleurs (les claires, les foncées) : six
sous-étapes en tout.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-07 | Construire le dessin par couches (révise ETA-01). | L'ordre et le nombre d'étapes et de sous-étapes suivent l'âge, le type d'image et le nombre de tons, comme ci-dessus ; chaque sous-étape s'ajoute au même dessin ; de 5b à 5d, un test vérifie que rien de posé ne disparaît. | Fait 0.1.20, dessin 0.1.21, étape 5 d'une photo 0.1.34 |
| ETA-08 | Détailler chaque sous-étape (révise ETA-02). | Chacune a son image, ses explications (ETA-17) et un contrôle, aux quatre tons. Le contrôle est un conseil : il ne bloque pas la suite. | Fait 0.1.20 |
| ETA-09 | Montrer ce qui est nouveau. | Aux étapes de tracé, les traits à ajouter ressortent des traits déjà posés par leur couleur et leur épaisseur : violets et épais, contre gris et fins. Les repères, qui ne restent pas, sont bleus (ANA-22). | Fait 0.1.20 |
| ETA-10 | Situer la personne. | « Étape 3 sur 5, sous-étape 2 sur 5 » est affiché et annoncé (ACC-08). La durée conseillée selon l'âge vaut pour une sous-étape. | Fait 0.1.20 |
| ETA-11 | Pouvoir s'arrêter. | Dès la fin de l'étape 3, où le dessin se tient seul, puis après chaque sous-étape, « Terminer ici » mène à l'écran de fin, avec un encouragement. | Fait 0.1.20 |
| ETA-19 | Accompagner les derniers paliers d'une photo. | Avant 5a, un exercice facultatif propose un petit dégradé dans la marge. À partir de 5b, une carte d'aide montre ce que le palier ajoute : à 5b, en bleu où foncer et en orange où éclaircir à la gomme, par grandes zones ; de 5c à 5e, en violet où foncer et, à 5e, en orange les lumières à ouvrir, sur le dessin d'avant en pâle. Un motif et une légende doublent les couleurs. « Carte d'aide » la cache pour voir le résultat. Pour 5d, le mode case par case (ETA-12) s'ouvre d'office. | Fait 0.1.34 |
| ETA-18 | Laisser un senior choisir le parcours court. | Un senior peut suivre les trois étapes des enfants, avec des textes écrits pour lui, qui le vouvoient. Le choix se fait sur l'écran de niveau et dans les réglages. Ce parcours a trois tons, et son rendu final est en couleurs. | Fait 0.1.20 |

L'affichage d'office de la grille (NIV-05) est : à toutes les étapes pour « Jamais ou
presque », aux étapes 1 et 2 pour « Un peu », à la première seulement pour « À l'aise ».

## Explications (ETA, ERR)

Chaque sous-étape affiche quatre textes, toujours dans le même ordre. Exemple pour la carte des
ombres, au ton de l'adulte :

| Texte | Rôle | Exemple |
| ----- | ---- | ------- |
| Le geste | Une seule action, avec un petit schéma | Entourez en pointillé les parties sombres. |
| « Pourquoi ? » | Une phrase, pour comprendre et pas seulement recopier | Vous saurez où foncer avant de prendre un risque. |
| « Si ça coince » | Le problème le plus fréquent et sa réparation | Vous hésitez ? Plissez les yeux : les détails disparaissent, les ombres restent. |
| Le contrôle | Une question avant de continuer | Les mêmes parties ressortent-elles, yeux plissés ? |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-17 | Expliquer sans charger l'écran. | Seul le geste est ouvert d'office ; chaque autre texte s'ouvre d'un appui. Un réglage « Tout afficher » les ouvre tous et reste gardé sur l'appareil. Pour les enfants, un mot difficile est remplacé, pas expliqué. | Fait 0.1.20 |
| ERR-01 | Prévoir les erreurs courantes. | « Si ça coince » donne de un à trois conseils par sous-étape ; un test parcourt toutes les sous-étapes de tous les parcours. | Fait 0.1.20 |
| ERR-02 | Des conseils courts. | Un conseil décrit le problème, puis la réparation, en 160 caractères au plus ; un test les compte. | Fait 0.1.20 |
| ERR-03 | Un conseil à la fois. | « Si ça coince » ouvre le premier conseil ; un bouton montre les autres, avec leur nombre. | Fait 0.1.20 |
| ERR-04 | Des conseils aux quatre tons. | Enfants et ados sont tutoyés, adultes et seniors vouvoyés ; pour les seniors, le texte rappelle qu'on peut se tromper et recommencer. | Fait 0.1.20 |

## Case par case (ETA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-12 | Travailler une case à la fois. | La case choisie remplit le cadre de l'image, avec un bord de ses voisines, en pâle. Elle couvre sa part exacte de l'image, et le petit rendu final montre le même endroit. On change de case avec des boutons, d'un appui sur une voisine, d'un doigt de côté ou avec les flèches du clavier (ACC-05). Le mode est facultatif à chaque sous-étape ; il s'ouvre d'office à l'étape 2 et à la sous-étape 5d, jusqu'à ce que la personne l'ouvre ou le ferme elle-même. | Fait 0.1.29 |
| ETA-13 | Donner des points de passage. | Aux sous-étapes de tracé (1c, l'étape 2, « Affiner » d'un dessin, le tour des formes et les traits du parcours court), des points bleus montrent où les traits de la page coupent les bords de la case ; deux cases voisines ont les mêmes sur leur bord commun. Un trait qui longe le bord est marqué à ses deux bouts. | Fait 0.1.29 |
| ETA-14 | Aider dans les cases chargées. | Une case chargée, selon la mesure du score (CPX-01), reçoit une sous-grille de 2 × 2 en pointillé, et un texte dit comment s'en servir. La taille minimale de NIV-10 vaut pour la case entière, pas pour la sous-grille. | Fait 0.1.29 |
| ETA-15 | Suivre l'avancement. | La personne marque une case comme faite, à chaque sous-étape ; « Fait : n cases sur N » est affiché en texte et gardé pendant la leçon ; il n'est enregistré qu'avec un projet gardé à la demande ([SUI-02](seance.md#garder-un-projet-sui-don), Prévu 0.3). « Case suivante » mène à la prochaine case qui n'est pas faite. | Fait 0.1.29 |
| ETA-16 | Retrouver les petits éléments. | Une case ouverte est analysée de nouveau sur la photo d'origine, gardée en mémoire vive seulement (ANA-01) : un élément trop petit à l'échelle de la page y redevient lisible. Ses nouveaux traits se montrent à l'étape 2 d'une photo, à l'étape 4 d'un dessin, et aux traits du parcours court. Les traits, les grandes taches et les gris de la page n'y changent pas. En attendant, ou si la photo ne peut pas être relue, la case vient de l'image de travail. | Fait 0.1.29 |

## Mesure de la fidélité (TST)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| TST-05 | Mesurer les contours conservés. | Sur le banc d'images, un test calcule la part des contours de l'image présents dans les traits et les tons à tracer (fin de l'étape 4), pour « Photo » et pour « Dessin », avec un détecteur indépendant du code de l'application, et la longueur totale des traits à tracer. La part conservée ne baisse pas d'une version à l'autre sans explication dans la pull request. « Dessin » se mesure sur S05 et S15. | Fait 0.1.21 |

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
