# Zones de dessin

[Spécifications](specifications.md) › Zones de dessin

Ce fichier décrit comment la version 0.3 partage une image chargée en zones, et comment la leçon
avance zone par zone. Les pauses et la reprise sont dans [Séance de dessin](seance.md), avec le
sens des états, les données personnelles et les cas d'abus communs.

## Pourquoi

Une image chargée peut donner 63 cases à un adulte sur une A4. Le mode case par case aide à dessiner
chacune, mais la fin paraît loin. Une zone regroupe quelques cases voisines : la personne termine une
partie du dessin, voit le résultat, puis passe à la suivante.

**Une zone est un groupe de cases entières.** Ses bords suivent la grille déjà tracée sur la feuille :
on sait où elle commence et finit, et les traits se raccordent par les points de passage (ETA-13).
Un contour autour de chaque sujet a été écarté : sans reconnaître les objets (PRI-02), il serait
parfois faux, et difficile à reporter sur le papier. Le défaut de ce choix est qu'un bord peut couper
un visage : la personne peut donc déplacer une case d'une zone à l'autre (PRJ-08).

## Récits

- En tant que personne qui dessine une image chargée, je veux avancer par parties afin de voir des
  progrès sans attendre la fin.
- En tant que personne qui dessine un portrait, je veux garder tout le visage dans la même zone afin
  de le dessiner d'un seul coup.
- En tant que personne pressée, je veux savoir combien de temps prend une zone afin de choisir quand
  m'arrêter.

## Quand les zones sont proposées

Les zones sont proposées quand l'image est « Chargé » ou « Très chargé » (CPX-02), au parcours en
cinq étapes, si la grille a au moins 12 cases. On peut toujours les refuser. Dans les autres cas,
dont le parcours court, l'image d'exemple et une leçon sans score (ANA-07), la leçon reste celle
d'aujourd'hui.

## Calculer les zones (ZON)

| Réglage | Ado | Adulte | Senior |
| ------- | --- | ------ | ------ |
| Nombre de zones proposées (ZON-02, ZON-03) | 4 à 6 | 4 à 8 | 4 à 6 |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ZON-01 | Partager toute l'image. | Chaque case est dans une zone et une seule. Une zone proposée est d'un seul morceau : ses cases se touchent par un côté. Un test le vérifie sur toutes les tailles de grille. | Prévu 0.3 |
| ZON-02 | Suivre l'image. | Les bords passent de préférence là où l'image change, pour ne pas couper une surface. Une image « Très chargé » a au moins autant de zones que la même grille « Chargé ». | Prévu 0.3 |
| ZON-03 | Limiter le nombre de zones. | Le nombre proposé reste dans le tableau. | Prévu 0.3 |
| ZON-04 | Aucune zone minuscule. | Une zone proposée a au moins 3 cases. | Prévu 0.3 |
| ZON-05 | Proposer un ordre. | Les zones sont numérotées du centre vers les bords ; à distance égale, la plus grande d'abord, puis dans le sens de la lecture. | À confirmer 0.3 |
| ZON-06 | Avoir une solution de secours. | Si le calcul ne respecte pas ZON-01 à ZON-04, ou si une zone prend plus de la moitié des cases, l'image est partagée en blocs de cases de tailles proches. | Prévu 0.3 |
| ZON-09 | Donner toujours les mêmes zones. | La même image, la même grille et le même âge donnent les mêmes zones, dans le même ordre (ANA-04). Changer de feuille avant la leçon refait la grille, donc les zones. | Prévu 0.3 |

Une zone a environ 9 cases si l'image est « Chargé », 7 si elle est « Très chargé », dans les limites du
tableau. Sur les plus petites grilles, de 12 à 16 cases, la solution de secours sert souvent : il y a peu de façons
d'y placer quatre zones de 3 cases.

