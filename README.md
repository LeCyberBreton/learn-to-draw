# ✏️ Apprendre à dessiner

Ta photo devient une leçon de dessin sur papier, pas à pas. Une application web installable,
pour les enfants, les ados, les adultes et les seniors.

Gratuit · Sans publicité · Sans compte · Sans IA · Fonctionne hors connexion · Les photos
restent sur l'appareil

### État : prototype (version 0.1.1)

L'application permet déjà :

- de choisir son niveau : l'âge règle le ton, la taille des textes et la durée des étapes ;
  l'expérience règle le nombre d'aides ;
- de choisir une photo, ou d'essayer avec l'image d'exemple ;
- de construire son dessin sur papier en cinq étapes, découpées en petites sous-étapes : placer, tracer,
  ombrer, affiner, nuancer. Les enfants en ont trois, jusqu'aux couleurs. Chaque sous-étape a une consigne,
  le « pourquoi », de l'aide si ça coince et un petit exemple dessiné ;
- de mettre l'image à l'envers, de masquer la grille, de régler le détail des contours ;
- de l'installer sur l'écran d'accueil et de s'en servir sans connexion.

### Pourquoi cette application

Aucune application trouvée ne transforme *ta* photo en vraie leçon de dessin pas à pas,
adaptée à ton âge, hors ligne et sans abonnement. Les applis de leçons imposent leurs sujets,
les applis de calque ne guident pas, les outils d'atelier sont faits pour les initiés.
Ici, le téléphone sert de modèle et de coach ; on dessine sur une vraie feuille.

## Technologies

HTML, CSS et JavaScript standards, sans dépendance ni étape de construction. Publication sur
Cloudflare Workers (fichiers statiques), par GitHub Actions avec Wrangler, qui sert à publier seulement. Profils du modèle activés :
[Node.js](documentation/profils/node.md) et
[Cloudflare Workers](documentation/profils/cloudflare_workers.md).

## Documentation

- [Spécifications de l'application](documentation/application/specifications.md) : ce que fait
  l'application, exigence par exigence.
- [Architecture](documentation/application/architecture.md) : les fichiers, le traitement
  d'image, le mode hors ligne.
- [Conventions de l'application](documentation/application/conventions.md) : code, textes, versions.
- [Publication](documentation/application/publication.md) : Cloudflare et GitHub Actions.
- [Index des spécifications du modèle](documentation/specs/0_index.md) : confidentialité,
  commits, pull requests, contrôles.
- [Notes de version](CHANGELOG.md).

## Installation pour le développement

Prérequis : Git, Node.js 22 ou plus récent, Python 3 (pour le serveur local). Aucune
dépendance à installer, aucune étape de construction.

1. `git clone https://github.com/LeCyberBreton/learn-to-draw.git`
2. `cd learn-to-draw`
3. `npm run hooks:install` (une fois par clone), puis `npm start` et ouvrir <http://localhost:8000>

| Commande               | Rôle                                                           |
| ---------------------- | -------------------------------------------------------------- |
| `npm start`            | Sert le dossier `site/` en local                               |
| `npm test`             | Tests de l'application (traitement d'image, textes, site)      |
| `npm run check`        | Tous les contrôles : confidentialité, documentation, réglages, application |
| `npm run calibrate`    | Ouvre la page locale qui compare le score de complexité à un avis, sur ses propres photos |
| `npm run icons`        | Régénère les icônes PNG depuis `site/icons/icon.svg`           |

## Contribuer et signaler une faille

- [Guide de contribution](CONTRIBUTING.md)
- [Politique de sécurité](SECURITY.md)

Tout ce qui est publié ici est visible de tous : **n'envoyez aucune photo d'une personne
réelle** ni aucune donnée personnelle, y compris dans un ticket. Pour illustrer un problème,
utilisez l'image d'exemple de l'application.

## Licence

[GNU Affero General Public License v3.0](LICENSE).
