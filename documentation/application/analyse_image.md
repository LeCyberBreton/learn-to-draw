# Préparation et analyse de l'image

[Spécifications](specifications.md) › Préparation et analyse de l'image

Ce fichier décrit ce que la version 0.2 ajoute entre le choix de la photo et la leçon : le
recadrage, l'analyse, les tons de gris et le score de complexité. Les écrans, l'accessibilité et
les exigences techniques de la même version sont dans [Interface et qualité](interface.md) ; les
traits et les étapes sont dans [Méthode de dessin](methode_dessin.md).

## Pourquoi

La version 0.1 réussit sur un sujet net et un fond calme. Sur une image chargée, les contours se
mélangent, trois tons écrasent tout, et la personne ne sait pas par où commencer. La version 0.2
laisse choisir la partie à dessiner, mesure si l'image est trop chargée, et le dit avec un conseil.

## Récits

- En tant que personne qui dessine, je veux garder seulement une partie de ma photo afin de
  dessiner un sujet à ma portée.
- En tant que débutant, je veux savoir avant de commencer si mon image est trop chargée afin de
  ne pas me décourager.
- En tant que personne qui dessine au crayon, je veux savoir quel gris poser et avec quel crayon
  afin de rendre les ombres.

## Lecture des tableaux

**Prévu 0.2** : à livrer avec la version 0.2. **À confirmer 0.2** : à livrer aussi, mais le
chiffre est un objectif de départ, réglé après mesure. **Reporté** : après la 0.2. Les seuils et durées sont des valeurs
initiales, regroupées selon ANA-08.

