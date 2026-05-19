# Tasks: Blazar MVP Implementation

## Phase 1: Scaffolding & Setup

- [x] Créer le dépôt GitHub `blazar` avec la licence MIT.
- [x] Initialiser la structure des répertoires (`/specs`, `/ui`, `/faas`, `/manifests`).
- [x] Commit le _change_ OpenSpec initial `blazar-faas-frontend-mvp`.
- [x] Configurer les linters et formateurs (Prettier/ESLint) pour le projet.

## Phase 2: UI Development (`/ui`)

- [x] Initialiser le projet web avec un bundler (Vite ou ESBuild).
- [x] Configurer TailwindCSS en mode JIT.
- [x] Implémenter le layout de base du chat (HTML/CSS).
- [x] Intégrer GSAP avec un import strict (`gsap-core` uniquement) pour les animations d'UI.
- [x] Développer le service de gestion des `ReadableStream` (Vanilla JS) pour l'effet machine à écrire.
- [x] Préparer le fichier `index.html` avec le marqueur d'injection `<!-- INJECT_SESSION_REPLAY -->`.

## Phase 3: FaaS Middleware (`/faas`)

- [x] Initialiser le projet FaaS selon le runtime cible (Node.js, Rust ou Go).
- [x] Coder le handler pour intercepter la route `/` et lire `index.html` depuis le système de fichiers local.
- [x] Implémenter la logique de remplacement de chaîne pour l'injection du Session Replay.
- [x] Coder la logique de distribution des autres assets statiques avec les en-têtes `Cache-Control` appropriés.

## Phase 4: Integration & Build

- [x] Créer le script de build unifié (qui build l'UI puis copie les assets dans le dossier de la FaaS).
- [x] Rédiger le Dockerfile (ou équivalent) pour packager la FaaS avec les statics embarqués.

## Phase 5: Deployment (`/manifests`)

- [x] Rédiger les manifests de déploiement.
- [x] Tester le déploiement sur l'environnement de staging.
- [x] Valider le cold-start et le bon fonctionnement de l'injection dynamique.
