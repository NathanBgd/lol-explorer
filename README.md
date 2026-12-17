# LoL Explorer : moteur de recherche de parties League of Legends

Application **Angular 22** qui explore l'historique de parties d'un joueur de League of Legends avec
l'[API Riot Games](https://developer.riotgames.com/apis). Recherche par Riot ID, filtres, affichage en
liste ou en slider, et fenêtre de détail avec la minicarte des kills.

> **Pourquoi pas Flickr ?** Le sujet propose l'API Flickr, mais Flickr ne délivre plus de clé d'API aux
> comptes gratuits (« la création de clés API est actuellement désactivée pour les comptes gratuits »,
> réservée aux abonnés PRO). Le sujet autorise une autre API qui offre une recherche, des filtres et un
> détail : la correspondance point par point est détaillée plus bas.

## Guide pas à pas (pour le correcteur)

Aucune connaissance de League of Legends n'est nécessaire. Comptez 5 minutes.

### Étape 1 : installer le projet

Prérequis : **Node.js 22, 24 ou 26** (exigence d'Angular 22). Vérifiez avec `node -v`.

```bash
git clone https://github.com/NathanBgd/lol-explorer.git
cd lol-explorer
npm install
```

### Étape 2 : générer sa clé d'API Riot (gratuite)

1. Ouvrez <https://developer.riotgames.com>.
2. Cliquez sur **LOGIN** en haut à droite.
   - Vous avez un compte Riot (League of Legends, Valorant…) : connectez-vous avec.
   - Sinon : cliquez sur **Create account**. C'est gratuit (e-mail, date de naissance, mot de passe),
     et il n'y a pas besoin d'avoir joué.
3. La première fois, acceptez les conditions d'utilisation (*Terms of Service*).
4. Vous arrivez sur le **Dashboard**. Sinon, cliquez sur votre pseudo en haut à droite, puis sur **Dashboard**.
5. Dans le cadre **DEVELOPMENT API KEY** :
   - cochez la case **« Je ne suis pas un robot »** ;
   - cliquez sur **REGENERATE API KEY** (ou **GENERATE** si c'est la première clé).
6. Copiez la clé avec l'icône de copie à droite du champ. Elle ressemble à
   `RGAPI-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.

> ⚠️ **La clé expire au bout de 24 h.** Si l'application affiche « clé invalide ou expirée », revenez sur le
> Dashboard et cliquez de nouveau sur **REGENERATE API KEY**.
> Une clé toute neuve peut mettre **1 à 2 minutes** à être acceptée par Riot : si elle est refusée tout de
> suite après sa création, patientez un peu et réessayez.

### Étape 3 : placer la clé (deux possibilités, au choix)

**A. Dans l'application (le plus simple, aucun fichier à toucher)**

1. Lancez `npm start`, puis ouvrez <http://localhost:4200>.
2. Sans clé, l'application affiche l'écran **« Clé d'API Riot Games »**.
3. Collez la clé dans le champ, puis cliquez sur **Vérifier et enregistrer**.

La clé est testée auprès de Riot, puis gardée dans le navigateur (`localStorage`). Pour la changer plus tard,
utilisez le bouton **Clé API** en haut à droite.

**B. Dans le fichier de configuration**

1. Copiez le modèle :
   ```bash
   cp public/config.example.json public/config.json      # Linux / macOS / Git Bash
   copy public\config.example.json public\config.json    # Invite de commandes Windows
   ```
2. Ouvrez `public/config.json` et remplacez `RGAPI-VOTRE-CLE` par votre clé :
   ```json
   { "riotApiKey": "RGAPI-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" }
   ```
3. Lancez `npm start`, puis ouvrez <http://localhost:4200>.

`public/config.json` est dans le `.gitignore` : la clé n'apparaît dans **aucun commit**. Si une clé existe à
la fois dans le fichier et dans le navigateur, celle du navigateur passe en premier.

### Étape 4 : essayer

1. Sous la barre de recherche, cliquez sur l'exemple **« LeakMyTentacles, Vel'Koz (EUW) »**.
   Ou bien choisissez la région **EUW** à gauche et tapez `LeakMyTentacles#FNC`.
   C'est un joueur Maître sur le serveur européen (EUW), spécialiste du champion Vel'Koz.
2. Ses 10 dernières parties s'affichent. Cliquez sur une partie pour ouvrir son détail : joueur, équipes,
   minicarte, fil de la partie.
3. Ouvrez les **Filtres** (repliés par défaut), testez le mode **Slider** (flèches ← → du clavier) et la pagination.
4. Cliquez sur le ♡ d'une partie, puis sur **Favoris** en haut : la partie y est gardée.

### En cas de problème

| Message ou symptôme | Que faire |
|---|---|
| « La clé d'API Riot est invalide ou a expiré » | Régénérez la clé (étape 2), puis remplacez-la (étape 3, bouton **Clé API**). |
| « Limite de requêtes Riot atteinte » | La clé gratuite autorise 100 requêtes par 2 minutes : patientez 1 à 2 minutes. |
| « Impossible de joindre les serveurs de Riot » | Vérifiez la connexion Internet, puis cliquez sur **Réessayer**. |
| « Joueur introuvable » | Vérifiez la région (EUW pour LeakMyTentacles) et le tag après le `#`. |
| Le port 4200 est déjà pris | `npx ng serve --port 4300`, puis ouvrez <http://localhost:4300>. |

### Build de production

```bash
npm run build        # = ng build, résultat dans dist/lol-explorer/browser
```

Le build et le lancement fonctionnent aussi **sans clé** : l'application demande alors la clé à l'écran.

### Tests unitaires

```bash
npm test             # = ng test, avec Vitest (l'outil par défaut d'Angular 22). Pas besoin de clé.
```

33 tests, sans appel réel à Riot :
- **Recherche** : lecture du Riot ID, routes régionales, quand relancer une requête.
- **Filtres locaux et tri** : champion (accents et apostrophes ignorés), rôle, résultat, remakes ;
  liste des champions joués et ajout / retrait d'un champion par les puces.
- **Conversion des données Riot** : KDA, noms des files, rangs en français (Solo/Duo en premier), minutes de jeu.
- **Statistiques du joueur** : moyennes, KDA global, CS par minute, regroupement par champion, remakes ignorés.
- **Messages d'erreur** : 401/403, 404, 429, 5xx, panne réseau, délai dépassé.
- **Compteur de requêtes** : comptage route par route, remise à zéro au bout de 2 minutes.
- **`RiotApiService` avec un faux serveur** (`HttpTestingController`) : la clé part bien en paramètre
  `api_key`, et une erreur 401 remonte jusqu'à la page.

## Limites de requêtes de la clé de développement

| Limite | Valeur |
|---|---|
| Par seconde | **20 requêtes** toutes les 1 seconde |
| Par fenêtre de 2 minutes | **100 requêtes** toutes les 2 minutes |

Les limites s'appliquent **par route** (par exemple `euw1`, `kr`, `europe`, `asia`).

| Action | Requêtes Riot |
|---|---|
| Chercher un joueur | ~15 (compte, profil, rangs, maîtrises, liste des parties, 10 parties) |
| Page suivante | ~11 (liste + 10 parties) |
| Ouvrir le détail d'une partie | 1 à 2 (la timeline ; la partie et le joueur sont déjà en mémoire) |
| Changer un filtre local (tri, champion, rôle, résultat, taille d'image) | 0 |

**Compteur dans l'en-tête** : « 88 / 100 requêtes · retour à 100 dans 95 s ». Chez Riot, la fenêtre de
2 minutes démarre à la première requête, et à la fin le compte repart de zéro d'un coup (vérifié avec
l'en-tête `X-App-Rate-Limit-Count` : 1 requête à 0 s, 1 à 60 s, puis à 125 s le compte est revenu à 1).
Le navigateur n'a pas le droit de lire cet en-tête (CORS) : `RequestCounterService` fait donc le même
calcul lui-même, route par route, et affiche ce qui reste sur la route la plus utilisée. Le compte est
gardé dans `localStorage` (recharger la page ne le remet pas à zéro). C'est une estimation : un autre
onglet ou un autre ordinateur qui utilise la même clé n'est pas compté.

Pour rester sous les limites :
- 10 parties par page ;
- les parties et les profils déjà téléchargés sont gardés en mémoire (une partie finie ne change plus) ;
- les filtres locaux ne relancent pas de requête ;
- la recherche pendant la frappe attend 500 ms sans frappe (`debounceTime`) ;
- un dépassement (HTTP 429) affiche un message clair qui invite à patienter.

## Correspondance avec le sujet

### Recherche et filtres (un seul formulaire réactif)

| Sujet (Flickr) | LoL Explorer | Côté |
|---|---|---|
| Champ de recherche par mots-clés | **Riot ID** (`Pseudo#TAG`) + **région** (EUW, KR, NA…) | API |
| Taille de l'image (petite, moyenne, grande) | **Taille des images** : icône (120 px), écran de chargement (308×560), splash art (1215×717) | local |
| Date d'upload min / max | **Date des parties** min / max (`startTime` / `endTime` de match-v5) | API |
| Tri (pertinence, date, intérêt…) | Date, meilleur KDA, dégâts, or, durée | local |
| Option NSFW | **Masquer les parties écourtées (remakes)** : un filtre de contenu « indésirable », sans équivalent adulte dans un jeu | local |
| Tags supplémentaires | **Champions** : puces cliquables au-dessus des parties, ou texte séparé par des virgules + **rôle** + **résultat** (victoire / défaite) | local |
| Appartenance à une galerie | **File de jeu** : classée solo, flex, normale, partie rapide, ARAM (`queue`) | API |

La recherche part pendant la saisie, avec `debounceTime` (500 ms) : pas une requête par lettre tapée,
et pas de requête si seul un filtre local a changé. Entrée lance la recherche tout de suite. Un validateur refuse une date de
début postérieure à la date de fin, et le Riot ID est validé (`Pseudo#TAG`).

**API ou local ?** L'API match-v5 ne sait filtrer que par file et par dates. Les autres filtres
s'appliquent à la page reçue, instantanément et sans coûter de requête. Le nombre de parties masquées
par les filtres s'affiche.

### Résultats
- [x] **Liste** : une carte par partie (visuel du champion, victoire ou défaite, KDA, CS, file, durée, objets).
      La mise en page s'adapte au format choisi (cartes larges, portraits ou lignes compactes).
- [x] **Slider** : splash art en grand, flèches gauche et droite, bande de vignettes, **navigation au clavier (← →)**.
- [x] Chaque partie affiche une image, un titre (le champion), un auteur (le joueur) et une date.
- [x] **Pagination** (« plus récentes / plus anciennes ») : l'API ne donne pas de total, seulement s'il reste des parties.
- [x] En-tête du joueur : icône, niveau, pseudo.
- [x] **Filtre par champion en un clic** : une puce par champion joué sur la page, au-dessus des statistiques (portrait + nombre de
      parties), plusieurs choix possibles, « Tous » pour tout réafficher. Les puces modifient le même champ
      du formulaire que la zone de texte des filtres : les deux restent synchronisés. Le filtre se vide quand
      on cherche un autre joueur.
- [x] **Statistiques du joueur, qui suivent les filtres** : elles sont calculées sur les parties affichées.
      Filtrer sur un champion ou sur les victoires met à jour les stats aussitôt, sans requête.
  - rang classé avec son **emblème**, ses **LP**, ses victoires et défaites de la saison (et la Flex) ;
  - taux de victoire (anneau), KDA, CS par minute, dégâts et or par partie, durée moyenne ;
  - meilleur KDA (un clic ouvre la partie) et champions joués avec leur taux de victoire.
- [x] États lisibles : invitation, squelettes pendant le chargement, aucun résultat, erreur avec « Réessayer ».

### Fenêtre de détail (clic sur une partie)
Ce qu'on sait déjà de la partie s'affiche tout de suite ; le reste est chargé dans `ngOnInit`, avec des
requêtes **en parallèle** grâce à `forkJoin` :

| Sujet (Flickr) | LoL Explorer | Méthode Riot |
|---|---|---|
| Nom de l'auteur | **Le joueur** : Riot ID, icône, niveau, rangs | `account-v1`, `summoner-v4`, `league-v4` |
| Autres photos de l'auteur | **Ses 8 champions les plus joués** (niveau et points de maîtrise) | `champion-mastery-v4` |
| Commentaires de la photo | **Le fil de la partie** : kills, dragons, larves, Héraut, Baron, tours, inhibiteurs, minute par minute. Filtres « Tout / Le joueur / Objectifs » | `match-v5` timeline |
| Position géographique | **La minicarte** de la Faille de l'invocateur (ou de l'Abîme hurlant), avec les kills, les morts du joueur et les objectifs à leur position exacte | `match-v5` timeline (`position.x/y`) |
| Autres éléments | Les 10 joueurs par équipe : champion, niveau, sorts, KDA, CS, dégâts, or, vision, objets ; objectifs par équipe ; patch ; carte | `match-v5`, Data Dragon |

Les éléments facultatifs (pas de timeline pour une vieille partie, joueur non classé) donnent une
section vide ou un message, pas une erreur. La fenêtre utilise l'élément natif `<dialog>` : Échap ou un
clic sur le fond la ferment, et le focus y reste.

### Bonus
- [x] **Pagination** (voir plus haut).
- [x] **Parties favorites** : le ♡ garde une partie d'une visite à l'autre (`localStorage`), page `/favoris`.
- [x] **Routing** : deux pages, `/` (recherche) et `/favoris`. La dernière recherche est gardée quand on
      passe de l'une à l'autre (service `SearchStateService`).
- [x] Rendu **responsive** (testé à 390 px de large) et thème inspiré du client LoL.
- [x] **Modèles typés, sans `any`** : types des réponses brutes Riot d'un côté (`riot-api.model.ts`),
      modèles de l'application de l'autre (`match.model.ts`).
- [x] **Configuration externalisée** (`public/config.json`).
- [x] **Tests unitaires** Vitest (voir « Tests unitaires »).
- [x] Joueurs d'exemple cliquables pour tester en un clic.
- [x] **Compteur des requêtes restantes** dans l'en-tête (voir « Limites de requêtes »).
- [ ] **SSR, volontairement non activé.** Le cours conseille de répondre « non » au SSR à la création du
      projet, et il n'apporterait presque rien ici. La clé d'API est lue dans le navigateur
      (`localStorage` ou `config.json`), et toutes les données dépendent du joueur cherché : le serveur
      ne pourrait envoyer que la coquille vide de la page.

## Gestion des erreurs

Le service laisse passer les erreurs HTTP ; les pages les affichent avec la fonction
`getErrorMessage()` (`utils/error-message.ts`), qui traduit chaque cas en message lisible :

| Cas | Message affiché |
|---|---|
| Clé invalide ou expirée (401 / 403) | « La clé d'API Riot est invalide ou a expiré (une clé de développement ne dure que 24 h)… » |
| Joueur introuvable (404) | « Joueur introuvable : vérifiez le pseudo, le tag (après le #) et la région. » |
| Limite de requêtes (429) | « Limite de requêtes Riot atteinte (100 requêtes toutes les 2 minutes)… Patientez une minute… » |
| Panne réseau (status 0) | « Impossible de joindre les serveurs de Riot. Vérifiez votre connexion Internet… » |
| Délai de 15 s dépassé | « Les serveurs de Riot mettent trop de temps à répondre… » |
| Serveurs Riot en panne (5xx) | « Les serveurs de Riot rencontrent un problème (erreur 503)… » |

## Architecture

```
src/app/
├── app.ts / app.html / app.config.ts / app.routes.ts
├── models/
│   ├── search.model.ts          critères de recherche, listes des options, régions Riot
│   ├── match.model.ts           modèles de l'application (partie, joueur, détail)
│   └── riot-api.model.ts        types des réponses brutes de Riot
├── services/
│   ├── riot-api.service.ts      SEUL point d'accès à l'API Riot
│   ├── data-dragon.service.ts   données du jeu : noms et images (CDN public, sans clé)
│   ├── config.service.ts        clé d'API (config.json ou navigateur)
│   ├── favorites.service.ts     parties favorites (localStorage)
│   ├── request-counter.service.ts  compteur des requêtes restantes
│   └── search-state.service.ts  dernière recherche, gardée entre les deux pages
├── utils/
│   ├── match-mapper.ts          réponses Riot → modèles de l'application
│   ├── match-filters.ts         filtres locaux et tri
│   ├── player-stats.ts          statistiques du joueur sur les parties affichées
│   └── error-message.ts         erreurs HTTP → messages lisibles
├── pipes/                       duration (32 min 14 s), clock (12:34)
├── pages/
│   ├── search-page/             page « / » : le formulaire réactif et les résultats
│   └── favorites-page/          page « /favoris »
└── components/
    ├── search-bar/              Riot ID + région
    ├── filters/                 champs de filtrage
    ├── champion-filter/         filtre par champion (puces)
    ├── player-card/             carte du joueur
    ├── player-stats/            statistiques et rang du joueur
    ├── match-list/              affichage en liste
    ├── match-slider/            affichage en slider
    ├── match-detail/            fenêtre de détail
    ├── minimap/                 carte des kills et objectifs
    ├── pagination/
    ├── favorite-button/
    └── api-key-form/            écran de la clé d'API
```

- **Aucun composant n'utilise `HttpClient`** : les appels passent par `RiotApiService` (API Riot) et
  `DataDragonService` (données du jeu, sans clé).
- **Les pages** gardent l'état (`signal` : `result`, `loading`, `errorMessage`) et appellent le service avec
  `subscribe({ next, error })`. **Les composants** affichent ce qu'ils reçoivent (`input()`) et préviennent
  la page (`output()`).
- `SearchPage` crée **un seul formulaire réactif typé** (`riotId`, `platform` et un sous-groupe `filters`) ;
  `SearchBar` et `Filters` en reçoivent chacun une partie.
- Une nouvelle recherche annule la précédente (`unsubscribe`) : une réponse lente ne peut pas remplacer
  une réponse plus récente.
- Les routes Riot sont calculées depuis la région : `euw1` → `europe`, `kr` → `asia`, `oc1` → `sea`…
- La clé est envoyée en paramètre `api_key` : le CORS de Riot n'autorise pas l'en-tête `X-Riot-Token`
  pour un appel depuis le navigateur.

### Notions du cours utilisées

| Notion | Où |
|---|---|
| Composants standalone, `input()` / `output()` | tous les composants (`[match]`, `(selectMatch)`, `(closed)`…) |
| Signals, `computed`, `linkedSignal` | pages, slider (`linkedSignal` : retour à la 1ʳᵉ partie quand la liste change) |
| `@if`, `@for` (avec `track` et `@empty`), `[class]`, `[style]` | tous les templates |
| Pipes natifs (`date`, `number`) + pipes maison (`duration`, `clock`), locale `fr` | cartes, détail |
| Services `@Service()` (nouveauté Angular 22) + `inject()` | `services/` |
| `HttpClient` + Observables + RxJS (`switchMap`, `forkJoin`, `map`, `catchError`, `timeout`) | `RiotApiService` |
| Cycle de vie : `ngOnInit`, `ngAfterViewInit` | `MatchDetailDialog` (chargement, ouverture du `<dialog>`) |
| Formulaire réactif typé (`FormBuilder`), validateurs + **validateur personnalisé** (dates) | `SearchPage`, `ApiKeyForm` |
| `valueChanges` + `debounceTime` | recherche pendant la frappe |
| **Routing** : `app.routes.ts`, `<router-outlet>`, `routerLink`, `routerLinkActive`, redirection `**` | `app.html`, `FavoritesPage` |
| Tests unitaires avec **Vitest** (par défaut en Angular 22), `TestBed`, `HttpTestingController` | `*.spec.ts` |

## Limites

- La clé de développement **expire toutes les 24 h** (voir plus haut).
- Les dates ne filtrent que les parties jouées après le 16 juin 2021 (limite de match-v5).
- Les filtres locaux (champion, rôle, résultat) s'appliquent à la page de 10 parties affichée : une page
  peut donc montrer moins de 10 parties.
- Les emblèmes de rang viennent de CommunityDragon (copie publique non officielle des fichiers du jeu),
  car Data Dragon ne les fournit pas.
- La minicarte n'existe que pour la Faille de l'invocateur et l'Abîme hurlant (ARAM).
- Les favoris sont gardés dans le navigateur : ils ne suivent pas d'un ordinateur à l'autre.

---

*LoL Explorer n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque
ayant officiellement participé à la production ou à la gestion de League of Legends. League of Legends et
Riot Games sont des marques déposées de Riot Games, Inc.*
