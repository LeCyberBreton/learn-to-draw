# Progression

[Spécifications](specifications.md) › Progression

Ce fichier décrit ce que la version 0.4 ajoute pour progresser d'un dessin à l'autre : s'échauffer
avant de commencer, se passer peu à peu des aides, et garder ses dessins finis pour les revoir.

## Pourquoi

La version 0.3 aide à finir un dessin. Rien n'aide encore à enchaîner les suivants : la main part à
froid, les aides d'office restent les mêmes après dix leçons, et le dessin fini ne laisse aucune trace
dans l'application.

## Récits

- En tant que personne qui débute, je veux délier ma main en une minute afin que mes premiers traits
  ne tremblent pas.
- En tant que personne qui a fini plusieurs leçons, je veux que l'application me propose moins d'aides
  afin d'apprendre à m'en passer.
- En tant que personne qui dessine depuis quelques semaines, je veux revoir mes dessins par date afin
  de constater mes progrès.

## Lecture des tableaux

**Prévu 0.4** : à livrer avec la version 0.4. **À confirmer 0.4** : à livrer aussi, mais le chiffre se
règle par un essai.

## Échauffement (ETA)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-06 | Échauffement avant la leçon. | Sous le texte du dessin à atteindre, avant la première étape, un échauffement replié s'ouvre d'un appui. Il montre deux gestes, des lignes puis des ovales, sur un schéma dessiné par le code et décrit aux lecteurs d'écran (ACC-04). La consigne est au ton de l'âge et se fait sur une feuille à part. « Commencer » reste utilisable sans l'ouvrir. Il dure environ une minute ; aucune durée n'est dite aux seniors (SEN-02). Rien n'est compté ni gardé. | Prévu 0.4 |

## Moins d'aides au fil des leçons (ETA)

L'expérience règle déjà la grille d'office et le détail des traits (NIV-05). Ce sont ces aides qui
diminuent, en passant à l'expérience suivante ; les conseils sont déjà repliés (ETA-17).

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ETA-05 | Retirer les aides progressivement. | Après trois leçons terminées avec la même expérience, l'écran de fin propose de passer à la suivante et dit ce qui change. Rien ne change sans un appui. « Garder mes aides » repousse la proposition de trois leçons. Aucune proposition à « À l'aise ». Aucune aide ne disparaît : la grille et les conseils restent à un appui, et l'expérience se change dans les réglages. Changer d'expérience remet le compte à zéro. | À confirmer 0.4 |
| ETA-20 | Compter une leçon une seule fois. | Une leçon compte quand l'écran de fin s'ouvre, aussi avec « Terminer ici ». La revoir ne la compte pas de nouveau tant qu'elle reste ouverte. L'image d'exemple ne compte pas. Le compte n'est montré nulle part sous forme de score ou de série. | Prévu 0.4 |

## Garder ses dessins (SUI, DON)

La galerie garde des **dessins finis**, photographiés par la personne. Elle est indépendante du projet
en cours, qui reste unique ([SUI-02](seance.md#garder-un-projet-sui-don)).

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| SUI-01 | Revoir ses dessins. | « Mes dessins », à l'accueil, montre les dessins gardés, du plus récent au plus ancien, avec leur date. Sans dessin, l'écran dit comment en ajouter un. L'accueil n'en montre aucune image. | Prévu 0.4 |
| SUI-04 | Ajouter la photo de son dessin. | « Ajouter mon dessin » est sur l'écran de fin et dans « Mes dessins ». Il ouvre le sélecteur d'images du système. Le texte à côté dit, avant le geste, que la photo reste sur l'appareil, sans mot de passe, et où l'effacer. Une image illisible est signalée (PHO-05). | Prévu 0.4 |
| SUI-12 | Comparer au modèle. | Un dessin ajouté à la fin d'une leçon garde aussi le dessin à atteindre. Sa fiche montre les deux, l'un à côté de l'autre, ou l'un sous l'autre sur un téléphone. Aucune note ni aucun écart n'est calculé. | Prévu 0.4 |
| SUI-13 | Effacer un dessin. | « Effacer ce dessin » est dans sa fiche. Une confirmation donne sa date, avec « Annuler » par défaut. Le dessin et son modèle disparaissent aussitôt, sans corbeille. | Prévu 0.4 |
| DON-09 | Garder les dessins à part. | Les dessins sont dans leur propre base du navigateur : effacer le projet gardé ne les touche pas, et l'inverse non plus. Chaque dessin porte un numéro de format. Un ajout interrompu, ou refusé par manque de place, ne laisse rien à moitié écrit et un message le dit ; un dessin illisible est ignoré sans cacher les autres. Des tests simulent ces cas. | Prévu 0.4 |
| DON-10 | Réduire ce qui est gardé. | La photo du dessin et le modèle sont en JPEG, 1 600 pixels de côté au plus, sans position, appareil ni date de prise de vue (DON-08) ; un test lit les octets. La date gardée est celle de l'ajout, au jour près. Ni l'âge, ni l'expérience, ni le nom du fichier ne sont gardés avec le dessin. | Prévu 0.4 |

## Données personnelles

Rien n'est envoyé. La version 0.4 ajoute deux données au
[registre des traitements](specifications.md#8-données-personnelles), chacune avec le lot qui la garde :

| Donnée | Finalité | Conservation | Lieu |
| ------ | -------- | ------------ | ---- |
| Nombre de leçons terminées avec l'expérience choisie | Proposer moins d'aides (ETA-05) | Jusqu'au changement d'expérience ou à l'effacement des données du site | Stockage local du navigateur |
| Dessin gardé : photo réduite du dessin, dessin à atteindre, jour de l'ajout | Revoir ses dessins (SUI-01) | Seulement à la demande ; jusqu'à l'effacement du dessin ou des données du site | Base de données du navigateur |

L'écran « Vie privée » (PRV-05) le dit dans la même pull request que le code.

## Cas d'abus

Ces cas complètent [ceux de l'application](specifications.md#9-cas-dabus) :

- SI une autre personne ouvre l'application sur le même appareil, ALORS LE système NE DOIT PAS montrer
  un dessin à l'accueil (SUI-01). « Mes dessins » n'a pas de mot de passe : le texte de SUI-04 le dit.
- SI un dessin gardé a été modifié ou abîmé, ALORS LE système DOIT l'ignorer sans rien en insérer dans
  la page (DON-09).
- SI la place manque ou si le navigateur bloque le stockage, ALORS LE système DOIT le dire et rester
  utilisable (DON-09).
- SI le compte de leçons enregistré est illisible, ALORS LE système DOIT repartir de zéro.

## Hors périmètre

- Mesurer les écarts entre le dessin et le modèle (IMG-10).
- Garder plusieurs projets en cours, ou l'historique des séances.
- Points, badges, séries ou classement.

## Questions ouvertes

- Exporter et importer ses dessins : dans la 0.4 ou plus tard ? Sans export, effacer les données du
  navigateur fait perdre la galerie.
