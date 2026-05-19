# Proposal: Decoupled FaaS Inference Gateway & Preheating

## Context

Pour interagir avec le moteur Graph RAG (Tachyon / Pulsar), l'interface web Blazar a besoin d'une API de type Backend-For-Frontend (BFF). Initialement envisagée comme une extension de la FaaS de distribution (qui sert les statiques), cette approche monolithique risque de créer des goulots d'étranglement et de lier le cycle de vie de l'UI à celui de l'intégration backend. De plus, la logique réseau vers Tachyon-Mesh implique un _cold start_ potentiellement pénalisant lors de la première question de l'utilisateur.

## Proposed Solution

Découpler l'architecture en deux fonctions Serverless distinctes :

1. **FaaS Delivery (UI) :** Sert le Vanilla JS/HTML.
2. **FaaS Inference (BFF) :** Gère exclusivement la route `/api/chat`, la connexion sécurisée vers Tachyon-Mesh, et le formatage du flux.

Afin de garantir une latence nulle, la FaaS Delivery déclenchera une requête asynchrone de **préheating (warm-up)** vers la FaaS Inference à chaque fois qu'un utilisateur chargera la page d'accueil.

### Key Benefits

- **Zero Cold-Start Perçu :** L'instance de la FaaS d'inférence est réveillée ("chaude") pendant que l'utilisateur charge l'UI et rédige son premier message.
- **Séparation des Préoccupations (SoC) :** Le code de distribution statique n'est pas alourdi par les dépendances réseaux (gRPC/HTTP clients) nécessaires pour communiquer avec Tachyon.
- **Scalabilité Indépendante :** La distribution statique (haut volume, très courte durée) scale différemment de la passerelle d'inférence (volume modéré, connexions longues via streaming).
