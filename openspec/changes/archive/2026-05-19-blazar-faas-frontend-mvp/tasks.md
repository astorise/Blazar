# Tasks: Blazar MVP Implementation

## Phase 1: Scaffolding & Setup

- [x] Create the GitHub repository `blazar` with the MIT license.
- [x] Initialize the directory structure (`/specs`, `/ui`, `/faas`, `/manifests`).
- [x] Commit the initial OpenSpec change `blazar-faas-frontend-mvp`.
- [x] Configure project linters and formatters (Prettier/ESLint).

## Phase 2: UI Development (`/ui`)

- [x] Initialize the web project with a bundler (Vite or ESBuild).
- [x] Configure TailwindCSS in JIT mode.
- [x] Implement the base chat layout (HTML/CSS).
- [x] Integrate GSAP with a strict import (`gsap-core` only) for UI animations.
- [x] Develop the `ReadableStream` management service in Vanilla JS for the typewriter effect.
- [x] Prepare `index.html` with the injection marker `<!-- INJECT_SESSION_REPLAY -->`.

## Phase 3: FaaS Middleware (`/faas`)

- [x] Initialize the FaaS project for the target runtime (Node.js, Rust, or Go).
- [x] Implement the handler that intercepts `/` and reads `index.html` from the local filesystem.
- [x] Implement string replacement logic for Session Replay injection.
- [x] Implement static asset delivery with the appropriate `Cache-Control` headers.

## Phase 4: Integration & Build

- [x] Create the unified build script that builds the UI and copies assets into the FaaS directory.
- [x] Write the Dockerfile, or equivalent packaging artifact, for the FaaS with embedded statics.

## Phase 5: Deployment (`/manifests`)

- [x] Write the deployment manifests.
- [x] Test deployment in the staging environment.
- [x] Validate cold start behavior and dynamic injection.
