# Suivi du jalon 0.3

Cette note garde le fil du jalon 0.3 d'une session à l'autre
([TAC-001 à TAC-005](../specs/14_taches_longues.md)). Elle est supprimée avec le lot 12.

## Objectif

Tenir sur la durée d'un dessin : ne pas perdre sa leçon, faire des pauses, reprendre un autre jour, et
avancer zone par zone sur une image chargée. Les exigences sont dans
[Séance de dessin](../application/seance.md) et [Zones de dessin](../application/zones.md).

## Étapes

Un lot est une pull request. Chaque lot met à jour les spécifications, les notes de version et
cette note, puis passe `npm run check`.

| Lot | Sujet | Exigences | État |
| --- | ----- | --------- | ---- |
| 1 | Spécifier le jalon | FON-001, FON-009, FON-010, TAC-001 | En relecture |
| 2 | Ne plus quitter par erreur | UX-03 | En relecture |
| 3 | Garder l'écran allumé | PRJ-16 | En relecture |
| 4 | Pauses et chronomètre | MIN-02 à MIN-06, SEN-02 | En relecture |
| 5 | Garder un projet | SUI-02, SUI-08, DON-01, DON-02, DON-04, DON-06 à DON-08 | En relecture |
| 6 | Reprendre un projet | PRJ-15, UX-02, UX-08, NIV-12 | En relecture |
| 7 | Calculer les zones | ZON-01 à ZON-06, ZON-09 | En relecture |
| 8 | Écran « Zones » | PRJ-07, PRJ-08, ZON-07, ZON-08, ACC-09, ACC-12 | En relecture |
| 9 | Leçon par zone | PRJ-09, PRJ-10, UX-06, ZON-10 | En relecture |
| 10 | Durée par zone | MIN-01, CPX-04 | En relecture |
| 11 | Miroir | IMG-07 | En relecture |
| 12 | Version 0.3.0 | ACC-14, ARC-02, essais ci-dessous | À faire |

Les lots 2, 3, 4 et 11 sont indépendants. Les lots 5 et 6 se suivent, comme les lots 7 à 10. TST-04
vaut pour tous les lots.

Rien n'est fusionné avant la publication de la 0.2.0 : d'ici là, les pull requests restent en
brouillon. Le suivi de la 0.2 est dans [sa propre note](jalon-0-2.md).

Le lot 5 commence à enregistrer : la même pull request change PHO-04, ANA-01, le registre des données
et l'écran « Vie privée » (PRV-05). Rien ne s'en voit avant le lot 6, qui ajoute « Reprendre » à l'accueil :
les deux sont à fusionner l'un après l'autre.

Les lots 7 et 8 ne changent rien à l'écran : c'est le lot 9 qui montre l'écran « Zones ». Ses notes de version valent pour les trois lots, à fusionner
l'un après l'autre.

## Essais à faire à la main

Avant la 0.3.0, sans photo ni nom dans cette note :

1. Sur Android puis sur iPhone, dans le navigateur et depuis l'icône : le retour du système ne ferme
   pas la leçon (UX-03), même avec plusieurs retours de suite sans toucher la page, et l'écran reste allumé pendant dix minutes (PRJ-16).
2. Garder un projet, fermer l'application, couper le réseau, reprendre : même place, mêmes traits,
   mêmes cases faites (PRJ-15). Ouvrir une case avec de petits détails (DON-06).
3. Effacer le projet, puis vérifier que l'accueil ne propose plus rien (SUI-08).
4. Avec TalkBack puis VoiceOver : déplacer une case d'une zone à l'autre et suivre une zone (ACC-14).
5. Sur papier, dessiner une image chargée par zones : les gris s'accordent d'une zone à l'autre, et les
   durées annoncées sont réalistes (PRJ-10, MIN-01).
6. Dessiner assez longtemps pour que la pause soit proposée : le message se voit sans gêner. Faire une
   pause, laisser l'écran s'éteindre, puis reprendre au même endroit (MIN-03, MIN-04).
7. Avec « Miroir », comparer le modèle et son dessin vu dans un vrai miroir : on comprend à quoi il sert, sans dessiner dans ce
   sens (IMG-07).

## Décisions

1. La 0.3 contient les pauses, la reprise, les zones et le miroir. La comparaison du dessin, la mesure
   et les espaces négatifs viennent plus tard.
2. Une zone est un groupe de cases entières, modifiable case par case (PRJ-08).
3. Un seul projet est gardé, photo comprise, sur l'appareil et seulement à la demande (SUI-02).
4. Les lots sont codés avant la publication de la 0.2.0, et fusionnés après.
5. Une fois le projet gardé à la demande, l'avancement se met à jour tout seul : sinon, une fermeture
   ferait perdre ce qui a été fait depuis (SUI-02, UX-08).
6. Les zones servent aux étapes 2 à 4. L'étape 5 porte sur toute l'image, pour accorder les gris (PRJ-10).
7. Le parcours court n'a pas de zones : ses cases sont déjà peu nombreuses.
8. Seule la partie dessinée est gardée, pas la photo d'origine (DON-06). Après une reprise, on ne revient
   donc ni au recadrage, ni à la feuille : la page et la grille sont fixées.
9. Changer de niveau garde aussi le détail des traits d'une leçon commencée (NIV-12).
10. À l'accueil, « Réglages » passe dans l'en-tête quand « Reprendre » est là, pour rester à quatre boutons (SEN-06).
11. Les zones se calculent sur la clarté, la couleur, la texture et la place des cases, sans chercher d'objet (PRI-02).
12. Un appui sur une zone voisine y met la case choisie ; ensuite, plus aucune case n'est choisie, pour en prendre une autre sans la ramener par erreur (PRJ-08).
13. Accepter les zones en cours de leçon ne fait rien refaire : chaque zone reprend à la sous-étape en cours. Les refuser continue sur toute l'image (PRJ-08).
14. À l'étape 2, une zone s'ouvre case par case, comme toute l'image (ETA-12) : les petits éléments ne se voient que là (ETA-16).
15. Le nombre de tons se fige à la première ombre d'une zone, et le reste même si l'on revient en arrière (NIV-13).
16. Un score de 50 sur 100 laisse la durée telle quelle ; 0 la divise par deux, 100 la double (CPX-04). Les zones d'une image
    chargée durent donc souvent plus que les mêmes sous-étapes sur toute l'image. L'essai sur papier dira si c'est juste.
17. La durée est celle de la zone entière, pas du temps qui reste : un compte à rebours presserait (MIN-01).
18. Dans le miroir, les numéros des lignes restent à gauche : seules les colonnes changent de côté, et tout reste lisible (IMG-07).

## Problèmes rencontrés

Aucun essai n'est fait. Points à vérifier en route :

- Le maintien de l'écran allumé a eu un défaut dans les applications installées sur iPhone, noté corrigé
  depuis : à essayer sur un vrai appareil, avec le mode économie d'énergie aussi (lot 3).
- Un navigateur peut ignorer le retour préparé par une page que la personne n'a pas encore touchée. Le lot 2
  n'ajoute donc rien à l'historique pendant un retour ; à confirmer sur de vrais appareils.
- Si l'écran s'éteint pendant qu'on dessine, faute de maintien (PRJ-16), ce temps ne compte pas : la pause
  est alors proposée plus tard (lot 4).
- Un navigateur peut effacer les données d'un site peu utilisé, même après DON-04 (lot 5).
- Une nouvelle version de l'application peut changer un peu les traits d'un projet repris : la grille, les
  zones et les cases faites ne changent pas (lot 6).
