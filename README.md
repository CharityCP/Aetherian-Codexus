# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Citizen Language Journey

The Language Journey tracks completed attempts across the eight existing challenges, including first, latest, and best scores. Progress is stored locally in the browser under `aetherian-codexus:language-progress:v1`; it is not account-synced. The exhibit provides a confirmed reset action. An 80% best score marks a challenge as mastered, while language ranks require sequential mastery and are separate from citizenship clearance.

Run the persistence tests with `npm test`.

## Intelligent Practice

Intelligent Practice currently uses deterministic, rule-based recommendations from local challenge and practice performance. It does not call an AI model or external service. The practice history shares the versioned Language Progress record while remaining separate from challenge completion, mastery, and language rank calculations.

The component and practice-data boundary are intended to support a future integration with the Synth Nova Intelligence Core. That future connection will require a separately reviewed design; this release adds no API keys, external AI services, authentication, or paid dependencies.
