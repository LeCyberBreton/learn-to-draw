# Spécifications

Version des spécifications : 0.1.34 (application 0.1.34). Ce document dit **ce que fait
l'application**, exigence par exigence ; l'[architecture](architecture.md) dit comment.

La version 0.2, en préparation, est décrite dans trois fichiers :
[Préparation et analyse de l'image](analyse_image.md), [Méthode de dessin](methode_dessin.md) et
[Interface et qualité](interface.md).
Ce qu'elle change dans les exigences ci-dessous est résumé au [§ 7](#7-feuille-de-route).

La version 0.3, qui suivra, est décrite dans deux fichiers : [Séance de dessin](seance.md) et
[Zones de dessin](zones.md). Rien n'en est encore livré.

La version 0.4, dont le développement a commencé, est décrite dans [Progression](progression.md).

Chaque exigence a un code (`NIV-02`), un critère d'acceptation vérifiable et un état :
**Fait** (dans la version indiquée) ou **Prévu** (avec la version visée quand elle est fixée).
Un code n'est jamais réutilisé : une exigence abandonnée reste listée, marquée **Abandonnée**.
Les demandes de fusion, les tickets et les notes de version citent ces codes.

Les choix s'appuient sur l'étude de l'existant (applis du marché, difficultés des débutants,
conseils des enseignants) menée avant le projet.

## 1. Objet

À partir d'une photo choisie par la personne, l'application construit une leçon de dessin
**sur papier**, en étapes découpées en sous-étapes courtes. Chacune a une image transformée, une
consigne, sa raison, des conseils si ça coince, un contrôle et un exemple dessiné. Elle s'adapte à l'âge et à
l'expérience.

## 2. Principes

| Code   | Principe                                                                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PRI-01 | **Papier uniquement.** Le téléphone ou la tablette sert de modèle, de guide et, plus tard, d'appareil photo pour comparer. On ne dessine pas sur l'écran.        |
| PRI-02 | **Sans IA.** Tout traitement d'image est un traitement classique (flou, gradients, seuils), fait dans le navigateur.                                            |
| PRI-03 | **Gratuit, pour le plaisir.** Ni abonnement, ni publicité, ni achat intégré, ni compte. Toutes les aides et tous les niveaux sont accessibles dès le départ.     |
| PRI-04 | **Respect de la vie privée.** Les photos ne quittent jamais l'appareil ; aucun traceur, aucune mesure d'audience.                                                 |
| PRI-05 | **Apprendre, pas décalquer.** Chaque aide arrive avec son explication ; on dessine ce qu'on voit, case par case, du grand au petit.                              |
| PRI-06 | **Aucune image de sujet fournie.** On dessine à partir de ses propres images. Le site ne contient que des schémas simples et une image d'exemple pour essayer, tous dessinés par le code ; ni photo, ni œuvre d'un tiers. |

## 3. Publics et niveaux

Le niveau combine **l'âge**, qui règle le ton, la taille de l'interface et la durée des
sous-étapes, et **l'expérience**, qui règle le nombre d'aides.

| Âge     | Repère         | Ton                                | Interface                                   | Grille     | Étapes                                  | Durée d'une sous-étape |
| ------- | -------------- | ---------------------------------- | ------------------------------------------- | ---------- | --------------------------------------- | ---------------------- |
| Enfant  | 6 à 10 ans     | tutoiement, phrases courtes, bravo | texte 18 px, cibles 52 px                   | 3 colonnes | formes, traits, couleurs                | environ 3 minutes      |
| Ado     | 11 à 17 ans    | tutoiement, direct, défi           | texte 16 px, cibles 44 px                   | 4 colonnes | les cinq étapes                         | environ 5 minutes      |
| Adulte  | 18 ans et plus | vouvoiement, le pourquoi           | texte 16 px, cibles 44 px                   | 5 colonnes | les cinq étapes                         | environ 10 minutes     |
| Senior  | —              | vouvoiement, calme, droit à l'erreur | texte 21 px, cibles 58 px, contraste renforcé | 4 colonnes | les cinq étapes, ou les trois des enfants au choix (ETA-18) | sans chronomètre |