## Import et feuille (PRJ)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PRJ-01 | Importer une image de l'appareil. | JPEG, PNG et WebP sont lus, orientation respectée ; une image de 24 mégapixels est acceptée et réduite (ANA-01). Étend PHO-01. | Fait 0.1.10 |
| PRJ-06 | Choisir la feuille. | A5, A4 et A3 sont proposés, A4 d'office. Orientation, colonnes, lignes et taille de case en centimètres sont calculées pour la feuille choisie, avec 1 cm de marge et des cases carrées (PHO-03, GRI-02). L'écran « Feuille », après le résultat, montre l'image avec sa grille, qui change avec la feuille. Un nouveau projet repart de l'A4. | Fait 0.1.28 |
| PRJ-19 | Dire si l'image est une photo ou un dessin. | À l'import, la personne choisit « Photo » (d'office) ou « Dessin », et le choix vaut pour tout le projet. L'application ne le devine pas : certains dessins ressemblent trop à des photos. « Dessin » change les traits des étapes 2 et 4 (ANA-19, ANA-21), les tons (ANA-20) et les paliers de l'étape 5 (ETA-07), rien d'autre. Le choix se fait sur l'écran photo ; un nouveau projet repart de « Photo », et l'image d'exemple en est toujours une. | Fait 0.1.21 |

## Recadrage (CAD)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| CAD-01 | Un écran de recadrage s'ouvre après chaque import (précise PHO-06). | L'analyse ne démarre qu'après « Valider le cadre » ou « Garder toute l'image ». La leçon s'ouvre ensuite. L'image d'exemple n'est pas un import : elle est analysée directement (PHO-02). | Fait 0.1.11 |
| CAD-02 | Le cadre se déplace et se redimensionne. | Il reste toujours dans l'image et au-dessus d'une taille minimale : un dixième du grand côté de la photo, et 100 pixels au moins (PERF-08). Ses quatre poignées suivent ACC-06, même autour d'un petit cadre. Deux doigts ou des boutons agrandissent l'image sous le cadre, qui reste visible en entier et se resserre s'il déborde ; « Réinitialiser » rétablit le cadre plein et libre ; l'image reste tournée (CAD-04). | Fait 0.1.11 |
| CAD-03 | Des rapports sont proposés. | Libre, feuille, carré, 3:2 et 2:1, dans les deux sens. « Feuille » convient aux trois formats de PRJ-06, qui ont le même rapport. Le cadre garde son rapport, au pixel près, quand il est déplacé, redimensionné ou resserré. Un rapport qui ne tient pas dans une photo petite ou très allongée n'est pas proposé. Pour les enfants, 3:2 et 2:1 se nomment « Allongé » et « Très allongé ». | Fait 0.1.13 |
| CAD-04 | Tourner par quarts de tour. | Deux boutons tournent l'image de 90° dans chaque sens et le cadre suit ; quatre rotations rendent le cadre de départ. Un texte dit de combien l'image est tournée (ACC-08), et la leçon s'ouvre sur l'image tournée, même gardée en entier. | Fait 0.1.13 |
| CAD-05 | Score approché pendant le recadrage. | Un score calculé sur une miniature s'affiche en moins de 300 ms, marqué « approximatif », à 10 points au plus du score complet sur le banc d'images. L'analyse complète le remplace. | Reporté |
| CAD-06 | Revenir au recadrage. | Depuis le résultat, « Recadrer », ou « Recadrer sur une partie » si l'image est chargée, rouvre l'image d'origine avec le cadre précédent, son format et son sens. Valider relance l'analyse ; « Retour » ramène au résultat. L'image d'exemple ne se recadre pas (CAD-01). | Fait 0.1.27 |

## Analyse (ANA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ANA-01 | Travailler sur une image réduite. | Le plus grand côté fait au plus 1 200 pixels, ou 1 600 si le petit côté de l'écran fait au moins 600 px (tablette, ordinateur). Une petite image n'est pas agrandie. L'image d'origine reste en mémoire vive tant que le projet est ouvert, pour CAD-06 et ETA-16. Elle n'est jamais enregistrée, et elle est libérée à l'import suivant ou à la fermeture ; un projet gardé à la demande n'en a qu'une copie réduite, limitée à la partie dessinée (PHO-04). | Fait 0.1.10 |
| ANA-02 | Garder l'interface disponible. | Le calcul se fait hors du fil principal ; défilement et boutons répondent pendant toute l'analyse. | Fait 0.1.15 |
| ANA-03 | Montrer l'avancement et pouvoir annuler. | Une barre avance au moins à chaque étape du calcul et ne recule pas ; les lecteurs d'écran l'annoncent (ACC-08) ; « Annuler » arrête en moins de 500 ms et revient à l'écran précédent, avec le même cadre ou la même feuille. | Fait 0.1.15 |
| ANA-04 | Donner toujours le même résultat. | Deux analyses de la même image avec les mêmes réglages sont identiques ; aucun tirage aléatoire. | Fait 0.1.14 |
| ANA-05 | Rester sans bibliothèque (NF-01). | Le traitement est fait de fonctions pures, testées sans navigateur. | Fait 0.1.14 |
| ANA-06 | Produire un résultat réutilisable. | Le résultat est un objet sérialisable avec un champ `schema`, les réglages utilisés, le score, les tons et les traits. | Fait 0.1.25 |
| ANA-07 | Ne jamais bloquer sur un échec. | Si l'analyse échoue, un message propose de recadrer, de changer d'image ou de suivre la leçon sans score ni conseil. Sans score, la grille est celle de l'âge, sur une A4. | Fait 0.1.15 |
| ANA-08 | Regrouper les réglages. | Seuils, poids et bornes sont dans un seul module, chacun expliqué par une ligne ; en changer un ne modifie aucun autre fichier du site. Une page locale, jamais publiée, compare le score à l'avis d'une personne sur ses photos, applique d'autres poids et bornes sans remesurer, et propose des bornes. | Fait 0.1.26 |
| ANA-09 | Préparer les gris. | Le mélange de gris s'adapte aux couleurs de l'image, sans échanger le clair et le foncé : deux couleurs de même clarté restent séparées (S14), comme la poire et le mur de l'image d'exemple. Un lissage atténue les textures et garde nets les bords nets. Les gris sont étirés entre les centiles 1 et 99 ; une image peu contrastée utilise toute l'étendue, une image uniforme ne provoque pas d'erreur. | Fait 0.1.14 |
| ANA-10 | Réduire l'image à quelques tons. | Les ombres sont éclaircies et le contraste local renforcé, puis chaque surface prend le ton de l'échelle (NIV-07) le plus proche de sa clarté ainsi préparée, et non un ton attribué par rang. Deux tons voisins sont séparés d'au moins 12 % de l'étendue ; les tons sont numérotés du plus clair au plus foncé. Le nombre suit NIV-06. « Les grandes formes » gardent les tons les plus représentatifs de l'image floutée, pour qu'un sujet de ton moyen ne se fonde pas dans le fond (IMG-01). | Fait 0.1.16 |
| ANA-11 | Retirer la poussière. | Une tache qui mesurerait moins de 3 mm sur la feuille choisie prend le ton de sa voisine : tout ce qui reste peut se tracer au crayon. Est retirée une tache qui tient dans un carré de moins de 3 mm de côté, ou qui couvre moins qu'un disque de 3 mm ; un trait fin et long reste. Vaut pour « Les grandes formes » et pour les valeurs. Les tons sont recalculés si la feuille change (PRJ-06). | Fait 0.1.16 |
| ANA-20 | Garder les tons d'un dessin. | Avec « Dessin » (PRJ-19), chaque surface prend le ton le plus proche de sa clarté réelle, sans éclaircir les ombres ni renforcer le contraste (ANA-10), et un aplat de couleur n'est jamais coupé en deux tons. La limite de 3 mm (ANA-11) reste. Cette clarté est celle des gris préparés (ANA-09), comme pour une photo : deux couleurs de même clarté restent séparées. | Fait 0.1.21 |
| ANA-15 | Être rapide sur l'appareil de référence (PLT-01). | Pour 1 200 pixels : score en moins de 3 secondes, puis chaque vue en moins d'une seconde. | À confirmer 0.2 |
| ANA-16 | Ménager la mémoire. | Au plus 8 tableaux de la taille de l'image de travail à la fois, soit 32 octets par pixel ; ils sont libérés après usage. | Fait 0.1.15 |
| ANA-17 | Ne pas recalculer. | Une vue déjà calculée est gardée tant que l'image et les réglages ne changent pas (IMG-06). | Fait 0.1.14 |

## Tons, grille et crayons (NIV)

| Réglage | Enfant | Ado | Adulte | Senior |
| ------- | ------ | --- | ------ | ------ |
| Tons de gris d'office (NIV-06) | 3 | 4 | 5 | 4 |
| Colonnes d'office (NIV-04) | 3 | 4 | 5 | 4 |
| Taille de case minimale (NIV-10) | 5 cm | 3 cm | 2,5 cm | 3 cm |
| Crayons conseillés (NIV-08) | HB | HB, 2B, 4B | H, HB, 2B, 4B, 6B | HB, 2B, 4B |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| NIV-06 | Le nombre de tons dépend de l'âge. | La vue a au plus le nombre de tons du tableau, et exactement ce nombre quand l'image en contient assez. Pour les enfants, les tons servent dans « Les grandes formes » : leur parcours garde trois étapes. | Fait 0.1.16 |
| NIV-07 | Une échelle de gris accompagne l'image. | Elle montre toujours autant de pastilles que de tons demandés, numérotées à partir de 1 et nommées en texte, aux sous-étapes où les tons servent : les ombres et l'affinage, ou « Le tour » des grandes formes pour les enfants. Chaque ton de l'image a le gris de sa pastille, et son numéro s'écrit sur chaque tache assez grande pour le contenir. | Fait 0.1.17 |
| NIV-08 | Un guide de crayons est disponible. | « Mes crayons » présente les sept duretés de 2H à 6B avec leur usage, marque celles conseillées à l'âge et dit quel crayon prendre pour chaque gris. Il s'ouvre depuis les réglages et depuis les étapes 3 à 5 de la [leçon](methode_dessin.md#étapes-et-sous-étapes-eta) ; le parcours en trois étapes, qui finit en couleurs, l'a seulement dans les réglages. Aux ombres, chaque sous-étape dit aussi quel crayon prendre. | Fait 0.1.24 |
| NIV-10 | La grille s'adapte. | Les colonnes partent de la valeur d'office et augmentent avec la complexité (CPX-05). La taille de case minimale l'emporte toujours, même s'il faut moins de colonnes que d'office : 2 colonnes pour un enfant sur une feuille A5 en hauteur. Seule exception : une image si allongée qu'une seule colonne donne encore des cases plus petites. | Fait 0.1.28 |
| NIV-13 | Le nombre de tons est réglable. | Aux étapes 3 et 4, un sélecteur propose 3, 4 ou 5 tons ; le choix vaut pour le projet en cours, et une nouvelle image reprend le nombre de l'âge. Il change le nombre de sous-étapes (ETA-07), et la leçon reste à la même place. Le parcours en trois étapes garde 3 tons (NIV-06). | Fait 0.1.17 |
| NIV-14 | Dessiner avec un seul crayon. | « J'ai un seul crayon » reformule les consignes en pression et en couches, pour 3, 4 et 5 tons, et aucun conseil ne demande un autre crayon ; le choix est gardé sur l'appareil. Les enfants, à qui un seul HB est conseillé, ont toujours cette version, sans le choix. | Fait 0.1.24 |
| NIV-15 | Ne citer aucune marque. | Seules les duretés sont nommées ; aucun lien commercial. | Fait 0.1.24 |

Les tons sont espacés également en clarté perçue (L\* de CIE Lab, de 0 pour le noir à 100 pour le
blanc). Chaque surface prend le ton le plus proche. Le gris à poser, celui de l'image et des pastilles,
est un peu plus clair que son ton, sauf le blanc du papier : il reste ensuite à foncer, pas à gommer
([IMG-13](methode_dessin.md#rendu-final-img)).

| Tons | Noms | Clarté des tons | Clarté des gris à poser |
| ---- | ---- | --------------- | ----------------------- |
| 3 | lumière, demi-teinte, ombre (enfant : clair, gris, foncé) | 95, 55, 15 | 95, 65, 25 |
| 4 | lumière, demi-teinte claire, demi-teinte foncée, ombre | 95, 68, 42, 15 | 95, 75, 48, 22 |
| 5 | lumière, gris clair, gris moyen, gris foncé, noir | 95, 75, 55, 35, 15 | 95, 80, 60, 40, 20 |

## Complexité (CPX)

Le score répond à une question : cette image est-elle trop chargée pour être dessinée telle
quelle ? Il combine cinq mesures : quantité de contours, variété des gris, nombre de surfaces
distinctes, finesse des textures et répartition des détails.

| Mesure | Ce qui est mesuré | Poids | Ne compte pas sous | Compte en entier à partir de |
| ------ | ----------------- | ----- | ------------------ | ---------------------------- |
| Contours | Part des points de contour | 30 | 1 % | 9 % |
| Variété des gris | Entropie des gris, en 16 classes | 15 | 1 bit | 3,8 bits |
| Surfaces | Nombre de surfaces d'un même ton, sur 5, qui couvrent environ 0,2 % de l'image ou plus | 20 | 5 | 60 |
| Textures | Écart moyen d'un point avec ses quatre voisins | 20 | 1 | 8 |
| Répartition | Part des cases chargées, sur 8 cases de grand côté | 15 | 10 % | 80 % |

Une surface ou une case proche de son seuil compte en partie : le score ne bascule pas d'une taille d'image à l'autre.

Poids et bornes sont dans `tuning.js` (ANA-08). La borne entre « Moyen » et « Chargé », qui décide du conseil de recadrer, est réglée sur
l'avis d'une personne sur 30 photos, avec la [page de calibrage locale](architecture.md#la-page-de-calibrage). Le reste garde ses valeurs initiales.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| CPX-01 | Calculer un score de 0 à 100. | Le score est un entier. La même image à 600 et à 2 400 pixels donne le même score à 3 points près. Les contours sont mesurés à taille fixe avec un seuil absolu, à part de la vue « Contours », dont le flou et les seuils varient avec l'image. | Fait 0.1.25 |
| CPX-02 | Classer l'image en quatre niveaux. | Simple (0 à 25), Moyen (26 à 40), Chargé (41 à 75), Très chargé (76 à 100), chacun avec un nom et une description, jamais une couleur seule. L'écran du résultat les montre (CPX-03). | Fait 0.1.32 |
| CPX-03 | Donner un conseil avant la leçon. | Après le calcul du score, l'écran du résultat montre le niveau et le conseil du tableau ci-dessous, au ton de l'âge, jamais le score (CPX-07). L'action par défaut est la première ; la personne peut toujours continuer. L'image d'exemple n'a pas le conseil de recadrer (CAD-01). | Fait 0.1.27 |
| CPX-05 | Affiner la grille. | Colonnes d'office + 0 (Simple), + 1 (Moyen), + 2 (Chargé et Très chargé), dans la limite de NIV-10. Le score est donc calculé avant la grille, sur la partie gardée en entier ; le reste de l'analyse suit le choix de la feuille. | Fait 0.1.28 |
| CPX-06 | Montrer où l'image est chargée. | Une vue teinte en gris les cases selon leur quantité de détails, avec une description en texte. | Reporté |
| CPX-07 | Ne jamais noter la personne. | Les textes parlent de l'image, jamais de la personne ; le score n'est pas présenté comme un résultat à battre. Les noms et les descriptions des niveaux n'ont aucun chiffre. | Fait 0.1.25 |

| Niveau | Conseil | Action par défaut | Autres actions |
| ------ | ------- | ----------------- | -------------- |
| Simple | Aucun | Continuer | Recadrer |
| Moyen | L'image se dessine bien telle quelle. Les cases seront un peu plus petites, si NIV-10 le permet (CPX-05). | Continuer | Recadrer |
| Chargé | L'image a beaucoup de détails : une partie sera plus facile. | Recadrer sur une partie | Continuer |
| Très chargé | La dessiner en entier serait décourageant : mieux vaut une partie. | Recadrer sur une partie | Continuer quand même |

« Autre photo » ramène au choix de l'image. Pour les enfants, aux deux derniers niveaux, ce bouton et le conseil proposent une image plus simple.

## Banc d'images de test

Les images sont dessinées par le code à partir d'une graine fixe : aucun fichier image n'est
versionné. Le tableau dit ce que l'analyse complète devra rendre ; ce que la leçon actuelle rend déjà est figé par des
empreintes et par la mesure des contours conservés
([Architecture](architecture.md#le-banc-dimages)). Les niveaux attendus et le score de chaque image
sont vérifiés aussi (CPX-01).

| Image | Contenu | Résultat attendu |
| ----- | ------- | ---------------- |
| S01 | Dégradé horizontal lisse | « Simple », aucun contour mesuré par le score |
| S02 | Damier de cases de 4 pixels | « Chargé » au moins : peu de tons et des cases trop petites pour compter comme surfaces |
| S03 | Trois disques de tons différents sur fond uni | « Simple », disques séparés du fond |
| S04 | Bruit | « Très chargé » |
| S05 | Affiche chargée : formes superposées, blocs de traits, dégradés | « Très chargé », conseil de recadrage |
| S11 | Images limites : blanche, noire, 1 × 1, 20:1 | Pas d'erreur, message utile |
| S12 | 24 mégapixels, dessinée au moment du test | Lue, réduite et analysée |
| S13 | Un quart de S05 | Score de S05 + 3 points au plus |
| S14 | Deux couleurs de même clarté, côte à côte | Deux gris différents (ANA-09) et un contour entre elles (ANA-12) |
| S15 | Dessin : aplats bordés de lignes noires fines, et deux aplats voisins sans ligne | Avec « Dessin », les lignes et la limite sans ligne sont suivies (ANA-19), un seul ton par aplat (ANA-20) |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| TST-03 | Versionner les résultats de référence. | Leurs empreintes sont dans `test/app/` et portent sur des résultats entiers (tons, score), pour être les mêmes sous Windows et en CI ; tout changement est expliqué dans la pull request. | Fait 0.1.25 |

Le calibrage du score sur de vraies photos se fait avec [une page locale](architecture.md#la-page-de-calibrage) de
`tools/`, jamais publiée : les images restent sur le poste, et le tableau exporté ne contient ni image ni nom de
fichier.

## Données personnelles

La version 0.2 n'envoie rien. Elle complète
[le registre des traitements](specifications.md#8-données-personnelles) ainsi :

| Donnée | Finalité | Base légale | Conservation | Lieu |
| ------ | -------- | ----------- | ------------ | ---- |
| Photo d'origine, et sa copie en morceaux compressés si elle est grande | Revenir au recadrage (CAD-06), analyser une case agrandie (ETA-16) | Aucune collecte : la photo ne quitte pas l'appareil | Tant que le projet est ouvert, jamais enregistrée (ANA-01) | Mémoire du navigateur |
| Image de travail, score, tons, traits, rendu final et cases faites | Construire la leçon | Aucune collecte : ils ne quittent pas l'appareil | Tant que le projet est ouvert ; l'image de travail, le score et les cases faites sont enregistrés seulement avec un projet gardé à la demande (SUI-02) | Mémoire du navigateur |
| Choix « J'ai un seul crayon » et lecture automatique | Adapter les consignes (NIV-14, VOI-05) | Aucune collecte : ces choix ne quittent pas l'appareil | Jusqu'à l'effacement des données du site | Stockage local du navigateur |
| Photos et avis de la page de calibrage | Régler le score (ANA-08) | Aucune collecte : ils ne quittent pas le poste | Jusqu'à la fermeture de la page ; le tableau exporté, sans image ni nom de fichier, reste où la personne l'enregistre | Mémoire du navigateur |
| Texte des consignes lues | Lire à voix haute (VOI-01) | Aucune collecte : la voix est locale (VOI-02) | Le temps de la lecture | Synthèse vocale de l'appareil |

## Cas d'abus

Ces cas complètent [ceux de l'application](specifications.md#9-cas-dabus) :

- SI une image est très grande, ALORS LE système DOIT la réduire à 1 200 pixels de côté, 1 600 sur
  tablette et ordinateur, avant l'analyse (ANA-01, qui remplace la limite de 900 pixels).
- SI une image épuise la mémoire ou a des dimensions extrêmes (1 × 1, 20:1), ALORS LE système DOIT
  afficher un message et rester utilisable (ANA-07, PERF-08).
- SI une analyse dure trop longtemps, ALORS LE système DOIT permettre de l'annuler (ANA-03).
- SI le fichier choisi contient du code, dans son contenu ou dans son nom, ALORS LE système DOIT le
  traiter comme une image ou le refuser, sans rien en insérer dans la page.
- SI un script tente d'envoyer une donnée vers un autre site, ALORS LE navigateur DOIT le refuser
  (PRV-01).
- SI une autre adresse que la page de calibrage et les modules du site est demandée au serveur local, ALORS LE serveur DOIT
  répondre 404 ; il n'est pas joignable depuis un autre appareil.
- SI le navigateur ne propose qu'une voix distante, ALORS LE système NE DOIT PAS lire le texte
  (VOI-02).
- SI un réglage enregistré est illisible, ALORS LE système DOIT l'ignorer et reprendre la valeur
  d'office.

## Hors périmètre

- Enregistrer un projet pour le reprendre plus tard.
- Imprimer (GRI-05), retourner l'image en miroir (IMG-07), comparer son dessin (IMG-10).
- Afficher le score pendant le recadrage (CAD-05) et la carte des endroits chargés (CPX-06).
- Tester l'affichage automatiquement dans un navigateur ([Interface et qualité](interface.md)).

## Questions ouvertes

Aucune. Les chiffres « À confirmer » se règlent par la mesure, dans le lot concerné de la
[note de suivi](../plans/jalon-0-2.md).
