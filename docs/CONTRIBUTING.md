# Contribuer à CookNote

Ce document décrit le **workflow Git** et les **règles de contribution**. Il garantit une **bonne traçabilité** du travail, exigée par l'évaluation.

---

## 1. Principe général

- **`main` reste stable et intouchable** : on n'y commite jamais directement.
- **Tout le travail se fait sur des branches dédiées**, puis est relu et intégré.
- **Chaque membre commite chaque semaine**, afin que l'historique montre bien la progression.

---

## 2. Nommage des branches

| Préfixe | Usage | Exemple |
| --- | --- | --- |
| `feat/` | Nouvelle fonctionnalité | `feat/domain-types` |
| `fix/` | Correction de bug | `fix/shopping-list-crash` |
| `chore/` | Tâche technique (config, dépendances) | `chore/dependencies` |
| `docs/` | Documentation | `docs/readme` |
| `refactor/` | Réorganisation sans changement de comportement | `refactor/recipe-store` |

Créer une branche :

```sh
git switch -c feat/shopping-list
```

---

## 3. Messages de commit (Conventional Commits)

Format : `<type>: <description à l'impératif, en anglais, au présent>`.

Types autorisés : `feat`, `fix`, `chore`, `docs`, `refactor`, `style`, `test`.

```text
feat: add shopping list store
fix: prevent crash when recipe image is missing
chore: add MMKV storage adapter
docs: document git workflow
```

Règles :

- **Un commit = une intention** (commit atomique).
- La description est **courte** et **claire**.
- On garde le **même style** que les commits existants du dépôt (`git log`).

---

## 4. Procédure type

```sh
# 1. Se placer sur la base à jour
git switch main
git pull

# 2. Créer une branche de travail
git switch -c feat/ma-fonctionnalite

# 3. Coder, puis vérifier avant de commiter
npx tsc --noEmit
npm run lint

# 4. Commiter par petites étapes
git add <fichiers concernés>
git commit -m "feat: ajoute ma fonctionnalité"

# 5. Pousser la branche sur GitHub
git push -u origin feat/ma-fonctionnalite
```

---

## 5. Avant de pousser

- [ ] `npx tsc --noEmit` ne renvoie aucune erreur.
- [ ] `npm run lint` ne renvoie aucune erreur.
- [ ] L'application se **lance** encore (`npm run android`).
- [ ] Les commits sont **atomiques** et leurs messages respectent la convention.
- [ ] Aucun fichier inutile (build, cache, secrets) n'est ajouté.

---

## 6. Règles de collaboration à deux

- **Ne jamais travailler en même temps sur la même branche.**
- Chacun crée **sa** branche à partir d'une base à jour.
- Avant de lancer une nouvelle branche, récupérer les derniers changements :
  ```sh
  git switch main
  git pull
  ```
- En cas de conflit : résoudre **manuellement**, vérifier que le code compile, puis commiter la résolution.

---

## 7. Interdits

- `git push --force` (surtout sur `main`) — une réécriture d'historique annule les points de traçabilité.
- Commiter des **secrets**, des **mots de passe** ou des fichiers de build.
- Utiliser `any` ou `@ts-ignore` pour faire taire TypeScript.
- Mettre à jour `main` sans passer par une branche.

---

## 8. Traçabilité attendue

L'historique Git doit montrer :

1. La **progression semaine par semaine** ;
2. Les **deux membres** qui committent ;
3. Des **messages clairs** en Conventional Commits ;
4. Un travail **réparti sur plusieurs branches**, sans réécriture d'historique.
