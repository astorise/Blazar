# Proposal: Blazar Streaming Engine & Core UI

## Context

L'architecture de distribution FaaS de Blazar a été validée. L'interface doit maintenant être capable de communiquer avec l'essaim d'agents Pulsar via l'hôte Tachyon-Mesh. La particularité du Graph RAG et des LLMs nécessite de ne pas attendre la réponse complète avant l'affichage, sous peine de dégrader sévèrement l'expérience de support utilisateur.

## Proposed Solution

Implémenter le moteur de streaming Vanilla JS exploitant l'API `fetch` et `ReadableStream`. Ce moteur traitera les chunks de texte UTF-8 à la volée pour générer un effet "machine à écrire" fluide.

En parallèle, ce change mettra en place le layout de base du chat en TailwindCSS (JIT) et initialisera l'intégration GSAP pour gérer le défilement automatique (auto-scroll) intelligent lors de la réception continue de données.

### Key Benefits

- **Temps de première interactivité (TTFI) minimal :** L'utilisateur commence à lire la réponse dès les premières millisecondes de l'inférence.
- **Frugalité :** Utilisation stricte de l'API web native `TextDecoder` et `ReadableStream`, sans recourir à des librairies externes lourdes (comme RxJS).
- **UX Fluide :** GSAP interviendra pour lisser l'auto-scroll afin que la lecture ne soit pas saccadée par l'injection de nouveaux nœuds DOM.
