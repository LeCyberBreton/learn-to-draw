# Publication

[Spécifications](specifications.md) › Publication

L'application est un site statique publié par **Cloudflare** (ARC-03) : un
Worker qui ne sert que des fichiers, sans code serveur. Il n'y a pas d'étape de construction :
`npx wrangler deploy` envoie tel quel le dossier `site/`. Les tests, les outils et la
documentation restent dans le dépôt et ne sont pas en ligne. GitHub Actions ne sert qu'aux
contrôles avant fusion ([CTL](../specs/11_controles.md#ci)) ; les règles de déploiement générales sont
dans [la spec de déploiement](../specs/8_deploiement.md) et [le profil Cloudflare Workers](../profils/cloudflare_workers.md).

**Aucun identifiant de compte dans le dépôt.** `wrangler.jsonc` ne contient pas `account_id`
([CFW-010](../profils/cloudflare_workers.md#configuration)) ; l'adresse publique utilise le sous-domaine
de compte `lecyberbreton` ([CFW-022](../profils/cloudflare_workers.md#déploiement)).

Tout est décrit dans `wrangler.jsonc`, à la racine :

| Clé                         | Valeur            | Rôle                                                                 |
| --------------------------- | ----------------- | -------------------------------------------------------------------- |
| `name`                      | `learn-to-draw`   | Nom du projet dans Cloudflare : les deux doivent être identiques.    |
| `assets.directory`          | `./site`          | Le dossier publié.                                                   |
| `assets.not_found_handling` | `single-page-application` | Une adresse inconnue renvoie la page de l'application.       |
| `workers_dev`               | `true`            | Adresse `https://learn-to-draw.<compte>.workers.dev`.                |
| `previews`                  | `{}`              | Requis par `npx wrangler preview` (aperçus des autres branches) ; vide, rien ne diffère de la production. |

## Mise en place (une seule fois)

Dans le tableau de bord Cloudflare : *Workers & Pages › Créer › Importer un dépôt Git*, choisir
`LeCyberBreton/learn-to-draw`, puis saisir :

| Réglage                          | Valeur                 |
| -------------------------------- | ---------------------- |
| Nom du projet                    | `learn-to-draw`        |
| Commande de construction (Build command) | vide          |
| Commande de déploiement (Deploy command) | `npx wrangler deploy` |
| Commande de déploiement des branches non principales (Non-production branch deploy command) | `npx wrangler preview` (proposée par défaut) |
| Chemin (Path / Root directory)   | `/`                    |
| Branche de production            | `main`                 |

Si le projet existe déjà, ces réglages sont dans *Workers & Pages › learn-to-draw › Paramètres ›
Builds*. Ensuite, chaque fusion dans `main` publie l'application ; une autre branche reçoit une
adresse d'aperçu, utile pour essayer une demande de fusion sur un téléphone.

Le journal de construction affiche « bun install » et « No packages! » : c'est normal, le
projet n'a aucune dépendance.

**Attention : commentaires de pull request.** L'intégration Git de Cloudflare ajoute à chaque
pull request un commentaire public dont les liens contiennent l'identifiant du compte Cloudflare
([CONF-012](../specs/2_confidentialite.md#secrets-et-identifiants-techniques)). Les contrôles du dépôt ne lisent
pas les commentaires. Deux voies : désactiver ces commentaires dans les réglages de construction
du Worker s'ils le permettent, ou publier depuis GitHub Actions dans l'environnement `production`
([DEP-020](../specs/8_deploiement.md#déploiement-automatique)), sans l'intégration Git de Cloudflare.

## Publication à la main

```sh
npx wrangler login     # une fois
npx wrangler deploy
```

Pour vérifier sans rien envoyer : `npx wrangler deploy --dry-run` doit lire les fichiers de
`site/`. Pour essayer en local avec les mêmes règles que Cloudflare (en-têtes, redirections) :
`npx wrangler dev`, puis <http://localhost:8787>.

## À chaque version

1. Lancer `npm test`.
2. Changer la version au même endroit dans `package.json` et dans `VERSION` de `site/sw.js`,
   et déplacer les notes de « Non publié » vers la nouvelle version dans `CHANGELOG.md`
   (un test vérifie que les trois concordent, ARC-02).
3. Fusionner dans `main` : Cloudflare publie. Puis étiqueter le commit `vMAJEUR.MINEUR.CORRECTIF`.

Changer `VERSION` est indispensable : c'est ce qui renomme le cache hors ligne et remplace
l'ancien sur les appareils (HL-02).

## En-têtes et redirections

`site/_headers` est lu par Cloudflare et n'est pas publié lui-même :

- une politique de sécurité du contenu stricte (NF-04) : scripts et styles du site seulement,
  images `blob:` et `data:` pour les photos et les icônes ;
- `Cache-Control: no-cache` sur `sw.js`, pour qu'une nouvelle version soit vue dès la visite
  suivante.

Cloudflare redirige `/index.html` vers `/`. Le service worker garde donc la page sous `./`
seulement : une réponse redirigée ne peut pas servir une page hors connexion (un test le vérifie).
