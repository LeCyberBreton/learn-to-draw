# Séance de dessin

[Spécifications](specifications.md) › Séance de dessin

Ce fichier décrit ce que la version 0.3 ajoute pour tenir sur la durée : ne pas quitter la leçon
par erreur, garder l'écran allumé, faire des pauses, garder un projet et le reprendre, regarder le
modèle en miroir. Les zones et leurs durées sont dans [Zones de dessin](zones.md).

## Pourquoi

Une photo donne quinze sous-étapes à un adulte, soit environ 2 h 30 aux durées conseillées.
Aujourd'hui, un geste « retour » malheureux ou une application fermée fait tout perdre. La version
0.3 protège la séance et permet de dessiner en plusieurs fois.

## Récits

- En tant que personne qui dessine, je veux que le bouton « retour » de mon téléphone me ramène un
  écran en arrière afin de ne pas perdre ma leçon.
- En tant que personne qui a les mains prises, je veux que l'écran reste allumé afin de voir mon
  modèle sans le toucher.
- En tant que parent, je veux que l'application propose des pauses à mon enfant afin qu'il ne se
  fatigue pas.
- En tant que personne qui a peu de temps, je veux m'arrêter et reprendre un autre jour afin de
  finir un dessin chargé.

## Lecture des tableaux

**Prévu 0.3** : à livrer avec la version 0.3. **À confirmer 0.3** : à livrer aussi, mais le
chiffre se règle par la mesure ou par un essai. Les durées sont des valeurs initiales.

## Ne pas quitter par erreur (UX)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| UX-03 | Le retour du système ramène un écran en arrière. | Le bouton ou le geste « retour » de l'appareil fait la même chose que « Retour » à l'écran. S'il y a une fenêtre ouverte, il la ferme d'abord. Pendant la leçon, il revient à la sous-étape précédente ; à la première, au rendu final, sans fermer la photo. De là, « Commencer » rouvre la même leçon. Pendant l'analyse, il l'annule (ANA-03). Depuis le résultat, il revient au recadrage, avec le même cadre. Depuis le choix du niveau ouvert par les réglages, il renonce au changement. À l'accueil, il quitte l'application comme d'habitude. | Prévu 0.3 |

## Garder l'écran allumé (PRJ)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PRJ-16 | Le téléphone ne se met pas en veille pendant qu'on dessine. | L'écran reste allumé tant qu'une sous-étape est affichée, et de nouveau quand on revient à l'application. La veille normale revient dès qu'on quitte la leçon, pendant une pause (MIN-04) et après une heure sans toucher l'écran. Si le navigateur ne sait pas le faire ou refuse, la leçon continue et un conseil dit comment allonger la mise en veille dans les réglages de l'appareil ; après un refus, l'application redemande au geste suivant, et le conseil disparaît si elle l'obtient. | Prévu 0.3 |

## Chronomètre et pauses (MIN, SEN)

Le chronomètre et les pauses servent à découper la séance, jamais à presser la personne. Seul le
temps où une sous-étape est affichée compte, pour l'un comme pour l'autre : ni les réglages, ni une
autre application, ni l'écran éteint.

| Réglage | Enfant | Ado | Adulte | Senior |
| ------- | ------ | --- | ------ | ------ |
| Première pause proposée (MIN-03) | 10 min | 20 min | 25 min | 20 min |
| Rappel après un refus (MIN-05) | 5 min | 10 min | 12 min 30 | 10 min |

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| MIN-02 | Un chronomètre facultatif. | Il reste caché, à tout âge, tant que la personne ne le lance pas depuis les outils de la leçon. Il compte le temps passé, jamais un temps restant, et s'arrête d'un appui, qui le cache ; relancé, ou dans une autre leçon, il repart de zéro. Il n'est pas enregistré. | Prévu 0.3 |
| MIN-03 | Proposer une pause. | Après la durée de travail du tableau, un message le propose au ton de l'âge. Il ne cache pas la consigne, ne prend pas le focus, attend la fin de la lecture à voix haute et la fermeture d'un autre message, et reste jusqu'à la réponse (ACC-10). | Prévu 0.3 |
| MIN-04 | Faire une pause sans rien perdre. | « Faire une pause », dans le message et dans les outils de la leçon, ouvre un écran calme avec « Reprendre ». Le chronomètre s'arrête. « Reprendre » rend la même sous-étape, la même case et le même zoom ; le temps de pause ne compte pas. La pause n'enregistre pas la photo, et l'écran le dit. | Prévu 0.3 |
| MIN-05 | Ne jamais imposer une pause. | « Continuer » est toujours proposé. Après un refus, le message revient après la moitié de la durée de départ ; après une pause, le compte repart de zéro. | Prévu 0.3 |
| MIN-06 | Rester silencieux. | Ni son, ni vibration, ni notification du système ; aucune autorisation n'est demandée ; un test le vérifie. | Prévu 0.3 |
| SEN-02 | Aucune pression de temps pour les seniors. | Aucune durée ni chronomètre ne s'affiche sans leur geste. Le message de pause dit « si vous le souhaitez ». | Prévu 0.3 |

