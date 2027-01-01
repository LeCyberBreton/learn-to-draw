# Notes de version

Tous les changements notables sont listés ici, du plus récent au plus ancien. Les versions
suivent MAJEUR.MINEUR.CORRECTIF, et chacune correspond à une étiquette `vMAJEUR.MINEUR.CORRECTIF`.
Les codes entre parenthèses renvoient aux [spécifications](documentation/application/specifications.md).

## [Non publié]

### Ajouté

- Le bouton ou le geste « retour » de l'appareil revient à l'écran d'avant, au lieu de quitter l'application. Pendant la leçon, il
  revient à la sous-étape précédente, puis au dessin à atteindre, sans fermer la photo ; une fenêtre ouverte se ferme d'abord (UX-03).
- L'écran reste allumé pendant la leçon. La veille normale revient hors de la leçon, ou après une heure sans toucher l'écran. Si le
  navigateur ne le permet pas, un conseil dit comment allonger la mise en veille (PRJ-16).
- Une pause est proposée après 10 minutes de dessin pour un enfant, 20 pour un ado ou un senior, 25 pour un adulte. « Continuer » la
  repousse. « Faire une pause », aussi dans les outils de la leçon, ouvre un écran calme ; « Reprendre » rend la leçon au même endroit
  (MIN-03 à MIN-06, SEN-02).
- Un chronomètre facultatif, dans les outils de la leçon, compte le temps passé à dessiner. Il reste caché tant qu'on ne le lance pas
  (MIN-02).
- « Reprendre plus tard », dans la leçon et sur l'écran de pause, garde un projet sur l'appareil, avec la partie dessinée de la photo.
  L'accueil propose alors « Reprendre » : la leçon rouvre à la même sous-étape, avec les mêmes cases faites, même sans connexion. Un
  seul projet est gardé, sans mot de passe ; il s'efface dans « Vie privée » ou à la fin du dessin (SUI-02, SUI-08, PRJ-15, UX-02, UX-08).
- Une image chargée est partagée en 4 à 8 zones, faites de cases entières. L'écran « Zones » permet de les garder, de les nommer, de
  déplacer une case d'une zone à l'autre, ou de s'en passer (PRJ-07, PRJ-08, ZON-01 à ZON-09).
- Avec des zones, on place d'abord toute l'image, puis on dessine une zone à la fois, des traits importants aux finitions : l'image se
  cadre sur elle et le reste est estompé. On finit par toute l'image. « Zones » permet d'en choisir une autre ou de revoir une zone
  faite, et « Terminer ici » vient à la fin de chacune (PRJ-09, PRJ-10, UX-06, ZON-10).
- Chaque zone annonce son temps, comme « Environ 20 minutes », selon sa taille, sa difficulté et l'âge. Rien n'est annoncé aux seniors
  (MIN-01, CPX-04, SEN-02).
- « Miroir » retourne le modèle gauche-droite, pour le comparer avec son dessin vu dans un vrai miroir. Chaque case garde son nom, même
  agrandie, à l'envers, case par case ou dans une zone. Un texte rappelle de ne pas dessiner dans ce sens, et le miroir s'éteint à la
  sous-étape suivante (IMG-07).
- Un échauffement facultatif, des lignes puis des ovales, se déplie sous le dessin à atteindre, avant la première étape (ETA-06).
- Après trois leçons terminées, l'écran de fin propose d'essayer avec moins d'aides. Rien ne change sans un appui, et la grille reste à
  un bouton. Le nombre de leçons terminées reste sur l'appareil (ETA-05, ETA-20).
- « Mes dessins », à l'accueil, garde les photos de ses dessins finis, avec leur date. Un dessin ajouté à la fin d'une leçon se revoit à
  côté de son modèle. Tout reste sur l'appareil, sans mot de passe, et chaque dessin s'efface un par un (SUI-01, SUI-04, SUI-12, SUI-13).
- « Copie de mes dessins » enregistre tous les dessins dans un fichier .zip, qui s'ouvre sur tout appareil. Rien n'est envoyé (EXP-01, EXP-02).
- « Ouvrir une copie » ajoute les dessins de ce fichier à ceux de l'appareil, sans rien remplacer ni ajouter deux fois (EXP-04, EXP-08).

