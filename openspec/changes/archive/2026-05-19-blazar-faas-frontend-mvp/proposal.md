# Proposal: Blazar - FaaS-Embedded Graph RAG Frontend

## Context

Dans le cadre du développement de notre chatbot de support basé sur une architecture Graph RAG (écosystème Tachyon / Pulsar / Nebula), nous avons besoin d'une interface utilisateur ultra-réactive. Les solutions traditionnelles (SPA lourdes, hébergement CDN classique) introduisent de la latence, complexifient l'injection dynamique de dépendances (comme le session replay) et créent un décalage potentiel entre la logique de distribution et le cycle de vie du frontend.

## Proposed Solution

Créer le projet **Blazar**, un frontend "zéro-bloat" (Vanilla JS, Tailwind JIT, GSAP tree-shaken) conçu spécifiquement pour consommer les flux (streams) du backend LLM.

Ce frontend ne sera pas distribué classiquement. Il sera compilé puis **embarqué statiquement au sein d'une Function-as-a-Service (FaaS)**.

### Key Benefits

- **Cold Starts & Latence:** L'embarquement au sein de la FaaS annule les latences d'E/S réseau vers des volumes de stockage externes.
- **Injection Dynamique:** La FaaS agit comme un middleware intelligent, capable d'analyser la requête entrante et d'injecter dynamiquement des modules ES6 (ex: SDK de Session Replay) dans le HTML avant de le servir.
- **Immuabilité:** Chaque déploiement de la FaaS contient l'exacte version correspondante de l'UI, garantissant des rollbacks fiables et instantanés.
- **Gestion du Cache:** Contrôle granulaire et programmatique des en-têtes `Cache-Control` directement depuis le code de la FaaS.