## Garder un projet (SUI, DON)

L'application garde **un seul projet**, sur l'appareil, et seulement si la personne le demande.
Sans cette demande, rien ne change : la photo disparaît à la fermeture (PHO-04).

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| SUI-02 | « Reprendre plus tard ». | Ce bouton est dans la leçon et sur l'écran de pause. Avant d'enregistrer, une fenêtre dit que la photo sera gardée sur l'appareil, sans mot de passe, et comment l'effacer ; « Annuler » n'enregistre rien. Une fois le projet gardé, la place, les cases faites et les zones se mettent à jour toutes seules, sans nouvelle photo. Si un autre projet est déjà gardé, l'application demande avant de le remplacer. | Prévu 0.3 |
| SUI-08 | Effacer le projet. | « Effacer le projet gardé » est dans « Vie privée », et sur l'écran de fin si le dessin terminé est le projet gardé. Une confirmation précède, avec « Annuler » par défaut. Le projet et sa photo disparaissent aussitôt de l'appareil, sans corbeille ; un test vérifie qu'il n'en reste rien. | Prévu 0.3 |
| DON-01 | Garder sans bibliothèque (NF-01). | Le projet est dans la base de données du navigateur (IndexedDB), jamais envoyé (PRV-01). | Prévu 0.3 |
| DON-02 | Numéroter le format. | Le projet porte un numéro de format. Une nouvelle version lit un projet de l'ancienne ; un test le vérifie. Un projet illisible ou d'un format plus récent est signalé, avec le choix de l'effacer, et l'application reste utilisable. | Prévu 0.3 |
| DON-04 | Demander au navigateur de garder les données. | La demande suit le premier enregistrement. Les réglages en disent le résultat, et rappellent qu'un navigateur peut quand même effacer les données d'un site peu utilisé. | Prévu 0.3 |
| DON-06 | Garder une copie réduite. | Seule la partie dessinée est gardée, pas la photo d'origine : l'image de la leçon telle quelle, pour retrouver les mêmes traits (PRJ-15), et une copie de 3 200 pixels au plus, en JPEG de qualité 85 %, pour les cases. Cette taille est choisie par la mesure, pour que la case agrandie (ETA-16) garde les petits éléments après une reprise ; la pull request compare avant et après sur le banc d'images. | À confirmer 0.3 |
| DON-07 | Écrire tout ou rien. | Un enregistrement interrompu, ou refusé par manque de place, laisse intact le projet gardé avant ; un message le dit et la leçon continue. Un test simule les deux cas. | Prévu 0.3 |
| DON-08 | Retirer ce qui est inutile. | La copie n'a ni position, ni appareil, ni date de prise de vue, et le nom du fichier n'est pas gardé ; un test lit les octets de la copie. | Prévu 0.3 |