### Modifié

- Changer d'âge ou d'expérience pendant une leçon ne fait plus choisir la photo de nouveau : le dessin commencé garde sa feuille, sa
  grille, ses gris et ses étapes, et un message le dit (NIV-12).
- « Reprendre plus tard » prend moins de mémoire avec une grande photo : elle n'est plus décodée en entier pendant la leçon (PERF-06, DON-06).

## [0.1.34] - 2026-12-30

### Modifié

- La fin de la leçon d'une photo avance un geste à la fois : fondre les gris, modeler, poser les petites ombres, ajouter les petits
  traits, puis ouvrir les lumières et poser les accents. Avant, presque tous les détails venaient d'un coup à « Préciser », et les petits
  traits des textures disparaissaient à la sous-étape suivante (ETA-07, IMG-13).
- « Carte d'aide » montre maintenant quoi ajouter jusqu'à la fin : en violet où foncer, en orange où éclaircir à la gomme. On la cache
  pour voir le résultat (ETA-19).

## [0.1.33] - 2026-12-29

### Modifié

- « Case par case » prend moins de mémoire avec une grande photo : environ un tiers de moins pendant la leçon, avec les mêmes détails dans la
  case (PERF-06, ETA-16).
- Quitter « Case par case », ouvrir une case et agrandir l'image répondent environ deux fois plus vite (PERF-04, PERF-05).

## [0.1.32] - 2026-12-29

### Modifié

- Le conseil de recadrer apparaît un peu plus tôt : une image est dite « Chargée » à partir de 41 sur 100, au lieu de 51 (CPX-02,
  CPX-03). La grille peut alors avoir une colonne de plus (CPX-05). Cette borne suit un avis donné sur 30 photos.

## [0.1.31] - 2026-12-29

### Modifié

- Ouvrir une grande photo et valider le cadre ne figent plus l'écran : la photo est réduite hors du fil principal (PERF-05).
- Ouvrir la leçon, passer à une autre étape et agrandir l'image répondent plus vite (PERF-05).
- L'analyse calcule les tons de gris presque deux fois plus vite, pour le même résultat (ANA-15).

### Ajouté

- Un test limite à 1 Mo les fichiers gardés dans le cache, sans compression (OFF-06).

## [0.1.30] - 2026-12-29

### Modifié

- Sur une tablette ou un téléphone couché, le recadrage, la feuille, le dessin à atteindre et la leçon montrent l'image à gauche, la
  consigne et les outils à droite. À partir de 768 pixels de large, l'image prend 60 % de la largeur (UX-09).
- L'image reste à l'écran pendant que la colonne de droite défile. Dans cette colonne, la consigne passe avant les outils.
- Le petit dessin à atteindre est en haut de la colonne de droite : l'image de l'étape est plus grande.

### Corrigé

- Pour les seniors, le texte des feuilles A5, A4 et A3 ne sort plus de son cadre sur un téléphone étroit.

## [0.1.29] - 2026-12-29

### Ajouté

- « Case par case » montre une seule case en grand, ses voisines en pâle (ETA-12). Le mode s'ouvre de lui-même aux traits
  importants et à « Préciser » ; un bouton l'ouvre ou le ferme à chaque étape. On change de case avec des boutons, au doigt ou au clavier.
- Des points bleus montrent où les traits coupent le bord de la case. La case voisine a les mêmes (ETA-13).
- Une case chargée est coupée en quatre par des pointillés (ETA-14).
- « Case faite » suit l'avancement, étape par étape, pendant la leçon (ETA-15).
- La case ouverte est relue sur la photo d'origine : des yeux ou une bouche, trop petits sur l'image entière, s'y dessinent (ETA-16).

## [0.1.28] - 2026-12-29

### Ajouté

- Un écran propose la feuille : A5, A4 ou A3, A4 d'office. Il montre l'image avec ses cases, leur nombre et leur taille (PRJ-06).
- La grille suit l'image : une ou deux colonnes de plus si elle a plus de détails (CPX-05), sans que les cases deviennent
  trop petites pour l'âge (NIV-10). Le conseil d'une image moyenne l'annonce.

