# CookNote

**CookNote** est une application mobile **React Native** pensée pour les étudiants qui cuisinent avec un petit budget. Elle regroupe trois usages au quotidien :

1. **Consulter et créer des recettes** (catalogue local, recherche, filtres, favoris) ;
2. **Préparer sa liste de courses** (ingrédients à acheter, que l'on coche) ;
3. **Tenir un carnet de cuisine** (photo d'un plat réalisé, note, commentaire).

L'application fonctionne **100 % hors ligne** : il n'y a ni serveur, ni base de données distante, ni appel réseau métier. Le catalogue de recettes est un simple fichier JSON embarqué dans l'application, et toutes les données personnelles (comptes, favoris, courses, carnet) sont stockées **sur le téléphone** grâce à [MMKV](https://github.com/mrousavy/react-native-mmkv).

Le projet est réalisé **en binôme**, sur **3 semaines**, dans le cadre du module React Native.

---

## Table des matières

- [Aperçu fonctionnel](#aperçu-fonctionnel)
- [Stack technique](#stack-technique)
- [Choix de la navigation](#choix-de-la-navigation)
- [Démarrage rapide](#démarrage-rapide)
- [Architecture](#architecture)
- [Structure du projet](#structure-du-projet)
- [Conventions de code](#conventions-de-code)
- [Workflow Git](#workflow-git)
- [Feuille de route (3 semaines)](#feuille-de-route-3-semaines)
- [Répartition de l'équipe](#répartition-de-léquipe)
- [Captures d'écran](#captures-décran)
- [Pièges à éviter](#pièges-à-éviter)
- [Dépannage](#dépannage)
- [Documentation complémentaire](#documentation-complémentaire)

---

## Aperçu fonctionnel

| Écran | Ce que l'utilisateur y fait |
| --- | --- |
| **Inscription / Connexion** | Crée un compte local ou se connecte. S'il est déjà connecté, il entre directement. |
| **Découvrir** | Recette du jour, catégories, recherche, filtres, détail d'une recette. |
| **Mes recettes** | Ses favoris et les recettes qu'il a créées. |
| **Courses** | Les ingrédients à acheter, cochés au fur et à mesure. |
| **Carnet** | Les plats réalisés, reliés à une recette (choisie dans la liste ou via un QR code). |
| **Profil** | Thème clair / sombre, statistiques, déconnexion. |

Parcours de démarrage : **inscription ou connexion ➜ application**. Les données sont cloisonnées par utilisateur : deux comptes sur le même téléphone ne partagent rien.

---

## Stack technique

- **React Native CLI** (pas Expo) — React Native `0.89.1`, React `19.3.0`
- **TypeScript** en mode `strict`
- **Zustand** pour l'état global (stores typés avec état + actions)
- **MMKV** (`react-native-mmkv`) pour la persistance locale rapide
- **React Navigation** (`native-stack` + `bottom-tabs`) pour la navigation
- **react-native-quick-crypto** pour le hachage des mots de passe (PBKDF2)
- **react-native-vision-camera** + **react-native-image-picker** pour le carnet (caméra, galerie, scan QR)
- **react-native-bootsplash** pour l'écran de démarrage

L'alias `@/` pointe vers `src/` (configuré dans `tsconfig.json` **et** `babel.config.js`).

---

## Choix de la navigation

Le projet utilise **React Navigation** (et non Expo Router). Justification :

- **Projet en React Native CLI** : l'énoncé attribue **2 points au CLI** (0 pour Expo). Expo Router suppose un projet Expo ; en CLI, React Navigation est la solution recommandée et supportée nativement.
- **Besoins couverts** : `@react-navigation/native-stack` pour les piles (`Découvrir → Catégorie → Détail`, `Mes recettes → Formulaire → Détail`, `Carnet → Nouvelle entrée → Détail`), `@react-navigation/bottom-tabs` pour les **4 onglets** de la partie privée, et une **modale** native pour le scan QR (`presentation: 'modal'`).
- **Typage fort** : les *param lists* sont déclarés en TypeScript (`AuthStackParamList`, `MainTabParamList`), ce qui rend les écrans et leurs paramètres **vérifiés à la compilation**.
- **Flux public / privé** : `RootNavigator` choisit la pile selon la session (`currentUser`), sans recharger l'application.

Organisation du dossier [src/navigation](src/navigation) : `RootNavigator` (aiguillage), `AuthStack` (connexion / inscription), `AppTabs` (les 4 onglets) et `types.ts` (paramètres typés).

---

## Démarrage rapide

### Prérequis

- Node.js `>= 22.11`
- JDK 17
- Android Studio + SDK Android (pour Android) ou Xcode (pour iOS)

### Installation

```sh
npm install
```

### Lancement

```sh
# 1. Démarrer Metro (dans un premier terminal)
npm start

# 2. Compiler et installer l'application (dans un second terminal)
npm run android   # Android
npm run ios       # iOS
```

### Vérifications

```sh
npx tsc --noEmit   # Vérification des types
npm run lint       # Vérification du style de code
npm test           # Tests
```

> **Important (Expo Go vs development build)** : ce projet utilise des modules natifs (MMKV, VisionCamera). Expo Go **ne suffit pas** ; il faut un **development build** ou, comme ici, un projet **React Native CLI** avec une compilation native complète.

---

## Architecture

L'architecture est organisée **en couches**. La règle essentielle est la suivante :

```
Écrans (ce que l'utilisateur voit)
   │
   ▼
Stores Zustand (la mémoire de l'application : état + actions)
   │                         │
   ▼                         ▼
Repository                persist + MMKV
(lit recipes.json)        (sauvegarde sur le téléphone)
```

> **Règle d'or : un écran ne lit JAMAIS directement le JSON ou MMKV. Il passe toujours par un store.**

Chaque couche a une responsabilité unique :

- **Écrans** (`src/screens`) : affichent l'interface et déclenchent des actions. Ils ne contiennent aucune logique de données.
- **Stores Zustand** (`src/store`) : portent l'état de l'application et orchestrent les appels au repository. Ils persistent certaines valeurs via MMKV.
- **Repository** (`src/repositories`) : simule un serveur, lit/écrit les données, introduit un délai réseau artificiel (300–800 ms) pour rendre les états de chargement réalistes.
- **Adaptateur de stockage** (`src/store/storage.ts`) : **seul** module autorisé à parler directement à MMKV.

Cette séparation permet de remplacer plus tard une source de données (par exemple passer du JSON local à une vraie API) sans modifier les écrans.

---

## Structure du projet

```
cooknote-app/
├── App.tsx                     # Point d'entrée : fournisseurs + navigation
├── index.js                    # Enregistrement du composant racine
├── src/
│   ├── components/             # Design system (Atomic Design)
│   │   ├── atoms/              # Text, Button, Input
│   │   ├── molecules/          # (à venir) ex. RecipeCard
│   │   ├── organisms/          # (à venir) ex. RecipeList
│   │   └── templates/          # AppLayout (zone sûre, header, clavier)
│   ├── hooks/                  # Hooks réutilisables (useTheme)
│   ├── navigation/             # Stacks, onglets et types de navigation
│   ├── repositories/           # Accès aux données (simule une API)
│   ├── screens/                # Écrans de l'application
│   │   └── auth/               # Inscription / Connexion
│   ├── store/                  # Stores Zustand + adaptateur MMKV
│   ├── theme/                  # Jetons de design (couleurs, espacements, typo)
│   ├── types/                  # Types du domaine (Recipe, User, ...)
│   └── utils/                  # Utilitaires (hachage des mots de passe)
├── android/                    # Projet natif Android
├── ios/                        # Projet natif iOS
├── tsconfig.json               # TypeScript strict + alias @/
└── babel.config.js             # Preset RN + alias @/
```

---

## Conventions de code

- **TypeScript strict** : on évite `any` et `@ts-ignore`.
- **Nommage** :
  - Composants et écrans : `PascalCase` (`SignInScreen.tsx`) ;
  - Hooks : `useXxx` (`useTheme.ts`) ;
  - Stores : `useXxxStore` (`useAuthStore.ts`) ;
  - Fonctions et variables : `camelCase`.
- **Imports** : utiliser l'alias `@/` plutôt que des chemins relatifs profonds.
- **Un composant par fichier**, chaque fichier commence par un commentaire expliquant son rôle.
- **Atomic Design** : un `atom` ne dépend d'aucun autre composant métier ; un `template` assemble la structure d'écran.

---

## Workflow Git

Le travail suit une **stratégie par branches** : `main` reste **stable et intacte**, tout le développement se fait sur des branches dédiées.

- **Une branche par fonctionnalité** (pas une par tâche). Branches conservées :
  - `feat/foundation` — socle : projet, TS strict, architecture, dépendances, types, stockage, thème, composants UI et `AppLayout` ;
  - `feat/authentication` — repository utilisateur, hachage, store d'authentification, écrans connexion / inscription, validation ;
  - `feat/navigation` — types de navigation, coquille d'application, onglets `AppTabs`, accès Profil depuis le header ;
  - `docs/readme` — README et documentation (`docs/`).
- **Messages de commit** : [Conventional Commits](https://www.conventionalcommits.org/) —
  `feat: add shopping list`, `fix: prevent null recipe image`, `chore: bump dependencies`.
- **Un commit = une intention** : commits atomiques et lisibles.
- **Interdits** : `git push --force` sur `main`, réécriture de l'historique.

Détails complets dans [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

---

## Feuille de route (3 semaines)

### Semaine 1 — Les fondations

- Projet créé en TypeScript strict, lancé sur Android, versionné avec Git.
- Dossiers, thème et composants de base (boutons, champs, cartes).
- Navigation en place (même avec des écrans vides).
- Inscription et connexion, avec mot de passe haché.

### Semaine 2 — Le cœur de l'application

- Types du domaine puis `recipes.json` (au moins 20 recettes, 5 catégories).
- Repository simulant un serveur (délai de 300 à 800 ms).
- Écrans Découvrir, recherche et détail.
- Favoris, formulaire de recette et liste de courses.

### Semaine 3 — Le natif et la finition

- Carnet : caméra, galerie et scan QR.
- Icône, bootsplash et statistiques.
- README puis génération de l'APK (ou vidéo de démonstration).

---

## Répartition de l'équipe

| Thème | Maissa | Emna |
| --- | --- | --- |
| Socle technique, authentification | ✅ | |
| Courses, Carnet, fonctions natives | ✅ | |
| Navigation | (coquille provisoire) | ✅ |
| Catalogue, Découvrir, Mes recettes, Profil | | ✅ |

Certaines tâches du **Jour 1** sont réalisées à deux (initialisation du projet, Git, dépendances).

À la soutenance, **chacun répond seul** : il est indispensable que les deux membres comprennent l'intégralité du code, même celui écrit par l'autre.

---

## Captures d'écran

Les captures d'écran sont regroupées dans `docs/screenshots/` et ajoutées au fur et à mesure de l'avancement (version finale en semaine 3). Écrans à capturer :

| Écran | Moment |
| --- | --- |
| Connexion | réalisé (semaine 1) |
| Inscription | réalisé (semaine 1) |
| Découvrir / Détail recette | semaine 2 |
| Mes recettes (Favoris / Créées) | semaine 2 |
| Courses | semaine 2 |
| Carnet / Nouvelle entrée | semaine 3 |
| Profil (thème, stats) | semaine 2 |

Pour insérer une capture : placer l'image dans `docs/screenshots/`, puis l'afficher avec `![Découvrir](docs/screenshots/discover.png)`.

---

## Pièges à éviter

- **Images du JSON** : React Native n'accepte pas `require(nomVariable)`. Il faut une table qui associe `"pates-thon.jpg"` à `require('.../pates-thon.jpg')`.
- **Utilisateurs** : ranger favoris, courses, etc. **par identifiant d'utilisateur**, pour que deux comptes ne partagent rien (voir `src/store/userScope.ts`).
- **Photos** : les copier dans le dossier de documents de l'application, sinon elles peuvent disparaître.
- **Quantités** : `quantité × personnes choisies / personnes de la recette` (200 g pour 2 donnent 400 g pour 4).
- **Expo Go** : insuffisant pour MMKV et VisionCamera — il faut un development build.
- **Mots de passe** : jamais en clair (hachage via `src/utils/hash.ts`).

---

## Dépannage

- **`Unable to resolve module @/...`** : vérifier que l'alias `@` est présent à la fois dans `tsconfig.json` et `babel.config.js`, puis relancer Metro avec un cache vide : `npm start -- --reset-cache`.
- **L'application ne démarre pas après l'ajout d'une librairie native** : relancer une compilation native complète (`npm run android`), un simple rechargement JS ne suffit pas.
- **Erreur MMKV / VisionCamera au lancement** : ces modules nécessitent un build natif (pas Expo Go).

---

## Documentation complémentaire

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — couches, flux de données et décisions techniques.
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) — branches, commits et bonnes pratiques Git.
