# CookNote

Application mobile **100 % locale** (sans serveur ni appel réseau) pour consulter un catalogue de recettes, créer ses propres recettes, générer sa liste de courses et tenir un carnet de cuisine.

## Stack et choix techniques

- **Type de projet** : **React Native CLI** (TypeScript strict avec `strict: true` et `noUncheckedIndexedAccess: true`, alias `@/*`).
- **Navigation** : **React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) — flux public (`AuthStack`: `Login`, `Register`) et flux privé (`AppTabs` à 4 onglets + piles imbriquées + écrans racines `Profile` et `Scan` en modale).
- **Gestion d'état & persistance** : **Zustand** (`useAuthStore`, `useRecipesStore`, `useFavoritesStore`, `useShoppingStore`, `useJournalStore`, `useThemeStore`) avec middleware `persist` sur **MMKV** (`react-native-mmkv`), sélecteurs et `useShallow`, données cloisonnées par utilisateur.
- **Thème** : `ThemeContext` + `useTheme` (mode clair / sombre persisté dans MMKV).
- **Natifs** : `react-native-quick-crypto` (hachage PBKDF2 SHA-256), `react-native-vision-camera` (scan QR `cooknote://recipe/{id}`), `react-native-image-picker` + `react-native-fs` (photos copiées dans le dossier Documents), `react-native-bootsplash` (masqué après réhydratation des stores).

## Installation et lancement

```bash
npm install
npm start
```

Dans un autre terminal (avec un émulateur ou appareil Android connecté) :

```bash
npm run android
```

## Vérifications

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm test            # jest
```

## Architecture

```text
src/
├── components/     # Atomic Design : atoms, molecules, organisms, templates (AppLayout)
├── hooks/          # useHydration, useTheme
├── navigation/     # RootNavigator, AuthStack, AppTabs, Stacks imbriqués, types.ts
├── repositories/   # recipeRepository.ts (Promises, délai simulé, erreurs typées), userRepository.ts
├── screens/        # auth, discover, myRecipes, shopping, journal, profile
├── store/          # storage.ts (MMKV) + stores Zustand typés
├── theme/          # couleurs clair/sombre, espacements, typographie, ThemeContext, useTheme
├── types/          # Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
└── utils/          # guards.ts, scaleQuantity.ts, validators.ts, hash.ts, photoLibrary.ts, date.ts
```

## Répartition en binôme

- **Mayssa** : socle technique (MMKV, VisionCamera, galerie, bootsplash, hash), design system (`ThemeContext`, `Button`, `Text`, `Input`, `AppLayout`), authentification (`Login`, `Register`), liste de courses (`ShoppingScreen`), carnet & scan QR (`JournalScreen`, `JournalNewScreen`, `JournalDetailScreen`, `ScanScreen`), gestion des permissions caméra et états chargement / vide / erreur.
- **Emna** : navigation typée (`RootNavigator`, `AppTabs`, stacks imbriqués, modale de scan), catalogue JSON (`assets/data/recipes.json`) et `isRecipe`, repository asynchrone (`recipeRepository`, `RecipeNotFoundError`, `SimulatedError`), composants (`Badge`, `SearchBar`, `RecipeCard`, `RatingStars`, `Header`, `RecipeList`), `scaleQuantity`, `validators`, écrans `Discover`, `Category`, `RecipeDetail`, `MyRecipes`, `RecipeForm`, `Profile`.