### Modifié

- Le résultat et son conseil s'affichent plus tôt : le reste de l'analyse attend le choix de la feuille.
- Les cases peuvent être moins nombreuses qu'avant, par exemple 2 colonnes pour un enfant sur une feuille A5 en hauteur (NIV-10).
- Changer d'âge avant la leçon ramène à la feuille au lieu de demander une autre photo (NIV-03).

## [0.1.27] - 2026-12-29

### Ajouté

- Après l'analyse, un écran dit si l'image est simple, moyenne, chargée ou très chargée, et donne un conseil au ton de l'âge. Si elle est
  chargée, il propose d'abord de recadrer sur une partie ; on peut toujours continuer (CPX-03).
- « Recadrer » rouvre la photo avec le même cadre, son format et son sens, sans la choisir de nouveau (CAD-06).
- Les enfants sont invités à prendre une image simple, et l'écran rappelle qu'un adulte doit être d'accord (ENF-04).

### Modifié

- Sur l'écran du dessin à atteindre, « Retour » ramène au résultat de l'analyse, et non plus au choix de la photo.

## [0.1.26] - 2026-12-29

### Ajouté

- Pour le développement, `npm run calibrate` ouvre une page locale, jamais publiée. Elle compare le score à un avis donné sur
  ses propres photos, qui restent sur le poste, et propose des bornes (ANA-08). Rien ne change dans l'application.

## [0.1.25] - 2026-12-29

### Ajouté

- L'analyse mesure si l'image est chargée : un score de 0 à 100, et quatre niveaux, de « Simple » à « Très chargé »
  (CPX-01, CPX-02). Ils décrivent l'image, jamais la personne (CPX-07). Rien ne change encore à l'écran : le niveau et
  son conseil s'afficheront avant la leçon dans une prochaine version (CPX-03).

## [0.1.24] - 2026-12-29

### Ajouté

- « Mes crayons » dit quel crayon prendre pour chaque gris, et à quoi sert chaque dureté, de 2H à 6B. Le guide s'ouvre depuis
  les réglages et les étapes 3 à 5 de la leçon, sans citer de marque (NIV-08, NIV-15).
- Aux ombres, chaque sous-étape dit quel crayon prendre (NIV-08).
- « J'ai un seul crayon », dans ce guide, remplace le crayon à prendre par la pression et le nombre de couches. Le choix reste
  gardé sur l'appareil (NIV-14).

## [0.1.23] - 2026-12-29

### Ajouté

- « Écouter » lit à voix haute le geste, puis les autres textes ouverts de la sous-étape. La phrase lue est surlignée et
  soulignée (VOI-01, VOI-04).
- « Pause », « Reprendre », « Réécouter » et « Plus lentement » commandent la lecture. Elle s'arrête quand on change de
  sous-étape ou d'écran (VOI-03).
- « Lire chaque étape », dans les réglages, lit chaque nouvelle sous-étape sans toucher l'écran. L'écran de niveau le propose
  aussi aux enfants et aux seniors (VOI-05).
- Seule une voix française de l'appareil est utilisée. S'il n'y en a pas, une aide explique comment en ajouter une
  (VOI-02, VOI-06).

## [0.1.22] - 2026-12-29

### Ajouté

- L'image de chaque sous-étape et le dessin à atteindre s'agrandissent : avec deux doigts, un double appui, les boutons « + »,
  « − » et « Recentrer », ou le clavier. Des flèches la déplacent (UX-11).
- L'endroit agrandi reste le même d'une sous-étape à l'autre et sur le dessin à atteindre. Le nom de la case au centre, comme
  « C3 », est affiché, et les lettres de la grille restent visibles (UX-13).
- Une image agrandie montre plus de numéros de gris, sur les petites taches (NIV-07).

### Modifié

- L'application répond plus vite pendant la leçon : chaque image se prépare sans bloquer l'écran (PERF-05).
- La limite de poids du site, 300 Ko, porte sur les fichiers compressés, tels qu'ils sont envoyés (NF-02).

## [0.1.21] - 2026-12-29

### Ajouté

