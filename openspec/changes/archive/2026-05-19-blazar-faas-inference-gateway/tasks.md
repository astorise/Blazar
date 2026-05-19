# Tasks: Decoupled Inference Gateway Implementation

## Phase 1: Gateway Initialization & Warmup

- [x] Créer le répertoire `/faas-inference` dans le monorepo Blazar (ou un dépôt séparé selon la CI/CD).
- [x] Implémenter le handler de base et la route `GET /api/warmup` pour répondre un 200 OK instantané.
- [x] Mettre à jour la **FaaS Delivery** (MVP) pour qu'elle déclenche une requête asynchrone vers la route warmup lors de la demande du `index.html`.

## Phase 2: Core Chat Route & Tachyon Integration

- [x] Créer la route `POST /api/chat` et configurer la validation du payload.
- [x] Configurer les en-têtes HTTP pour le streaming continu (ex: `Transfer-Encoding: chunked`, `Cache-Control: no-cache`).
- [x] Implémenter le client réseau interne (HTTP/gRPC) pour transférer le prompt et le `sessionId` vers Tachyon-Mesh / Pulsar.

## Phase 3: Stream Parsing & Formatting

- [x] Coder le parseur qui lit le flux brut sortant de Tachyon-Mesh à la volée.
- [x] Implémenter la transformation des données brutes en chunks standardisés (`node`, `text`, `done`).
- [x] Écrire ces chunks formatés directement dans le flux de réponse (Response Writer) de la FaaS vers le client web.

## Phase 4: Error Handling & Deployment

- [x] Implémenter le gestionnaire de timeouts (couper l'appel Tachyon si > 10s et renvoyer un message d'erreur streamé au client).
- [x] Rédiger les manifests Kubernetes/Knative (dans `/manifests/inference`) pour déployer cette nouvelle FaaS d'inférence.
- [x] Mettre à jour les règles d'Ingress/API Gateway pour router `/api/chat` vers la FaaS d'inférence et la racine `/` vers la FaaS Delivery.
