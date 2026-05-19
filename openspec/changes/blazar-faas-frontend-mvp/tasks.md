# Tasks: Blazar MVP Implementation

## Phase 1: Scaffolding & Setup
- [ ] Créer le dépôt GitHub `blazar` avec la licence MIT.
- [ ] Initialiser la structure des répertoires (`/specs`, `/ui`, `/faas`, `/manifests`).
- [ ] Commit le *change* OpenSpec initial `blazar-faas-frontend-mvp`.
- [ ] Configurer les linters et formateurs (Prettier/ESLint) pour le projet.

## Phase 2: UI Development (`/ui`)
- [ ] Initialiser le projet web avec un bundler (Vite ou ESBuild).
- [ ] Configurer TailwindCSS en mode JIT.
- [ ] Implémenter le layout de base du chat (HTML/CSS).
- [ ] Intégrer GSAP avec un import strict (`gsap-core` uniquement) pour les animations d'UI.
- [ ] Développer le service de gestion des `ReadableStream` (Vanilla JS) pour l'effet machine à écrire.
- [ ] Préparer le fichier `index.html` avec le marqueur d'injection `<!-- INJECT_SESSION_REPLAY -->`.

## Phase 3: FaaS Middleware (`/faas`)
- [ ] Initialiser le projet FaaS selon le runtime cible (Node.js, Rust ou Go).
- [ ] Coder le handler pour intercepter la route `/` et lire `index.html` depuis le système de fichiers local.
- [ ] Implémenter la logique de remplacement de chaîne pour l'injection du Session Replay.
- [ ] Coder la logique de distribution des autres assets statiques avec les en-têtes `Cache-Control` appropriés.

## Phase 4: Integration & Build
- [ ] Créer le script de build unifié (qui build l'UI puis copie les assets dans le dossier de la FaaS).
- [ ] Rédiger le Dockerfile (ou équivalent) pour packager la FaaS avec les statics embarqués.

## Phase 5: Deployment (`/manifests`)
- [ ] Rédiger les manifests de déploiement.
- [ ] Tester le déploiement sur l'environnement de staging.
- [ ] Valider le cold-start et le bon fonctionnement de l'injection dynamique.