- Avant de choisir l'image, la personne dit si c'est une photo ou un dessin, comme un manga ou une BD. « Photo » est choisi
  d'office (PRJ-19).
- Avec « Dessin », l'étape 2 suit les lignes d'encre, puis les limites entre deux couleurs sans ligne. Les petits traits, comme
  ceux des yeux ou des mains, attendent l'étape 4 (ANA-19).
- Les gris d'un dessin suivent sa clarté, sans contraste ajouté, et une surface de couleur unie n'est jamais coupée en deux
  gris (ANA-20).
- La leçon d'un dessin a douze sous-étapes avec cinq gris : les textures, puis « Les nuances », mènent au dessin à atteindre
  (ETA-07).

## [0.1.20] - 2026-12-29

### Ajouté

- La leçon se construit par couches, sur la même feuille, en cinq étapes découpées en petites sous-étapes : quinze avec
  cinq gris, quatorze avec quatre, treize avec trois. Les enfants gardent trois étapes, en six sous-étapes (ETA-07).
- Des points bleus et des lignes droites aident à placer les grandes masses. Une carte en pointillé montre où sont les
  ombres (ANA-22).
- Les traits à ajouter ressortent en violet, plus épais que les traits déjà posés, en gris (ETA-09).
- Quatre paliers mènent des ombres au dessin à atteindre. Un petit exercice de dégradé les prépare, et une carte d'aide
  montre où foncer et où éclaircir à la gomme (ETA-19).
- « Pourquoi ? », « Si ça coince » et « Avant de continuer » s'ouvrent d'un appui, à chaque sous-étape. Dans les réglages,
  « Tout afficher » les ouvre tous (ETA-08, ETA-17, ERR-01 à ERR-04).
- La place dans la leçon est écrite : « Étape 3 sur 5, sous-étape 2 sur 5 » (ETA-10).
- « Terminer ici » permet de s'arrêter dès la fin des ombres (ETA-11).
- Un senior peut choisir un parcours court, en trois étapes et en couleurs (ETA-18).

### Modifié

- La durée conseillée vaut pour une sous-étape (ETA-10).
- D'office, la grille s'affiche à toutes les étapes pour « Jamais ou presque », aux deux premières pour « Un peu », et à la
  première pour « À l'aise » (NIV-05).
- L'astuce des débutants est remplacée par « Si ça coince », ouvert à tous (ERR-01).

## [0.1.19] - 2026-12-29

### Ajouté

- Avant la première étape, l'application montre le dessin à atteindre : la photo, comme dessinée au crayon. Pour les
  enfants, il est en couleurs (IMG-11). C'est un modèle à viser, pas un résultat promis (IMG-12).
- Ce dessin reste ensuite à côté de chaque étape. « Agrandir » l'ouvre en grand, avec la grille si elle est affichée (IMG-11).
- Il ne montre aucun détail plus fin qu'un trait de crayon sur la feuille (IMG-14).

### Modifié

- Les gris à poser sont un peu plus clairs, dans l'image comme dans l'échelle. Pour aller jusqu'au dessin à atteindre, il
  reste surtout à foncer, presque jamais à gommer (IMG-13).

## [0.1.18] - 2026-12-29

### Modifié

- Les contours suivent les surfaces de l'image, par leur couleur et leur texture. Deux couleurs aussi claires l'une que
  l'autre sont séparées, et un feuillage ne donne plus une nuée de petits traits (ANA-12).
- « Détails » va des grandes masses aux surfaces plus petites. L'augmenter ajoute des traits sans jamais en retirer, et le
  changement est presque immédiat (ANA-13, ANA-17).
- Les bords longs et droits, comme un toit ou un poteau, sont tracés droits (ANA-18).
- Deux traits très proches n'en font plus qu'un, les dentelures sont lissées, et les petits traits isolés disparaissent
  (ANA-21).

## [0.1.17] - 2026-12-29

### Ajouté

- À l'étape des ombres, une échelle montre les gris de l'image, numérotés et nommés du plus clair au plus foncé. Le même
  numéro est écrit sur les taches de l'image assez grandes (NIV-07).
- Pour les enfants, cette échelle accompagne « Les grandes formes », avec trois gris : clair, gris et foncé (NIV-07).
- Un choix de 3, 4 ou 5 gris à l'étape des ombres, gardé jusqu'à la photo suivante (NIV-13).

