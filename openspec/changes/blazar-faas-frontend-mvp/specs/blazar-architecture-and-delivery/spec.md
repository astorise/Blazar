# Specification: Blazar Architecture & Delivery

## 1. Project Structure
Le dépôt adoptera une structure monorepo stricte pour séparer les spécifications, le code client, le middleware de distribution (FaaS), et l'infrastructure as code :

```text
.
├── /specs          # Spécifications OpenSpec (proposal.md, spec.md, tasks.md)
├── /ui             # Code source du frontend (Vanilla JS, CSS, assets)
├── /faas           # Code source de la FaaS (Middleware de distribution)
└── /manifests      # Fichiers de déploiement (Kubernetes/Knative/Terraform)
```

## 2. Component Details

### 2.1 The Specifications (`/specs`)
* Héberge l'ensemble des *changes* OpenSpec documentant l'évolution architecturale et fonctionnelle du projet Blazar.

### 2.2 The UI (`/ui`)
* **Stack:** Vanilla JS, TailwindCSS (JIT), GSAP (core modules only).
* **Streaming:** Implémentation de l'API `ReadableStream` pour consommer les réponses du chatbot mot à mot.
* **Build Target:** Le processus de build (ex: Vite ou ESBuild) générera un dossier de distribution ultra-minifié contenant `index.html`, un fichier `.js` bundlé et un fichier `.css`.

### 2.3 The FaaS Middleware (`/faas`)
* **Role:** Servir les fichiers statiques de l'UI et agir en tant qu'API Gateway locale.
* **Embedding Mechanism:** Lors du build de l'image de la FaaS, le dossier `dist` généré par le répertoire `/ui` sera copié à la racine du workspace de la FaaS.
* **Dynamic Injection:** 
  - La FaaS lit `index.html` en mémoire locale.
  - Recherche du marqueur `<!-- INJECT_SESSION_REPLAY -->`.
  - Si la condition est remplie (ex: variable d'environnement ou en-tête spécifique), substitution par le script cible.
* **Cache Headers:**
  - `index.html` : `no-cache, must-revalidate` (avec gestion d'ETag).
  - Fichiers hashés (`.js`, `.css`) : `public, max-age=31536000, immutable`.

### 2.4 Deployment Manifests (`/manifests`)
* Définition des ressources de déploiement pour la FaaS.
* Configuration des variables d'environnement (clés d'API publiques, configuration du session replay).
* Routage de l'Ingress/Gateway vers cette instance FaaS.

## 3. CI/CD Pipeline Flow
1. Validation des *changes* OpenSpec.
2. Tests unitaires `/ui` et `/faas`.
3. `npm run build` dans le répertoire `/ui`.
4. Copie de l'artefact de build `/ui/dist` vers `/faas/static`.
5. Build de l'artefact FaaS (ex: `docker build` ou package zip selon le runtime).
6. Application des `/manifests` sur le cluster.