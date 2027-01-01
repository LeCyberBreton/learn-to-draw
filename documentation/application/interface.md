# Interface et qualité

[Spécifications](specifications.md) › Interface et qualité

Ce fichier décrit les écrans, les textes, l'accessibilité et les exigences techniques que la
version 0.2 ajoute, dont le zoom et la lecture à voix haute. Le recadrage, l'analyse et le score sont dans
[Préparation et analyse de l'image](analyse_image.md), avec le sens des états. Les étapes de la
leçon sont dans [Méthode de dessin](methode_dessin.md).

## Pourquoi

La version 0.2 ajoute des écrans avant la leçon. Ils doivent rester simples pour un enfant comme
pour un senior, se commander sans geste précis et fonctionner sans connexion.

## Récits

- En tant que senior, je veux de grands textes et des boutons à la place des gestes afin
  d'utiliser l'application sans aide.
- En tant qu'enfant, je veux des phrases courtes afin de comprendre seul quoi faire.
- En tant que personne qui lit avec peine, je veux écouter les consignes afin de garder les yeux
  sur mon dessin.
- En tant que parent, je veux savoir ce qui est gardé et où afin de laisser mon enfant utiliser
  l'application.

## Écrans (UX)

Le parcours devient : accueil, import, recadrage, score, résultat, feuille, analyse, rendu final, étapes, fin.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| UX-01 | Un écran d'accueil. | Il propose « Nouveau projet » et « Réglages », sans bouton inactif, et « Reprendre » s'il y a un projet gardé ([UX-02](seance.md#reprendre-un-projet-prj-ux-niv), Prévu 0.3). « Mes dessins » est dessous, plus discret ([SUI-01](progression.md#garder-ses-dessins-sui-don), Prévu 0.4). Au premier lancement, l'écran de niveau s'ouvre d'abord, puis l'accueil. | Fait 0.1.8 |
| UX-05 | Des messages d'erreur utiles. | Chaque message dit ce qui s'est passé, pourquoi si c'est utile, et quoi faire, au ton de l'âge et sans code technique. | Fait 0.1.6 |
| UX-09 | Téléphone et tablette. | Vaut pour les écrans qui montrent l'image : recadrage, feuille, rendu final et leçon. Moins de 600 px : une colonne. De 600 à 767 px : image à gauche, consigne à droite. À partir de 768 px : image sur 60 % de la largeur, consigne et outils sur 40 %. À côté de l'image, la consigne vient avant les outils, et l'image reste à l'écran quand la page défile. Vérifié à 360, 600, 768 et 1 024 px, dans les deux sens. | Fait 0.1.30 |
| UX-11 | Agrandir le modèle. | Dans chaque sous-étape et sur le rendu final, l'image s'agrandit avec deux doigts, un double appui, les boutons « + », « − » et « Recentrer », ou le clavier. Elle se déplace aussi avec des boutons fléchés (ACC-05). Au maximum, une case entière remplit le cadre de l'image, en largeur ou en hauteur ; l'image ne laisse jamais de vide dans son cadre. Tant qu'elle est entière, un doigt fait défiler la page. | Fait 0.1.22 |
| UX-13 | Comparer le même endroit. | Le zoom et la position sont gardés d'une sous-étape à l'autre et vers le rendu final. Le petit rendu final, à côté de l'étape, montre le même endroit. Le nom de la case au centre, comme « C3 », reste affiché, avec les lettres et les numéros de la grille. Une nouvelle leçon repart de l'image entière, comme la fermeture du mode case par case (ETA-12). | Fait 0.1.22 |
| UX-12 | Rien hors de l'écran. | Aucun défilement horizontal à 320 px de large ni avec un zoom de 200 %. Sur un petit écran, l'en-tête passe à la ligne et défile avec la page. | Fait 0.1.7 |

## Textes par âge (ENF, SEN, NIV)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ENF-01 | Phrases courtes pour les enfants. | Une consigne a au plus deux phrases, de 12 mots au plus ; un test les mesure. Un message d'erreur a trois phrases, une par partie (UX-05). | Fait 0.1.6 |
| ENF-02 | Une icône et un mot. | Chaque bouton principal a les deux, en-tête et fenêtre d'installation compris ; un test le vérifie. | Fait 0.1.8 |
| ENF-03 | Encourager sans comparer. | Ni point, ni classement, ni comparaison entre personnes. | Fait 0.1.6 |
| ENF-04 | Aider à choisir une image. | Un message encourage les enfants à prendre une image simple ; il rappelle que le choix revient à l'adulte qui accompagne. | Fait 0.1.27 |
| ENF-05 | Aucun lien sortant. | Aucun lien ne mène hors de l'application, au niveau Enfant comme aux autres ; le seul lien, caché, enregistre la copie des dessins ([EXP-02](progression.md#copie-des-dessins-exp), Prévu 0.4) ; un test le vérifie. | Fait 0.1.9 |
| NIV-09 | Vocabulaire adapté. | Chaque terme de dessin utilisé a une forme pour chacun des quatre âges. | Fait 0.1.6 |
| SEN-01 | Grands textes pour les seniors. | 21 px et cibles de 58 px sur tous les écrans, sans texte plus petit ; dans les dessins, 21 px dès que la largeur le permet. Une taille de texte plus grande, réglée dans le navigateur, est respectée à tout âge. | Fait 0.1.7 |
| SEN-03 | Expliquer les termes. | Pour les adultes et les seniors, un terme de dessin est expliqué en une phrase à sa première apparition dans un projet. Jusqu'aux projets enregistrés, un projet est une leçon : l'explication reste à l'étape où le terme apparaît d'abord. | Fait 0.1.6 |
| SEN-05 | Moins de gestes. | Aucune fonction n'exige un double appui, un appui long ou deux doigts : chacune a un bouton, zoom de la leçon compris (UX-11). | Fait 0.1.11 |
| SEN-06 | Peu de choix. | Au plus quatre boutons principaux par écran, bandeau de mise à jour ou message hors connexion compris ; un test les compte. L'en-tête, les choix du niveau et les outils du recadrage et de la leçon sont à part. | Fait 0.1.8 |

## Lecture à voix haute (VOI)

La voix est celle de l'appareil : aucun fichier audio ni bibliothèque n'est ajouté. Certains
navigateurs proposent aussi des voix distantes, qui envoient le texte à un serveur. Elles sont
exclues. Sur Android, Chrome déclare locales toutes les voix du système : c'est alors le moteur vocal choisi
dans les réglages de l'appareil qui décide. Seules les consignes affichées lui sont confiées, jamais la photo.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| VOI-01 | Écouter les explications. | « Écouter » lit le geste, puis les autres textes ouverts, dont la grille à tracer (GRI-02). Le texte lu est le texte affiché, qui reste toujours complet. | Fait 0.1.23 |
| VOI-02 | Une voix locale seulement. | Seule une voix française dont `localService` est vrai est utilisée ; un test vérifie qu'une voix distante n'est jamais choisie, même si elle est la seule. | Fait 0.1.23 |
| VOI-03 | Commander la lecture. | « Pause », « Réécouter » et « Plus lentement » apparaissent pendant la lecture. Après une pause, « Reprendre » relit la phrase depuis son début. La lecture s'arrête quand on change de sous-étape ou d'écran. | Fait 0.1.23 |
| VOI-04 | Suivre en lisant. | La phrase lue est surlignée, et pas seulement par la couleur. | Fait 0.1.23 |
| VOI-05 | Lire sans toucher l'écran. | Une option lit chaque nouvelle sous-étape. Elle est éteinte d'office et se trouve dans les réglages. L'écran de niveau la propose aussi aux enfants et aux seniors, dès le premier lancement, si une voix est là. Un rappel l'accompagne pour qui utilise déjà un lecteur d'écran (ACC-08). | Fait 0.1.23 |
| VOI-06 | Aider si la voix manque. | Sans voix française locale, une aide pour en installer une remplace « Écouter » ; la leçon fonctionne sans. | Fait 0.1.23 |

## Accessibilité (ACC)

Le niveau visé est WCAG 2.2 AA.

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| ACC-05 | Une alternative à chaque glissement. | Le cadre et ses poignées se déplacent aussi avec des boutons fléchés et les flèches du clavier, pour le même résultat ; un test compare. Toucher une poignée la choisit, et un texte dit ce que les flèches déplacent. Le zoom de la leçon suit la même règle (UX-11). | Fait 0.1.11 |
| ACC-06 | Taille des cibles (étend ACC-01). | 44 px au moins, 52 px pour les enfants, 58 px pour les seniors, petits boutons compris ; 8 px entre deux cibles ; un test lit la CSS. Les poignées du cadre suivent la même règle (CAD-02). | Fait 0.1.7 |
| ACC-07 | Contraste (étend ACC-02). | 4,5:1 pour le texte, 7:1 pour les seniors, 3:1 pour les éléments graphiques ; un test les calcule depuis la CSS. | Fait 0.1.7 |
| ACC-08 | Lecteurs d'écran. | Chaque commande a un nom ; un changement d'étape ou d'écran place le focus sur le titre, qui contient « Étape n sur N » pendant la leçon. L'avancement de l'analyse est annoncé tous les quarts (ANA-03). | Fait 0.1.7 |
| ACC-10 | Pas de limite de temps. | Aucune action n'expire. Un message temporaire reste au moins 8 secondes, et jusqu'à sa fermeture pour les seniors. | Fait 0.1.2 |
| ACC-11 | Clavier. | Tout se fait au clavier, dans l'ordre visuel, avec un contour de focus de 3 px au moins ; les flèches changent un choix. | Fait 0.1.7 |
| ACC-14 | Vérifier à la main. | Avant la version 0.2.0, le parcours complet est fait avec TalkBack et VoiceOver. | Prévu 0.2 |

## Langue (I18N)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| I18N-01 | Aucun texte en dur. | Tout texte visible ou lu par un lecteur d'écran vient du fichier de langue ; un test le vérifie dans `site/`. Le titre, la description de la page et le manifeste, lus sans JavaScript, répètent ce fichier à l'identique ; un test les compare. | Fait 0.1.5 |
| I18N-02 | Un fichier par langue. | Le français est dans `site/js/texts/fr.js`, qui sert de référence pour les clés. | Fait 0.1.5 |
| I18N-03 | Des phrases entières. | Les valeurs variables ont un emplacement nommé (« Étape {n} sur {total} ») ; les pluriels passent par `Intl.PluralRules`. | Fait 0.1.5 |
| I18N-05 | Préparer des textes plus longs. | Un test produit une pseudo-langue (accents, textes allongés de 30 %) et vérifie qu'elle a les mêmes clés et emplacements que le français. Les débordements se vérifient à la main, dans chaque pull request qui change l'affichage. | Fait 0.1.5 |
| I18N-07 | Typographie par langue. | Les règles françaises sont dans les textes français, pas dans le code. | Fait 0.1.5 |

## Vie privée et hors connexion (PRV, OFF)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PRV-01 | Rien ne sort de l'appareil. | La politique de sécurité contient `connect-src 'self'` ; un test refuse tout appel réseau hors du service worker. Les rapports d'erreur réseau, demandés par l'hébergeur, y échappent et sont annoncés (PRV-05). | Fait 0.1.3 |
| PRV-02 | Aucun traceur. | Un test refuse toute adresse externe dans `site/`, sauf les espaces de noms XML et la licence. | Fait 0.1.3 |
| PRV-03 | Permissions minimales. | La caméra est réservée au site et au geste de la personne ; position et micro sont interdits ; un test lit l'en-tête. | Fait 0.1.3 |
| PRV-05 | Expliquer la vie privée. | Un écran, ouvert depuis les réglages et l'écran de niveau, dit aux quatre tons ce qui est gardé, où, et comment l'effacer avec les réglages du navigateur. Il dit aussi ce que reçoit l'hébergeur, rapports d'erreur réseau compris. Il se lit hors connexion. Il parle aussi du projet gardé à la demande, avec un bouton pour l'effacer (SUI-08, Prévu 0.3), et des dessins gardés (SUI-04, Prévu 0.4). | Fait 0.1.9 |
| OFF-01 | Tout fonctionne hors connexion (étend HL-01). | Réseau coupé, le parcours complet marche, du niveau à l'écran de fin ; un test vérifie que chaque fichier du site vient du cache. | Fait 0.1.9 |
| OFF-02 | Montrer l'état hors connexion. | Les réglages affichent « Prêt hors connexion : oui », ou « non » avec le nombre de fichiers gardés quand il est connu. Les fichiers qui manquent sont alors téléchargés. | Fait 0.1.9 |
| OFF-03 | Garder la liste complète. | Le test de HL-01 couvre aussi les nouveaux fichiers et dossiers du site. | Fait 0.1.2 |
| OFF-04 | Mettre à jour sans interrompre. | Une page ouverte n'est jamais rechargée sans accord. Le bandeau de HL-03 apparaît à l'accueil et à l'écran de fin, jamais pendant le recadrage ou la leçon, ni sur les écrans de réglages et de niveau, car la photo ouverte serait perdue. L'ancien cache est supprimé après l'accord. | Fait 0.1.2 |
| OFF-05 | Rassurer sans connexion. | « Hors connexion : tout fonctionne » s'affiche une fois par ouverture, sans bloquer, quand la connexion manque et que tous les fichiers sont gardés. Le message suit ACC-10 et ne s'affiche jamais avec le bandeau de mise à jour (SEN-06). | Fait 0.1.9 |
| OFF-06 | Garder un cache léger. | Moins de 1 Mo pour les fichiers du site ; un test le mesure. | Fait 0.1.31 |

## Performance, plateformes et tests (PERF, PLT, TST)

| Code | Exigence | Critère d'acceptation | État |
| ---- | -------- | --------------------- | ---- |
| PERF-01 | Rester léger. | La limite de 300 Ko pour tout le site (NF-02) est maintenue ; elle vaut pour le poids compressé. | Prévu 0.2 |
| PERF-02 | Démarrer vite. | Depuis le cache, premier affichage en moins de 1 seconde et application utilisable en moins de 2 secondes. | À confirmer 0.2 |
| PERF-04 | Un zoom fluide. | Au moins 30 images par seconde pendant le zoom et le déplacement, sans recalculer l'image ; à mesurer sur l'appareil de référence (PLT-01). | À confirmer 0.2 |
| PERF-05 | Ne pas figer l'interface. | Aucune tâche de plus de 50 ms sur le fil principal pendant une interaction ; à mesurer sur l'appareil de référence (PLT-01). | À confirmer 0.2 |
| PERF-06 | Maîtriser la mémoire. | Moins de 250 Mo pour une image de 24 mégapixels, image d'origine comprise (ANA-01). | À confirmer 0.2 |
| PERF-08 | Accepter les grandes images. | 24 mégapixels sont lus en réduction ; si le navigateur refuse, ou au-delà de 70 mégapixels, un message propose une image plus petite. Une image de moins de 100 pixels de côté, ou plus de 10 fois plus longue que large, est refusée avec un message. | Fait 0.1.10 |
| PLT-01 | Appareil et navigateurs de référence. | Les durées se mesurent sur un Samsung Galaxy A42 5G. Navigateurs : les deux dernières versions majeures de Safari, Chrome, Edge et Firefox. | Prévu 0.2 |
| PLT-02 | S'adapter au navigateur. | Sans calcul hors du fil principal, l'analyse se fait par tranches et donne le même résultat ; un test simule ce cas. | Fait 0.1.15 |
| TST-01 | Des tests rapides. | `npm test` dure moins de 30 secondes, sans réseau ni dépendance. | Fait 0.1.3 |
| TST-04 | Un test par défaut corrigé. | Chaque correction ajoute un test, ou la pull request dit pourquoi c'est impossible. | Prévu 0.2 |

L'affichage se vérifie à la main : aucun outil de test dans un navigateur n'est ajouté au dépôt.
Ce choix évite une installation lourde pour un petit site ; il sera revu si les défauts
d'affichage se répètent.

## Codes regroupés

Ces codes sont réservés et couverts par une autre exigence, pour ne pas écrire deux fois la même
règle (DOC-006) : PRJ-02 par CAD-01, PRJ-03 par ANA-03, PRJ-04 par CPX-03, PRJ-12 par ERR-01,
PERF-03 par ANA-15, PLT-04 par UX-09, PRV-07 par [les critères de confidentialité](../specs/2_confidentialite.md).