### Modifié

- Pour les enfants, « Les grandes formes » ont les gris de l'échelle, plus foncés qu'avant (NIV-07).

## [0.1.16] - 2026-12-29

### Modifié

- L'étape des ombres a 5 tons de gris pour les adultes, 4 pour les ados et les seniors, au lieu de 3. Le plus foncé
  est presque noir, et une image claire reste claire (NIV-06, ANA-10).
- Les ombres montrent plus de détails, et les petits écarts de gris ressortent mieux (ANA-10).
- Une tache de moins de 3 mm sur la feuille A4 disparaît dans sa voisine, dans les grandes formes et dans les ombres :
  tout ce qui reste peut se tracer au crayon (ANA-11).
- La consigne et l'exemple de cette étape suivent le nombre de tons (NIV-06).

## [0.1.15] - 2026-12-29

### Ajouté

- Avant la leçon, une barre montre l'avancement de l'analyse de l'image. « Annuler » l'arrête tout de suite et ramène
  à l'écran précédent, cadre compris (ANA-03).
- Si l'analyse échoue, un message propose de commencer la leçon quand même, de changer le cadre ou de choisir une
  autre photo (ANA-07).

### Modifié

- L'application ne se fige plus pendant les calculs, y compris quand le curseur « Détails » change : l'ancienne image
  reste affichée jusqu'à la nouvelle (ANA-02, PLT-02).

## [0.1.14] - 2026-12-29

### Modifié

- Deux couleurs aussi claires l'une que l'autre ne se confondent plus dans les formes, les contours et les valeurs :
  la poire de l'image d'exemple se détache du mur en entier (ANA-09).
- Une photo terne utilise toute l'étendue des gris, du noir au blanc (ANA-09).
- Les valeurs ont des bords plus nets (ANA-09).

### Ajouté

- Des tests lancent l'analyse sur des images dessinées par le code et signalent tout changement des tons ou des
  contours conservés. Rien ne change dans l'application (TST-03, TST-05).

## [0.1.13] - 2026-12-29

### Ajouté

- Le cadre de recadrage peut garder un format : feuille, carré, 3:2 ou 2:1, en largeur ou en hauteur. « Libre »
  permet toujours n'importe quel cadre (CAD-03).
- Deux boutons tournent la photo d'un quart de tour, à gauche ou à droite, et le cadre suit (CAD-04).

## [0.1.12] - 2026-12-29

### Modifié

- L'écran « Vie privée » dit que certains navigateurs peuvent envoyer un rapport d'erreur à Cloudflare,
  l'hébergeur, quand un fichier se charge mal. Ces rapports existaient déjà : Cloudflare les demande
  lui-même. Ils ne contiennent ni photo ni niveau (PRV-05).

## [0.1.11] - 2026-12-28

### Ajouté

- Après le choix d'une photo, un cadre permet de garder seulement la partie à dessiner, ou toute l'image
  (PHO-06, CAD-01). La partie gardée est relue dans la photo d'origine : elle reste nette.
- Le cadre se déplace et se redimensionne au doigt, à la souris, au clavier ou avec des boutons fléchés, pour
  le même résultat. Deux doigts, ou « + » et « − », agrandissent l'image sous le cadre ; « Réinitialiser »
  rétablit le cadre plein (CAD-02, ACC-05).


## [0.1.10] - 2026-12-28

### Ajouté

- Un message prévient pendant l'ouverture d'une grande photo (PRJ-01).
- Une photo trop grande pour l'appareil, trop petite, ou trop longue et étroite pour la grille est refusée
  avec un message au ton de l'âge, qui dit quoi faire (PERF-08).

### Modifié

- Les photos JPEG, PNG et WebP de 24 mégapixels sont réduites dès l'ouverture. La leçon est plus nette :
  1 200 pixels au plus grand côté sur téléphone, 1 600 sur tablette et ordinateur, au lieu de 900 (ANA-01).

## [0.1.9] - 2026-12-28

### Ajouté