Ces nombres sont des valeurs initiales, regroupées selon ANA-08, sauf ceux du tableau, réglés avec les
autres choix de l'âge. Les zones sont mesurées sur le banc d'images, dont S05, l'affiche chargée. Le calcul est décrit dans
[Architecture](architecture.md#les-zones-zonesjs).

## Choisir et modifier les zones (PRJ, ZON, ACC)

L'écran « Zones » vient après le rendu final, avant la première sous-étape.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PRJ-07 | Montrer les zones proposées. | L'écran montre l'image, sa grille et les zones numérotées. « Garder ces zones » les accepte telles quelles ; « Sans zones » ouvre la leçon habituelle. | Prévu 0.3 |
| PRJ-08 | Modifier les zones case par case. | La personne choisit une case, puis la zone voisine où la mettre, au doigt, avec des boutons ou au clavier (ACC-05). Une zone est voisine si elle touche la case par un côté ; un appui ailleurs choisit une autre case. Une zone vidée disparaît et les numéros se suivent. « Annuler » défait le dernier changement ; « Revenir aux zones proposées » les défait tous. L'écran reste ouvert aux changements depuis la leçon, sauf pour les cases d'une zone commencée ; aucune case n'y entre non plus. | Prévu 0.3 |
| ZON-07 | Rendre les zones lisibles. | Le bord d'une zone est un trait double, clair et foncé, visible sur toute image. Son numéro est dans une pastille, avec un contraste de 4,5:1 au moins, et 7:1 pour les seniors. | Prévu 0.3 |
| ZON-08 | Nommer une zone, si on le veut. | Une zone s'appelle « Zone 1 » d'office. La personne choisit un nom dans une courte liste (visage, personnage, animal, objet, décor, ciel, sol) ou en écrit un, de 30 caractères au plus. L'application ne devine pas ce que la zone contient (PRI-02). | Prévu 0.3 |
| ACC-09 | Dire les zones en texte. | Une liste donne le numéro, le nom, chaque case, comme « B2, B3, C2 », et l'état de chaque zone. Un changement est annoncé aux lecteurs d'écran. | Prévu 0.3 |
| ACC-12 | Ne rien dire par la couleur seule. | L'état d'une zone a une icône et un mot, en plus de sa couleur. | Prévu 0.3 |

Après un changement fait par la personne, une zone peut être en deux morceaux ou avoir moins de 3
cases : c'est son choix, l'application ne l'empêche pas.

## Leçon par zone (PRJ, UX, ZON)

| Partie | Étapes | Où |
| ------ | ------ | -- |
| Placer | Étape 1 : grille, repères, formes | Toute l'image, pour que les proportions soient justes |
| Avancer | Étapes 2 à 4 : traits importants, ombres, affiner | Une zone à la fois, de la première à la dernière |
| Réunir | Étape 5 : nuancer | Toute l'image, pour fondre les bords des zones et accorder les gris |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PRJ-10 | Placer, avancer par zone, puis réunir. | La leçon suit le tableau. Chaque sous-étape garde son image, ses explications et son contrôle (ETA-08). Après la dernière zone, un texte invite à reculer et à comparer l'ensemble, en tête de l'étape 5. | À confirmer 0.3 |
| PRJ-09 | Suivre l'état des zones et choisir la suivante. | Chaque zone est « À faire », « En cours » ou « Faite ». À la fin d'une zone, la suivante est proposée ; la personne peut en choisir une autre, ou revenir sur une zone faite, depuis l'écran « Zones ». Une zone laissée en route se rouvre à la même sous-étape ; une zone faite le reste. « Retour » repasse par les zones traversées. | Prévu 0.3 |
| ZON-10 | Montrer la zone en cours. | L'image se cadre sur la zone, dans le même sens et avec la même grille ; le reste est estompé. « Recentrer » ramène à la zone, et « − » montre toute l'image. Il n'y a pas de grille propre à la zone. Le mode case par case (ETA-12) reste disponible : « Case suivante » et « Fait : n cases sur N » portent sur les cases de la zone. Les flèches peuvent en sortir ; le texte le dit alors. | Prévu 0.3 |
| UX-06 | Situer la personne. | L'étape, la sous-étape et la zone, comme « Zone 3 sur 7 », sont toujours affichées et annoncées (ETA-10, ACC-08). | Prévu 0.3 |

Avec des zones :

- « Terminer ici » (ETA-11) est proposé à la fin de chaque zone, puis à l'étape 5 ;
- le nombre de tons (NIV-13) vaut pour toutes les zones, et ne change plus dès que la première ombre d'une
  zone est ouverte, pour garder les mêmes gris partout ; il se choisit donc au plus tard à la carte des ombres ;
- accepter les zones pendant la leçon compte ce qui est déjà dessiné sur toute l'image : chaque zone reprend à la
  sous-étape en cours, et aucune n'est à refaire. Les refuser continue la même sous-étape sur toute l'image ;
- la durée conseillée d'une sous-étape vaut pour toute l'image : dans une zone, la durée de la zone la remplace (MIN-01).

## Durée par zone (MIN, CPX)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| CPX-04 | Mesurer la difficulté d'une zone. | Les mesures du score (CPX-01), limitées à la zone, donnent un facteur de 0,5 pour une zone très calme à 2 pour une zone très chargée, et de 1 au milieu du score. Il suit chaque case déplacée. Il sert à la durée seulement, et n'est jamais montré (CPX-07). | À confirmer 0.3 |
| MIN-01 | Annoncer un temps réaliste. | « Environ N minutes » accompagne chaque zone : durée d'une sous-étape à cet âge × nombre de sous-étapes de la zone × part des cases de l'image × facteur de CPX-04, arrondi aux 5 minutes supérieures. Il est dans la liste de l'écran « Zones » et dans la leçon, où il vaut pour toute la zone, même commencée. Il suit une case déplacée, l'âge et le nombre de tons. Si la mesure échoue, rien n'est annoncé. Rien n'est annoncé aux seniors (SEN-02). | À confirmer 0.3 |

Exemple : pour un adulte, une zone de 10 cases sur 60, avec 7 sous-étapes de 10 minutes et un facteur
de 1,5, donne 17 minutes et demie, annoncées « environ 20 minutes ».

## Données personnelles

Les cases, les noms et les états des zones restent en mémoire pendant la leçon. Ils ne sont enregistrés
qu'avec le projet, à la demande : voir
[le registre des traitements](specifications.md#8-données-personnelles). Un nom écrit par la personne peut être un
prénom : il ne quitte pas l'appareil et s'efface avec le projet.

## Cas d'abus

- SI un nom de zone contient du code, ALORS LE système DOIT l'afficher comme un simple texte.
- SI un nom dépasse 30 caractères, ALORS LE système DOIT refuser les suivants.
- SI des zones gardées ne couvrent pas exactement la grille, ALORS LE système DOIT les ignorer et
  proposer de nouvelles zones, sans perdre le reste du projet. Il en va de même si la zone en cours est incohérente.

## Hors périmètre

- Des zones aux contours libres, ou qui coupent une case.
- Couper une zone en deux ou en réunir deux d'un seul geste.
- Reconnaître les objets, ou proposer un nom d'après l'image.
- Régler « Détails » zone par zone : un trait changerait en passant d'une zone à l'autre.
- Des zones pour le parcours court.

## Questions ouvertes

Aucune. Finir une zone avant la suivante peut créer des écarts de gris sur le papier : un essai sur
papier confirme ou corrige l'ordre des parties (PRJ-10) et celui des zones (ZON-05), dans le lot
concerné de la [note de suivi](../plans/jalon-0-3.md).
