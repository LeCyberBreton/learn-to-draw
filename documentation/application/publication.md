# Publication

[Spécifications](specifications.md) › Publication

L'application est un site statique publié par **Cloudflare** (ARC-03) : un
Worker qui ne sert que des fichiers, sans code serveur. Il n'y a pas d'étape de construction :
`wrangler deploy` envoie tel quel le dossier `site/`. Les tests, les outils et la
documentation restent dans le dépôt et ne sont pas en ligne. GitHub Actions contrôle chaque
pull request ([CTL](../specs/11_controles.md#ci)) et publie après chaque fusion dans `main`
(workflow `deploy`) ; les règles de déploiement générales sont dans
[la spec de déploiement](../specs/8_deploiement.md) et [le profil Cloudflare Workers](../profils/cloudflare_workers.md).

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

## Publication automatique

Le workflow `.github/workflows/deploy.yml` se lance à chaque fusion dans `main`
([DEP-020](../specs/8_deploiement.md#déploiement-automatique)), dans l'environnement GitHub
`production`. Il installe Wrangler (`npm ci`), lance `npm run test:app`, puis exécute
`wrangler deploy`. Il ne se lance jamais depuis une autre branche : les autres branches ne sont
pas publiées. Le message de la version envoyée à Cloudflare est l'empreinte du commit de `main`
qui l'a produite ([DEP-031](../specs/8_deploiement.md#production)) ; l'onglet *Environments* du
dépôt liste aussi chaque déploiement avec son commit.

**Wrangler est la seule dépendance du dépôt** ([CHA-001](../specs/9_dependances.md#bibliothèques)) :
c'est l'outil officiel de Cloudflare pour envoyer un Worker, et l'action qui l'enveloppe
(`cloudflare/wrangler-action`) n'est pas autorisée par
[GH-030](../specs/3_reglages_github.md#dépôt--actions--general). Sa version est fixée dans
`package.json` et `package-lock.json`, installée sans scripts (`.npmrc`), mise à jour par
Dependabot et examinée par le contrôle `dependency review`
([CHA-002 à CHA-004, CHA-010, CHA-011](../specs/9_dependances.md)). Elle sert à publier seulement :
`site/` reste sans bibliothèque (NF-01), et `npm test` n'a rien à installer.

Les journaux du workflow n'affichent ni jeton ni identifiant de compte
([DEP-022](../specs/8_deploiement.md#déploiement-automatique)) : les deux valeurs sont des secrets
de l'environnement, que GitHub masque. Ne jamais coller un journal brut dans une pull request ou
un ticket (PR-013).

## Mise en place (une seule fois)

1. **Cloudflare** : créer un jeton d'API à partir du modèle *Edit Cloudflare Workers*, limité à
   ce seul compte ([CFW-021](../profils/cloudflare_workers.md#déploiement)), et relever
   l'identifiant du compte. Le sous-domaine du compte est `lecyberbreton` (CFW-022). Le Worker
   `learn-to-draw` existe déjà ou est créé par le premier déploiement.
2. **GitHub** : dans *Settings › Environments*, l'environnement `production` est limité à la
   branche `main` ([GH-050](../specs/3_reglages_github.md#dépôt--environments-et-secrets)) et
   contient deux secrets : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` (GH-051, CFW-020).
3. **L'intégration Git de Cloudflare reste déconnectée** (*Workers & Pages › learn-to-draw ›
   Paramètres › Builds*) : elle publierait une seconde fois chaque fusion et ajouterait à chaque
   pull request un commentaire public dont les liens contiennent l'identifiant du compte
   ([CONF-012](../specs/2_confidentialite.md#secrets-et-identifiants-techniques)). Les contrôles
   du dépôt ne lisent pas les commentaires.
4. Fusionner une modification dans `main`, puis ouvrir l'onglet *Actions* : le workflow `deploy`
   doit finir au vert, et l'adresse `https://learn-to-draw.lecyberbreton.workers.dev` afficher
   l'application.

Un déploiement qui échoue se relance depuis l'onglet *Actions* (*Re-run failed jobs*). Si le
jeton est refusé, le recréer et remplacer le secret : rien d'autre à changer.

## Publication à la main

```sh
npm ci                 # une fois par clone : installe Wrangler
npx wrangler login     # une fois
npx wrangler deploy
```

Cette voie est réservée aux urgences : un déploiement à la main n'est pas relié à un commit de
`main` ([DEP-031](../specs/8_deploiement.md#production)). Le suivant, lancé par `main`,
le remplace.

Pour vérifier sans rien envoyer : `npx wrangler deploy --dry-run` doit lire les fichiers de
`site/`. Pour essayer en local avec les mêmes règles que Cloudflare (en-têtes, redirections) :
`npx wrangler dev`, puis <http://localhost:8787>.

## À chaque version

1. Lancer `npm test`.
2. Changer la version au même endroit dans `package.json` et dans `VERSION` de `site/sw.js`,
   et déplacer les notes de « Non publié » vers la nouvelle version dans `CHANGELOG.md`
   (un test vérifie que les trois concordent, ARC-02).
3. Fusionner dans `main` : le workflow `deploy` publie. Puis étiqueter le commit `vMAJEUR.MINEUR.CORRECTIF`.

Changer `VERSION` est indispensable : c'est ce qui renomme le cache hors ligne et remplace
l'ancien sur les appareils (HL-02).

## En-têtes et redirections

`site/_headers` est lu par Cloudflare et n'est pas publié lui-même :

- une politique de sécurité du contenu stricte (NF-04) : scripts, styles et connexions du site
  seulement (PRV-01), images `blob:` et `data:` pour les photos et les icônes ;
- le HTTPS imposé pendant un an, `Strict-Transport-Security: max-age=31536000`
  ([SEC-031](../specs/4_securite.md#en-têtes-http)) ;
- des permissions minimales (PRV-03) : caméra réservée au site, position et micro interdits ;
- `Cache-Control: no-cache` sur `sw.js`, pour qu'une nouvelle version soit vue dès la visite
  suivante.

Un test compare ces en-têtes à la liste attendue : les changer demande de changer aussi le test.

Cloudflare ajoute lui-même deux en-têtes, `NEL` et `Report-To`, absents de `site/_headers` (constaté sur le
site en ligne le 28 décembre 2026). Ils demandent au navigateur de signaler à Cloudflare les chargements
ratés, et eux seuls (`success_fraction` à 0). La consigne vaut 7 jours après chaque visite. Seuls les
navigateurs issus de Chromium, comme Chrome et Edge, la suivent. `connect-src` ne bloque pas ces envois :
ils viennent du navigateur, pas de la page. La documentation de Cloudflare permet de les couper par zone,
c'est-à-dire pour un domaine géré dans le compte ; aucun réglage n'a été trouvé pour une adresse
`workers.dev`. L'écran « Vie privée » les annonce donc (PRV-05).

Cloudflare redirige `/index.html` vers `/`. Le service worker garde donc la page sous `./`
seulement : une réponse redirigée ne peut pas servir une page hors connexion (un test le vérifie).