- Un écran « Vie privée », ouvert depuis le choix du niveau et les réglages, dit ce qui est gardé, où, et
  comment tout effacer, au ton de l'âge. Il se lit hors connexion (PRV-05).
- Les réglages disent si l'application est prête hors connexion ; sinon, ils donnent le nombre de fichiers
  gardés. Ceux qui manquent sont alors téléchargés (OFF-02).
- Quand la connexion manque et que tout est gardé, le message « Hors connexion : tout fonctionne »
  s'affiche une fois par ouverture. Il reste jusqu'à sa fermeture pour les seniors (OFF-05).
- Des tests vérifient que chaque fichier du site s'ouvre réseau coupé, et qu'aucun lien ne mène hors de
  l'application (OFF-01, ENF-05).

## [0.1.8] - 2026-12-28

### Ajouté

- Un écran d'accueil propose « Nouveau projet » et « Réglages ». Il s'ouvre au lancement, et juste après
  le choix du niveau la première fois (UX-01).
- Un écran de réglages montre le niveau choisi et permet d'en changer. « Retour » ramène à l'écran
  d'où il a été ouvert, et à la même étape pendant une leçon (NIV-03).
- Chaque bouton principal a une icône à côté de son mot (ENF-02).

### Modifié

- Le bouton « Réglages » remplace « Niveau » dans l'en-tête (NIV-03).
- Le bandeau de mise à jour s'affiche à l'accueil au lieu de l'écran de la photo (OFF-04).
- Un écran a au plus quatre boutons principaux ; un test les compte (SEN-06).

## [0.1.7] - 2026-12-28

### Ajouté

- La leçon affiche « Étape 2 sur 4 » au-dessus du titre. Les lecteurs d'écran lisent ce titre à chaque
  changement d'étape ou d'écran (ACC-08).
- Les choix du niveau ont un vrai bouton radio : les flèches du clavier passent de l'un à l'autre
  (ACC-11).
- Des tests calculent les contrastes et les tailles depuis la CSS (ACC-06, ACC-07).

### Modifié

- Pour les seniors, les couleurs sont plus foncées (contraste de 7:1), aucun texte ne descend sous la
  taille normale et les exemples dessinés sont plus grands (ACC-07, SEN-01).
- Les bords des choix et des boutons de la leçon sont plus visibles à tout âge (ACC-07).
- Les lettres et les numéros de la grille ont la taille du texte, et ses traits restent visibles sur
  une image foncée (SEN-01, ACC-07).
- Une taille de texte plus grande, réglée dans le navigateur, est respectée (SEN-01).
- Sur un petit écran, l'en-tête défile avec la page au lieu de la couvrir (UX-12).

### Corrigé

- L'en-tête ne dépasse plus de l'écran sur les petits téléphones, ni avec un zoom de 200 % (UX-12).
- Les boutons « Niveau » et « Installer » ont la taille des autres boutons, et deux boutons voisins
  sont à 8 px au moins (ACC-06).
- Le bouton « Choisir une photo » montre le contour de focus au clavier (ACC-11).

## [0.1.6] - 2026-12-28

### Ajouté

- Pour les adultes et les seniors, chaque terme de dessin (grille, proportions, enveloppe, grandes
  formes, contours, valeurs ou tons) est expliqué en une phrase à l'étape où il apparaît (SEN-03).

### Modifié

- L'écran de niveau, la note de vie privée et l'aide d'installation vouvoient les adultes et les
  seniors, dès que l'âge est choisi (NIV-04).
- Pour les enfants, chaque consigne a au plus deux phrases, de 12 mots au plus (ENF-01).
- Chaque âge a ses mots de dessin : les enfants lisent « cases » et « traits », les seniors « tons »
  (NIV-09). Aucun texte ne compare la personne aux autres (ENF-03).
- Quand une photo ne s'ouvre pas, le message dit ce qui s'est passé, pourquoi, et quoi faire, au ton
  de l'âge. Il s'affiche à part et disparaît au choix suivant (PHO-05, UX-05).

## [0.1.5] - 2026-12-28

### Modifié

- Tous les textes de l'application sont maintenant dans un seul fichier, `site/js/texts/fr.js`, pour
  pouvoir la traduire un jour. Rien ne change à l'écran (I18N-01 à I18N-03, I18N-07).