## Reprendre un projet (PRJ, UX, NIV)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| UX-02 | Proposer la reprise à l'accueil. | S'il y a un projet gardé, « Reprendre » vient avant « Nouveau projet », avec l'étape et la zone en cours. La photo n'est pas montrée à l'accueil. « Réglages » passe alors dans l'en-tête (SEN-06). « Nouveau projet » n'efface pas le projet gardé. Depuis l'écran de pause, « Revenir à l'accueil » ferme un projet gardé sans changer sa place. | Prévu 0.3 |
| PRJ-15 | Reprendre au même endroit. | La leçon rouvre à la même sous-étape et à la même zone, avec les mêmes cases faites, la même feuille, la même grille, le même nombre de tons et le même détail. Avec la même version de l'application, les traits, les gris et les points de passage sont ceux d'avant la fermeture. Une case agrandie est relue dans la copie (DON-06) : ses petits traits peuvent changer un peu. Depuis la première sous-étape, le retour mène au rendu final, puis à l'accueil : la feuille et le cadre sont fixés. Si le même projet a avancé dans une autre fenêtre, celle qui est en retard le dit et ne l'écrase pas. Tout marche hors connexion. | Prévu 0.3 |
| UX-08 | Survivre à une fermeture. | Si l'application est fermée ou rechargée pendant un projet gardé, l'accueil propose de le reprendre là où il en était. Si le projet n'était pas gardé, l'accueil s'ouvre normalement et rien n'en reste. | Prévu 0.3 |
| NIV-12 | Ne pas changer un dessin commencé. | Changer d'âge ou d'expérience pendant une leçon, ou avant une reprise, change le ton, la taille de l'interface, les aides et les pauses. La feuille, la grille, le nombre de tons, le détail des traits, le parcours et les zones restent ; un message le dit dans la leçon, jusqu'à la sous-étape suivante. Si ce parcours n'a pas de textes pour le nouvel âge, les consignes gardent l'âge de départ. | Prévu 0.3 |

## Miroir (IMG)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| IMG-07 | Retourner le modèle gauche-droite. | « Miroir » retourne l'image de l'étape, le petit rendu final et la grille ; chaque case garde son nom, et les lettres restent lisibles. Il marche aussi case par case, avec « À l'envers » et avec le zoom. Tant qu'il est actif, un texte le rappelle et dit de ne pas dessiner dans ce sens : il sert à comparer avec le dessin vu dans un vrai miroir. Il s'éteint à la sous-étape suivante. | Prévu 0.3 |

## Données personnelles

Rien n'est envoyé. Le projet gardé et le temps passé sont dans
[le registre des traitements](specifications.md#8-données-personnelles). Les zones y entreront, comme
dans l'écran « Vie privée » (PRV-05), avec la livraison qui commence à les garder :

| Donnée | Finalité | Base légale | Conservation | Lieu |
| ------ | -------- | ----------- | ------------ | ---- |
| Zones : cases, noms choisis, états | Reprendre au même endroit (PRJ-15, [PRJ-08](zones.md#choisir-et-modifier-les-zones-prj-zon-acc)) | Aucune collecte : elles ne quittent pas l'appareil | Comme le projet gardé | Base de données du navigateur |

## Cas d'abus

Ces cas complètent [ceux de l'application](specifications.md#9-cas-dabus) :

- SI une autre personne ouvre l'application sur le même appareil, ALORS LE système NE DOIT PAS
  montrer la photo gardée à l'accueil (UX-02). Il ne protège pas la reprise par un mot de passe :
  le texte de SUI-02 le dit.
- SI le projet gardé a été modifié ou abîmé, ALORS LE système DOIT le refuser sans rien en insérer
  dans la page, et proposer de l'effacer (DON-02).
- SI la place manque ou si le navigateur bloque le stockage, ALORS LE système DOIT le dire et
  laisser la leçon continuer (DON-07).
- SI l'application est ouverte dans deux onglets, ALORS LE système NE DOIT PAS remplacer sans
  demander le projet gardé par l'autre onglet (SUI-02).

## Hors périmètre

- Garder plusieurs projets, une galerie ou l'historique des séances.
- Exporter ou importer un projet.
- Enregistrer sans que la personne l'ait demandé.
- Régler la durée des pauses.
- Comparer son dessin (IMG-10), mesurer (IMG-09) et voir les espaces négatifs (IMG-08).

## Questions ouvertes

Aucune. La taille de la copie (DON-06) se règle par la mesure, dans le lot concerné de la
[note de suivi](../plans/jalon-0-3.md).
