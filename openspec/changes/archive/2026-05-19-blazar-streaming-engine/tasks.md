# Tasks: Blazar Streaming Engine Implementation

## Phase 1: Base UI & Tailwind Setup

- [x] Initialiser `index.html` avec la structure sémantique (header, main chat area, footer input).
- [x] Créer les classes utilitaires Tailwind JIT pour le layout (gestion du `100dvh`, thème sombre/clair de base).
- [x] Implémenter le styling des "bulles" de message (utilisateur vs bot).

## Phase 2: The Vanilla JS Streaming Service

- [x] Créer `src/services/StreamService.js`.
- [x] Implémenter la fonction `fetchChatStream(prompt, onChunk, onComplete, onError)` utilisant `getReader()` et `TextDecoder`.
- [x] Ajouter le support du `AbortController` pour l'annulation de requêtes.

## Phase 3: DOM Controller & Integration

- [x] Créer `src/controllers/ChatController.js`.
- [x] Câbler l'input utilisateur (récupération du texte, soumission avec la touche Entrée).
- [x] Implémenter la logique d'instanciation d'une nouvelle bulle de réponse lors de l'appel au service.
- [x] Relier la fonction de callback `onChunk` pour mettre à jour le `textContent` de la bulle active.

## Phase 4: GSAP Scroll Management

- [x] Implémenter la détection de la position de scroll (l'utilisateur est-il en bas ?).
- [x] Intégrer `gsap-core` pour animer le `scrollTop` du conteneur de discussion à la réception d'un chunk, uniquement si l'utilisateur n'a pas remonté l'historique.

## Phase 5: Testing & Validation

- [x] Écrire un mock local du backend (une route ou un script simple) qui renvoie un flux `ReadableStream` avec des délais artificiels pour simuler la latence d'inférence.
- [x] Valider que le _tree-shaking_ de la construction (Vite/esbuild) produit bien un fichier `.js` minimal avant l'embarquement dans la FaaS.
