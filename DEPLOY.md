# 📱 FLUX — Guide de déploiement PWA

## Prérequis
- Node.js installé (https://nodejs.org)
- Un compte GitHub gratuit
- Un compte Vercel gratuit (https://vercel.com)

---

## Étape 1 — Installer les dépendances

```bash
cd flux-pwa
npm install
```

## Étape 2 — Tester en local

```bash
npm run dev
```
Ouvre http://localhost:3000 dans ton navigateur.

## Étape 3 — Ajouter les icônes (obligatoire pour l'install sur téléphone)

Crée un dossier `public/icons/` et place-y deux images PNG :
- `icon-192.png` — 192×192 px (logo FLUX sur fond #07090f)
- `icon-512.png` — 512×512 px (même logo, plus grand)

Tu peux les générer gratuitement sur : https://realfavicongenerator.net
ou utiliser n'importe quelle image carrée que tu veux.

## Étape 4 — Déployer sur Vercel

### Option A : Via GitHub (recommandé, mises à jour automatiques)

1. Crée un dépôt GitHub et push le dossier `flux-pwa` :
```bash
git init
git add .
git commit -m "init flux"
gh repo create flux-finance --public --push
```

2. Sur https://vercel.com → "Add New Project" → importe ton dépôt GitHub
3. Vercel détecte Vite automatiquement → clique "Deploy"
4. Ton app est en ligne en ~2 minutes 🚀

### Option B : Via CLI Vercel (sans GitHub)

```bash
npm install -g vercel
npm run build
vercel --prod
```

---

## Étape 5 — Installer sur ton iPhone

1. Ouvre l'URL Vercel dans **Safari** (obligatoire sur iOS)
2. Tape le bouton Partager ↑ en bas
3. "Sur l'écran d'accueil"
4. FLUX apparaît comme une vraie app, sans barre Safari 🎉

## Étape 6 — Installer sur Android

1. Ouvre l'URL dans **Chrome**
2. Menu ⋮ → "Ajouter à l'écran d'accueil"
3. Ou Chrome affiche automatiquement une bannière d'installation

---

## 🔄 Mettre à jour l'app

Push sur GitHub → Vercel redéploie automatiquement en ~1 minute.
Les données (localStorage) sont préservées entre les mises à jour.

## 📦 Structure du projet

```
flux-pwa/
├── src/
│   ├── App.jsx       ← Composant principal (toute la logique)
│   └── main.jsx      ← Point d'entrée + enregistrement SW
├── public/
│   ├── manifest.json ← Config PWA (nom, icônes, couleurs)
│   ├── sw.js         ← Service Worker (mode hors-ligne)
│   └── icons/        ← Icônes à créer (192 et 512px)
├── index.html        ← HTML avec meta PWA
├── vite.config.js    ← Config du bundler
└── package.json      ← Dépendances
```

---

## 🛠 Personnalisation rapide

- **Budgets par défaut** → `DEFAULT_BUDGETS` dans App.jsx
- **Catégories** → tableau `CATS` dans App.jsx
- **Couleur accent** → remplace `#f0b429` par ta couleur dans le CSS
- **Nom de l'app** → `"short_name"` dans manifest.json