- Des tests refusent un texte écrit ailleurs que dans ce fichier, un emplacement oublié ou une faute
  de typographie, et préparent des textes 30 % plus longs (I18N-01, I18N-03, I18N-05, I18N-07).

## [0.1.4] - 2026-12-28

### Sécurité

- Le site demande au navigateur de ne l'ouvrir qu'en HTTPS pendant un an
  (`Strict-Transport-Security`). Rien ne change à l'écran (SEC-031).

## [0.1.3] - 2026-12-28

### Sécurité

- La politique de sécurité dit explicitement que l'application ne se connecte qu'à son propre site
  (`connect-src 'self'`). C'était déjà le cas par défaut : rien ne change à l'écran (PRV-01).
- Des tests refusent désormais, avant chaque publication, tout appel réseau hors du service worker,
  toute adresse externe, toute bibliothèque et toute permission de plus (PRV-01 à PRV-03, NF-01,
  NF-04).

## [0.1.2] - 2026-12-28

### Ajouté

- Un bandeau « Nouvelle version disponible » propose de recharger l'application, ou de le faire
  plus tard. Il s'affiche sur l'écran de choix de la photo et à la fin, jamais pendant la leçon, et
  reste affiché sans limite de temps (HL-03, ACC-10).

### Corrigé

- Une nouvelle version ne prend plus la main dès son installation : elle attend l'accord de la
  personne, et l'ancien cache est supprimé ensuite (OFF-04).

### Modifié

- Le dépôt suit désormais le modèle de projet : contrôles de confidentialité et de
  documentation dans `test/`, règles de travail dans `documentation/specs/`, spécifications de
  l'application dans `documentation/application/`, tests de l'application dans `test/app/`.
  Aucun changement de comportement de l'application.
- La publication sur Cloudflare passe par GitHub Actions : chaque fusion dans `main` envoie
  `site/` avec Wrangler, sans l'intégration Git de Cloudflare (ARC-03).
- La version 0.2 est spécifiée : recadrage, analyse d'une photo ou d'un dessin, tons de gris, score
  de complexité, rendu final, étapes expliquées, zoom, lecture à voix haute, accueil et réglages.
  L'impression (GRI-05) et le miroir (IMG-07) sont reportés. Aucun changement de comportement de
  l'application.

## [0.1.1] - 2026-12-11

### Corrigé

- Publication sur Cloudflare : `npx wrangler deploy` envoie maintenant le dossier `site/`
  comme fichiers statiques d'un Worker ; il échouait faute de dossier
  déclaré (ARC-03). Le bloc `previews` permet aussi les aperçus des autres branches
  (`npx wrangler preview`).
- Hors connexion : la page est gardée sous `./` seulement, car Cloudflare redirige
  `/index.html` vers `/` et une réponse redirigée ne peut pas servir une page (HL-01).

## [0.1.0] - 2026-12-11

Premier prototype.

### Ajouté

- Choix du niveau au premier lancement, gardé sur l'appareil et modifiable : l'âge (enfant,
  ado, adulte, senior) et l'expérience (jamais ou presque, un peu, à l'aise) (NIV-01 à NIV-05).
- Photo choisie ou prise sur l'appareil, ou image d'exemple dessinée par le code, recadrée
  pour que les cases de la grille soient carrées (PHO-01 à PHO-04).
- Grille numérotée (lettres et numéros), avec la taille des cases à tracer sur une feuille
  A4 (GRI-01 à GRI-04).
- Étapes guidées : grille, grandes formes, contours, ombres en trois tons ; pour les enfants,
  grandes formes, contours, couleurs. Chaque étape a une consigne, le « pourquoi », une astuce
  pour les débutants et un exemple dessiné (ETA-01 à ETA-04).
- Traitement d'image sans IA dans le navigateur : formes, contours avec curseur de détails,
  trois valeurs, image à l'envers (IMG-01 à IMG-05).
- Fonctionne hors connexion après la première ouverture, bouton « Installer » dans
  l'en-tête (HL-01, HL-02, INS-01, INS-02).
- Publication sur Cloudflare, sans étape de construction (ARC-03).