Les cinq étapes sont : placer, traits importants, ombres, affiner, nuancer. Leurs sous-étapes sont dans
[Méthode de dessin](methode_dessin.md#étapes-et-sous-étapes-eta).

| Expérience        | Grille affichée d'office                   | Détail des contours (1 à 5) |
| ----------------- | ------------------------------------------ | --------------------------- |
| Jamais ou presque | à toutes les étapes                        | 2                           |
| Un peu            | aux étapes 1 et 2                          | 3                           |
| À l'aise          | à la première étape seulement              | 4                           |

Dans tous les cas, la personne peut afficher ou masquer la grille et régler le détail.

## 4. Exigences fonctionnelles

### 4.1 Niveau (NIV)

| Code   | Exigence                                                                 | Critère d'acceptation                                                                                       | État       |
| ------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ---------- |
| NIV-01 | Choisir son âge parmi quatre tranches.                                   | Au premier lancement, l'écran de niveau s'ouvre ; un seul âge est sélectionné à la fois.                    | Fait 0.1.0 |
| NIV-02 | Choisir son expérience parmi trois niveaux.                              | Un seul niveau d'expérience est sélectionné à la fois.                                                      | Fait 0.1.0 |
| NIV-03 | Le niveau est gardé sur l'appareil et reste modifiable.                  | Au lancement suivant, l'accueil s'ouvre directement (UX-01) ; le niveau se change dans les réglages, qui ramènent ensuite à l'écran d'où ils ont été ouverts. Si le nouveau niveau change la grille ou le parcours, la feuille est à revoir avant la leçon ; une leçon commencée ne change pas ([NIV-12](seance.md#reprendre-un-projet-prj-ux-niv), Prévu 0.3). | Fait 0.1.0 |
| NIV-04 | L'âge règle le ton, la taille de l'interface, la grille et la durée.     | Les valeurs du tableau du § 3 sont appliquées dès que l'âge est choisi.                                      | Fait 0.1.0 |
| NIV-05 | L'expérience règle les aides.                                            | Grille d'office et détail suivent le tableau du § 3.                                                | Fait 0.1.0 |

### 4.2 Photo (PHO)

| Code   | Exigence                                                              | Critère d'acceptation                                                                                   | État       |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------- |
| PHO-01 | Choisir une photo de l'appareil ou en prendre une.                    | Le bouton ouvre le sélecteur d'images du système (galerie ou appareil photo) ; JPEG, PNG et WebP sont lus, jusqu'à 24 mégapixels au moins (PRJ-01), l'orientation de la photo est respectée. La personne dit d'abord si c'est une photo ou un dessin (PRJ-19). | Fait 0.1.0 |
| PHO-02 | Essayer sans photo.                                                   | « Essayer avec l'image d'exemple » ouvre la leçon sur une image dessinée par le code, sans réseau.      | Fait 0.1.0 |
| PHO-03 | Cases carrées.                                                        | La partie gardée (PHO-06) est ajustée au centre pour que les cases de la grille soient carrées, sur la feuille choisie (PRJ-06).          | Fait 0.1.0 |
| PHO-04 | La photo reste sur l'appareil.                                        | Aucune requête réseau ne contient l'image. Elle n'est pas enregistrée et disparaît à la fermeture, sauf si la personne demande de garder son projet : une copie réduite de la partie dessinée reste alors sur l'appareil, jusqu'à son effacement ([SUI-02](seance.md#garder-un-projet-sui-don), Prévu 0.3). De même, la photo d'un dessin fini n'est gardée que si la personne l'ajoute à « Mes dessins » ([SUI-04](progression.md#garder-ses-dessins-sui-don), Prévu 0.4). | Fait 0.1.0 |
| PHO-05 | Une image illisible est signalée.                                     | Un message dit ce qui s'est passé, pourquoi, et propose une autre photo, au ton de l'âge (UX-05) ; l'application reste utilisable.                           | Fait 0.1.0 |
| PHO-06 | Recadrer soi-même le sujet.                                           | Un cadre déplaçable choisit la partie gardée avant la leçon (CAD-01, CAD-02), avec un rapport au choix et des quarts de tour (CAD-03, CAD-04). Le résultat de l'analyse permet d'y revenir (CAD-06). | Fait 0.1.11 |

### 4.3 Grille (GRI)

| Code   | Exigence                                         | Critère d'acceptation                                                                                    | État       |
| ------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ---------- |
| GRI-01 | Grille numérotée sur l'image.                    | Colonnes repérées par des lettres (A, B…), lignes par des numéros (1, 2…), dans une marge hors de l'image. | Fait 0.1.0 |
| GRI-02 | La grille à tracer sur papier est indiquée.      | À la première sous-étape : orientation de la feuille choisie, A5, A4 ou A3 (PRJ-06), nombre de colonnes et de lignes, taille d'une case au demi-centimètre, avec 1 cm de marge. | Fait 0.1.0 |
| GRI-03 | Afficher ou masquer la grille.                   | Le bouton « Grille » bascule l'affichage ; la valeur d'office revient à chaque étape (NIV-05).           | Fait 0.1.0 |
| GRI-04 | Grille lisible sur toute image.                  | Traits de couleur d'accent bordés de blanc, d'au moins 1,5 px à l'écran ; lettres et numéros à la taille du texte (SEN-01).                                          | Fait 0.1.0 |
| GRI-05 | Imprimer la grille et l'image à l'échelle A4.    | Une page imprimable reprend l'image de l'étape et sa grille aux dimensions de GRI-02.                    | Prévu      |

### 4.4 Étapes guidées (ETA)

| Code   | Exigence                                                 | Critère d'acceptation                                                                                                     | État       |
| ------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------- |
| ETA-01 | Trois ou cinq étapes, du grand au petit.                 | Ordre et nombre selon le § 3, en sous-étapes (ETA-07) ; l'étape en cours est repérée dans la barre d'étapes, et la place est écrite (ETA-10).                                       | Fait 0.1.0 |
| ETA-02 | Chaque étape explique.                                   | Chaque sous-étape a un titre, une durée conseillée, une consigne, un exemple dessiné, « Pourquoi ? », « Si ça coince » et un contrôle (ETA-08, ETA-17, ERR-01). | Fait 0.1.0 |
| ETA-03 | Naviguer librement.                                      | « Étape suivante » et « Retour » passent d'une sous-étape à l'autre ; à la première, « Autre photo » ramène au choix de photo.                          | Fait 0.1.0 |
| ETA-04 | Terminer sur un encouragement.                           | L'écran de fin, au ton de l'âge, propose de revoir les étapes ou de choisir une nouvelle photo.                           | Fait 0.1.0 |
| ETA-05 | Retirer les aides progressivement.                       | Au fil des leçons terminées, l'application propose moins d'aides d'office, sans jamais les rendre inaccessibles ([Progression](progression.md#moins-daides-au-fil-des-leçons-eta)). | Prévu 0.4 |
| ETA-06 | Échauffement avant la leçon.                             | Un exercice facultatif d'une minute (lignes, ovales) est proposé avant la première étape ([Progression](progression.md#échauffement-eta)). | Prévu 0.4 |

### 4.5 Traitement d'image (IMG)

| Code   | Exigence                                     | Critère d'acceptation                                                                                                        | État       |
| ------ | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------- |
| IMG-01 | Grandes formes.                              | Image très floutée réduite à trois tons, frontières soulignées : un sujet de ton moyen reste séparé d'un fond clair et d'une table foncée. | Fait 0.1.0 |
| IMG-02 | Contours simplifiés, réglables.              | Limites des surfaces et bords droits (ANA-12, ANA-18), petits traits isolés retirés (ANA-21) ; le curseur « Détails » (1 à 5) en ajoute ou en retire. | Fait 0.1.0 |
| IMG-03 | Valeurs simplifiées.                         | De 3 à 5 tons selon l'âge ou le choix de la personne, de la lumière à l'ombre (NIV-06, NIV-13, ANA-10).                                                       | Fait 0.1.0 |
| IMG-04 | Image à l'envers.                            | Le bouton « À l'envers » tourne l'image et sa grille d'un demi-tour (exercice de Betty Edwards).                             | Fait 0.1.0 |
| IMG-05 | Revoir la photo.                             | Le bouton « Photo » montre la photo d'origine à la place de la vue de l'étape, grille comprise.                              | Fait 0.1.0 |
| IMG-06 | Traitement rapide sur l'appareil.            | Moins d'une seconde par vue sur un téléphone récent pour une image de travail de 1 200 pixels (ANA-01) ; chaque vue n'est calculée qu'une fois. | Fait 0.1.0 |
| IMG-07 | Miroir.                                      | Un bouton retourne l'image gauche-droite, avec sa grille ([Séance de dessin](seance.md#miroir-img)).                        | Prévu 0.3  |
| IMG-08 | Espaces négatifs.                            | Une vue inverse sujet et fond.                                                                                              | Prévu      |
| IMG-09 | Mesure et aplomb.                            | Lignes verticales et horizontales déplaçables sur l'image, angle affiché (ados et plus).                                    | Prévu      |
| IMG-10 | Comparer mon dessin.                         | Photo du dessin, recalage simple, superposition avec la référence et curseur d'opacité.                                     | Prévu      |

### 4.6 Hors connexion et installation (HL, INS)

| Code   | Exigence                                       | Critère d'acceptation                                                                                                   | État       |
| ------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------- |
| HL-01  | Fonctionner sans connexion.                    | Après une première ouverture en ligne, l'application se recharge et fonctionne entièrement hors ligne.                  | Fait 0.1.0 |
| HL-02  | Toujours la dernière version en ligne.         | En ligne, les fichiers viennent du réseau ; le cache ne sert qu'en secours. Une nouvelle version vide l'ancien cache, après l'accord de la personne (OFF-04). | Fait 0.1.0 |
| HL-03  | Prévenir d'une nouvelle version.               | Un bandeau « Nouvelle version disponible » propose de recharger, sans interrompre une étape (OFF-04). | Fait 0.1.2 |
| INS-01 | Bouton « Installer » visible.                  | Dans l'en-tête tant que l'application n'est pas ouverte depuis son icône ; caché après l'installation.                  | Fait 0.1.0 |
| INS-02 | Installer sur tout appareil.                   | Si le navigateur a sa propre fenêtre d'installation, le bouton l'ouvre ; sinon, il montre les étapes pour iPhone, Android ou ordinateur. | Fait 0.1.0 |

## 5. Exigences non fonctionnelles

| Code   | Exigence                    | Critère d'acceptation                                                                                                          | État       |
| ------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| ACC-01 | Cibles tactiles.            | Au moins 44 px, plus pour les enfants et les seniors (§ 3).                                                                    | Fait 0.1.0 |
| ACC-02 | Contraste.                  | Texte et boutons à 4,5:1 au moins (WCAG AA).                                                                                   | Fait 0.1.0 |
| ACC-03 | Mouvement réduit.           | Avec « réduire les animations », l'image se retourne sans animation.                                                           | Fait 0.1.0 |
| ACC-04 | Alternatives textuelles.    | Exemples dessinés et image de l'étape décrits pour les lecteurs d'écran ; choix annoncés comme boutons radio.                  | Fait 0.1.0 |
| NF-01  | Aucune dépendance dans le site. | Pas de bibliothèque ni d'étape de construction dans `site/` : HTML, CSS et JavaScript standards (modules). Wrangler, l'outil de publication, n'est pas dans le site ; un test le vérifie.                                 | Fait 0.1.0 |
| NF-02  | Premier chargement léger.   | Moins de 300 Ko pour tout le site, une fois compressé (gzip) comme l'hébergeur l'envoie ; les images PNG, déjà compressées, comptent telles quelles. Un test le vérifie.                                                                       | Fait 0.1.0 |
| NF-03  | Français.                   | Toute l'interface est en français ; l'anglais n'est pas prévu avant la version 1.                                               | Fait 0.1.0 |
| NF-04  | Sécurité.                   | Politique de sécurité du contenu stricte (scripts, styles et connexions du site seulement, aucun script ni style en ligne) et HTTPS imposé (SEC-031) ; un test le vérifie.       | Fait 0.1.0 |
| ARC-01 | Code sous licence libre.    | GNU AGPL 3.0.                                                                                                                 | Fait 0.1.0 |
| ARC-02 | Versions.                   | MAJEUR.MINEUR.CORRECTIF, identiques dans `package.json`, `site/sw.js` et les notes de version ; un test le vérifie.            | Fait 0.1.0 |
| ARC-03 | Publication.                | Cloudflare publie le dossier `site/` seul, en fichiers statiques ; le workflow `deploy` de GitHub Actions l'envoie après chaque fusion dans `main` ; voir [Publication](publication.md). | Fait 0.1.1 |

## 6. Hors périmètre

- Dessiner sur l'écran, au doigt ou au stylet (PRI-01).
- Toute IA, en local ou en ligne : détection de sujet, génération d'images, correction automatique (PRI-02).
- Comptes, synchronisation, partage en ligne, classement entre utilisateurs (PRI-03, PRI-04).
- Leçons sur des sujets imposés : la matière de la leçon est toujours la photo de la personne.

## 7. Feuille de route

| Version | Contenu                                                                                     |
| ------- | ------------------------------------------------------------------------------------------- |
| 0.1     | Prototype : niveau, photo, grille, formes, contours, valeurs, étapes, hors ligne, installation. |
| 0.2     | Recadrage manuel (PHO-06), analyse et score de complexité, réglages « Photo » et « Dessin », rendu final, étapes expliquées et case par case, zoom, lecture à voix haute, 3 à 5 tons de gris, guide de crayons, accueil et réglages, bandeau de mise à jour (HL-03). |
| 0.3     | Retour du téléphone sans perdre la leçon, écran allumé, pauses et chronomètre, projet gardé et repris, zones faites de cases entières, durée par zone, miroir (IMG-07). |
| 0.4     | Retrait progressif des aides (ETA-05), échauffement (ETA-06), dessins finis gardés sur l'appareil et comparés au modèle (SUI-01, SUI-12). |
| 1.0     | Tests sur téléphone avec chaque public, guide d'utilisation, version stable.                 |
| Plus tard, sans version fixée | Comparer mon dessin (IMG-10), mesure et aplomb (IMG-09), espaces négatifs (IMG-08). |
| Après 1.0 | Impression à l'échelle (GRI-05), si le besoin se confirme.                                |

La version 0.2 est livrée par petites versions 0.1.x ; l'avancement est dans la
[note de suivi](../plans/jalon-0-2.md). Elle modifie ces exigences déjà livrées, qui restent
vraies jusqu'au lot concerné :

| Exigence | Ce qui change en 0.2 |
| -------- | -------------------- |
| IMG-02 | Les contours suivent la couleur et la texture, sur deux niveaux, avec les bords droits (ANA-12, ANA-13, ANA-18), et les traits inutiles sont retirés (ANA-21). |

La version 0.3 est livrée après la publication de la 0.2.0 ; l'avancement est dans
[sa note de suivi](../plans/jalon-0-3.md). Elle modifiera ces exigences, qui restent vraies jusqu'au
lot concerné :

| Exigence | Ce qui change en 0.3 |
| -------- | -------------------- |
| ETA-02, ETA-10 | La durée est annoncée par zone, quand il y a des zones (MIN-01). |
| ETA-11 | Avec des zones, « Terminer ici » est proposé à la fin de chaque zone. |
| ETA-15 | Avec des zones, les cases faites se comptent par zone (ZON-10). |
| NIV-13 | Avec des zones, le nombre de tons ne change plus dès que les ombres sont commencées. |

La version 0.4 vient après la 0.3.0 ; l'avancement est dans [sa note de suivi](../plans/jalon-0-4.md).

## 8. Données personnelles

Le projet n'a ni compte, ni serveur applicatif, ni mesure d'audience. Registre des
traitements (FON-009, RGPD-010) :

| Donnée | Finalité | Base légale | Conservation | Lieu |
| ------ | -------- | ----------- | ------------ | ---- |
| Photo choisie par la personne | Construire la leçon | Aucune collecte : la photo ne quitte pas l'appareil | Le temps de la leçon ; enregistrée seulement à la demande, voir la ligne suivante (PHO-04) | Mémoire du navigateur |
| Projet gardé, images : la partie dessinée de la photo, telle que la leçon l'utilise, et une copie JPEG de 3 200 pixels au plus | Reprendre la leçon (SUI-02, DON-06) | Aucune collecte : elles ne quittent pas l'appareil | Seulement à la demande ; jusqu'à l'effacement ou au remplacement du projet, ou à l'effacement des données du site | Base de données du navigateur |
| Projet gardé, place : âge et expérience au départ, feuille, grille, réglages de la leçon, score, sous-étape, cases faites, et un numéro tiré au hasard | Reprendre au même endroit (PRJ-15), ne pas confondre deux onglets (SUI-02) | Aucune collecte : elle ne quitte pas l'appareil | Comme les images du projet | Base de données du navigateur |
| Projet gardé, zones acceptées : cases, noms choisis, états, sous-étape de chacune et ordre suivi (Prévu 0.3) | Reprendre au même endroit (PRJ-15, [PRJ-08](zones.md#choisir-et-modifier-les-zones-prj-zon-acc)) | Aucune collecte : elles ne quittent pas l'appareil | Comme les images du projet | Base de données du navigateur |
| Tranche d'âge, expérience, parcours, choix « Tout afficher », « Lire chaque étape » et « J'ai un seul crayon », nombre de leçons terminées avec cette expérience | Adapter la leçon (NIV-03, NIV-14, ETA-17, ETA-18, VOI-05) et proposer moins d'aides (ETA-05) | Aucune collecte : le choix ne quitte pas l'appareil | Jusqu'à l'effacement des données du site | Stockage local du navigateur |
| Dessin gardé : photo réduite du dessin fini, dessin à atteindre de la leçon, jour de l'ajout (Prévu 0.4) | Revoir ses dessins (SUI-01, SUI-12) | Aucune collecte : il ne quitte pas l'appareil | Seulement à la demande ; jusqu'à l'effacement du dessin, ou des données du site | Base de données du navigateur |
| Temps passé sur la leçon | Chronomètre et pauses (MIN-02, MIN-03) | Aucune collecte : il ne quitte pas l'appareil | Le temps de la leçon, jamais enregistré | Mémoire du navigateur |
| Adresse IP | Livrer les pages du site | Intérêt légitime : faire fonctionner et protéger le site | Aucune par le projet ; durée fixée par l'hébergeur | Cloudflare, hébergeur (États-Unis, réseau mondial) |
| Rapport d'erreur réseau : adresse du fichier demandé, type d'erreur, navigateur, adresse IP de l'envoi | Signaler à l'hébergeur un chargement raté | Intérêt légitime de l'hébergeur : surveiller son réseau | Aucune par le projet ; Cloudflare indique ne pas garder l'adresse IP et en tirer le pays, la zone et le fournisseur d'accès ; durée du reste non trouvée | Cloudflare, hébergeur (États-Unis, réseau mondial) |

Les rapports d'erreur réseau (*Network Error Logging*) sont demandés par Cloudflare, pas par le projet :
voir [Publication](publication.md#en-têtes-et-redirections).

La version 0.2 change ce registre et ajoute des cas d'abus :
[données personnelles](analyse_image.md#données-personnelles) et
[cas d'abus](analyse_image.md#cas-dabus).

## 9. Cas d'abus

- SI le fichier choisi n'est pas une image lisible, ALORS LE système DOIT afficher un message
  et rester utilisable (PHO-05).
- SI une image est très grande, ALORS LE système DOIT la réduire à 1 200 pixels de côté, 1 600
  sur tablette et ordinateur, avant tout calcul (ANA-01), ou la refuser avec un message (PERF-08) ; un échec de lecture ne touche que la page de la personne.
- SI le niveau enregistré est illisible, ALORS LE système DOIT l'ignorer et redemander le niveau.
- SI un script ou un style étranger au site est injecté dans la page, ALORS LE navigateur DOIT
  le refuser, grâce à la politique de sécurité du contenu (NF-04).
- SI un autre site tente d'afficher l'application dans un cadre, ALORS LE navigateur DOIT le
  refuser (`frame-ancestors 'none'`).
