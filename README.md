# CookNote

Application mobile **100 % locale** (sans serveur ni appel réseau) pour consulter un catalogue de recettes, créer ses propres recettes, générer sa liste de courses et tenir un carnet de cuisine.

## Stack et choix techniques

- **Type de projet** : **React Native CLI** (TypeScript strict avec `strict: true` et `noUncheckedIndexedAccess: true`, alias `@/*`).
- **Navigation** : **React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) — flux public (`AuthStack`: `Login`, `Register`) et flux privé (`AppTabs` à 4 onglets + piles imbriquées + écrans racines `Profile` et `Scan` en modale).
- **Gestion d'état & persistance** : **Zustand** (`useAuthStore`, `useRecipesStore`, `useFavoritesStore`, `useShoppingStore`, `useJournalStore`, `useThemeStore`) avec middleware `persist` sur **MMKV** (`react-native-mmkv`), sélecteurs et `useShallow`, données cloisonnées par utilisateur.
- **Thème** : `ThemeContext` + `useTheme` (mode clair / sombre persisté dans MMKV).
- **Natifs** : `react-native-quick-crypto` (hachage PBKDF2 SHA-256), `react-native-vision-camera` + `react-native-vision-camera-barcode-scanner` (prise de vue et scan QR `cooknote://recipe/{id}`), `react-native-image-picker` (sélection dans la galerie) + `react-native-fs` (photos copiées dans le dossier Documents), `react-native-bootsplash` (masqué après réhydratation des stores).

## Installation et lancement

```bash
npm install
npm start
```

Dans un autre terminal (avec un émulateur ou appareil Android connecté) :

```bash
npm run android
```

### Build APK Release (Android)

```bash
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

L'APK généré se trouve dans `android/app/build/outputs/apk/release/app-release.apk`.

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

## Captures d'écran

| Écran | Aperçu | Écran | Aperçu |
| :--- | :---: | :--- | :---: |
| Connexion (`Login`) | ![Connexion](docs/screenshots/01-login.png) | Inscription (`Register`) | ![Inscription](docs/screenshots/02-register.png) |
| Découvrir (`Discover`) | ![Découvrir](docs/screenshots/03-discover.png) | Détail recette (`RecipeDetail`) | ![Détail recette](docs/screenshots/05-recipe-detail.png) |
| Mes recettes (`MyRecipes`) | ![Mes recettes](docs/screenshots/06-my-recipes.png) | Formulaire recette (`RecipeForm`) | ![Formulaire recette](docs/screenshots/07-recipe-form.png) |
| Liste de courses (`Shopping`) | ![Courses](docs/screenshots/08-shopping.png) | Carnet (`Journal`) | ![Carnet](docs/screenshots/09-journal.png) |
| Nouvelle entrée (`JournalNew`) | ![Nouvelle entrée](docs/screenshots/10-journal-new.png) | Profil & Thème (`Profile`) | ![Profil](docs/screenshots/11-profile.png) |

### Parcours fonctionnels (User Stories)

| Fonctionnalité | Aperçu | Fonctionnalité | Aperçu |
| :--- | :---: | :--- | :---: |
| Catégorie (`Entrées`) | ![Catégorie](docs/screenshots/us2-category.png) | Recherche / Filtre vide | ![Recherche vide](docs/screenshots/us2-discover-empty.png) |
| Portions recalculées (×4) & Favori | ![Portions et favori](docs/screenshots/us2-recipe-detail-scaled.png) | Mes recettes — Favoris | ![Favoris](docs/screenshots/us3-my-recipes-favorites.png) |
| Courses — Articles cochés (`2/6`) | ![Courses cochées](docs/screenshots/us4-shopping-checked.png) | Profil — Statistiques à jour | ![Profil stats](docs/screenshots/us5-profile-stats.png) |

## Répartition en binôme

- **Mayssa** : socle technique (MMKV, VisionCamera, galerie, bootsplash, hash), design system (`ThemeContext`, `Button`, `Text`, `Input`, `AppLayout`), authentification (`Login`, `Register`), liste de courses (`ShoppingScreen`), carnet & scan QR (`JournalScreen`, `JournalNewScreen`, `JournalDetailScreen`, `ScanScreen`), gestion des permissions caméra et états chargement / vide / erreur.
- **Emna** : navigation typée (`RootNavigator`, `AppTabs`, stacks imbriqués, modale de scan), catalogue JSON (`assets/data/recipes.json`) et `isRecipe`, repository asynchrone (`recipeRepository`, `RecipeNotFoundError`, `SimulatedError`), composants (`Badge`, `SearchBar`, `RecipeCard`, `RatingStars`, `Header`, `RecipeList`), `scaleQuantity`, `validators`, écrans `Discover`, `Category`, `RecipeDetail`, `MyRecipes`, `RecipeForm`, `Profile`.

## Conformité technique

- 100 % hors ligne (aucun `fetch`, `axios` ni appel réseau)
- TypeScript strict (`strict: true`, `noUncheckedIndexedAccess: true`, zéro `any`)
- Séparation stricte des couches (`écran → store Zustand → repository / MMKV`)
