# Architecture de CookNote

Ce document explique **comment le code est organisé** et **pourquoi**. Il s'adresse à toute personne qui reprend le projet : membre du binôme, correcteur ou futur développeur.

---

## 1. Vue d'ensemble

L'application est découpée en **couches**. Chaque couche ne connaît que la couche immédiatement en dessous.

```
┌─────────────────────────────────────────────────────────┐
│  Écrans (src/screens)                                    │
│  Affichent l'UI, lisent l'état des stores, appellent     │
│  leurs actions. Aucune logique de données.               │
└───────────────┬─────────────────────────────────────────┘
                │ useXxxStore()
┌───────────────▼─────────────────────────────────────────┐
│  Stores Zustand (src/store)                              │
│  État + actions. Orchestrent repository et persistance.  │
└──────┬────────────────────────────────┬──────────────────┘
       │                                │
┌──────▼───────────────┐   ┌────────────▼──────────────────┐
│  Repository          │   │  persist + MMKV               │
│  (src/repositories)  │   │  (src/store/storage.ts)       │
│  Simule un serveur.  │   │  Sauvegarde locale clé/valeur.│
└──────┬───────────────┘   └───────────────────────────────┘
       │
┌──────▼───────────────┐
│  Données brutes      │
│  recipes.json (à      │
│  venir, semaine 2)    │
└──────────────────────┘
```

### Règle d'or

> **Un écran ne lit jamais directement un fichier JSON ni MMKV.**

Un écran qui a besoin de données passe **toujours** par un store. Cette contrainte est vérifiée pendant l'évaluation (`-1` point si un écran touche directement le JSON ou MMKV).

---

## 2. Le rôle de chaque couche

### Écrans — `src/screens`

- Composants React qui affichent l'interface.
- Récupèrent l'état via les hooks des stores (ex. `useAuthStore(state => state.signIn)`).
- Ne contiennent pas de logique d'accès aux données.

### Stores Zustand — `src/store`

- Contiennent l'**état** (`currentUser`, `mode`, ...) et les **actions** (`signIn`, `toggle`, ...).
- Peuvent être **persistés** dans MMKV via le middleware `persist`.
- Exemples : `useAuthStore`, `useThemeStore`.

### Repository — `src/repositories`

- Simule un **serveur distant** : lecture / écriture des données, avec un **délai artificiel** de 300 à 800 ms pour rendre les états de chargement réalistes.
- Exemple : `userRepository` (création de compte, recherche, authentification).

### Adaptateur de stockage — `src/store/storage.ts`

- **Seul** module autorisé à dialoguer directement avec MMKV.
- Expose :
  - `mmkv` : l'instance unique de stockage ;
  - `zustandStorage` : l'adaptateur pour `createJSONStorage` ;
  - `getJSON` / `setJSON` : lecture / écriture JSON typée ;
  - `removeKeysWithPrefix` : suppression groupée de clés.

### Cloisonnement par utilisateur — `src/store/userScope.ts`

- Génère des clés préfixées par l'identifiant de l'utilisateur (`user:<id>:...`).
- Garantit que deux comptes sur le même téléphone **ne partagent aucune donnée**.

---

## 3. Flux de données : exemple de la connexion

1. L'utilisateur saisit son e-mail et son mot de passe dans `SignInScreen`.
2. L'écran appelle `signIn({ email, password })` du store `useAuthStore`.
3. Le store passe en `status: 'loading'` puis appelle `userRepository.authenticate(...)`.
4. Le repository charge les comptes depuis MMKV, vérifie le mot de passe (PBKDF2) et renvoie l'utilisateur.
5. Le store enregistre `currentUser` et le **persiste** dans MMKV.
6. `RootNavigator` observe `currentUser` et bascule automatiquement de la pile d'authentification vers l'application principale.

Aucun écran n'a eu besoin de connaître MMKV ni le repository : tout passe par le store.

---

## 4. Hachage des mots de passe — `src/utils/hash.ts`

- Le mot de passe n'est **jamais** stocké en clair.
- On calcule une empreinte **PBKDF2 / SHA-256** avec un **sel aléatoire** unique par utilisateur.
- Format stocké : `pbkdf2$<itérations>$<sel>$<empreinte>`.
- La vérification compare l'empreinte attendue à celle recalculée, en **temps constant**.

---

## 5. Thème clair / sombre — `src/theme`

- Les **jetons de design** sont séparés : `colors.ts`, `spacing.ts`, `typography.ts`.
- `theme/index.ts` assemble les jetons en deux thèmes (`lightTheme`, `darkTheme`).
- `ThemeContext.tsx` lit le mode depuis `useThemeStore` (persisté en MMKV) et l'expose.
- `useTheme()` permet à n'importe quel composant de lire le thème courant.
- Le thème de l'application est également **relié à React Navigation** dans `App.tsx`.

---

## 6. Design system — `src/components`

Organisation en **Atomic Design** :

| Niveau | Dossier | Exemples |
| --- | --- | --- |
| Atomes | `atoms/` | `Text`, `Button`, `Input` |
| Molécules | `molecules/` | (à venir) `RecipeCard` |
| Organismes | `organisms/` | (à venir) `RecipeList` |
| Templates | `templates/` | `AppLayout` (zone sûre, header, clavier) |

Un écran assemble des composants ; il ne redéfinit jamais les styles de base.

---

## 7. Navigation — `src/navigation`

- `types.ts` : types des paramètres de navigation.
- `AuthStack` : connexion / inscription (utilisateur non connecté).
- `AppTabs` : les quatre onglets de la partie privée (Découvrir, Mes recettes, Courses, Carnet). Le Profil s'ouvre depuis le header, ce n'est pas un onglet.
- `RootNavigator` : aiguillage selon la présence d'un `currentUser` (porte d'authentification).

> La navigation complète est le domaine d'Emna. La coquille actuelle est **provisoire** : elle rend les écrans d'authentification atteignables dès la semaine 1 et sera enrichie ensuite.

---

## 8. Décisions techniques

| Décision | Justification |
| --- | --- |
| **React Native CLI** (pas Expo) | Barème (+2 points) et nécessité de modules natifs (MMKV, VisionCamera). |
| **TypeScript strict** | Qualité, sécurité et lisibilité (+2 points). |
| **Zustand** | API minimale, stores typés, middleware `persist` simple (+3 points). |
| **MMKV** | Stockage clé/valeur très rapide, adapté au hors-ligne. |
| **Alias `@/`** | Imports courts et stables malgré la profondeur des dossiers. |
| **Commits conventionnels** | Historique lisible et traçabilité exigée par le barème. |
