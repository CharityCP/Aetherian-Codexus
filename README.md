# Ætherian Codexus

Ætherian Codexus is a React and Vite language museum for the fictional Ætherian
language in *Synth Nova Chronicles*. It combines a 26-glyph alphabet, a
CSV-backed vocabulary of 65 entries, curated sentence practice, and local
learning progress in a responsive navy, cyan, and gold interface.

## Requirements and installation

Install a current Node.js and npm version supported by Vite 8, then run:

```sh
npm install
npm run dev
```

Vite prints the local development URL in the terminal. To create and locally
serve a production build, run:

```sh
npm run build
npm run preview
```

## Museum sections

The home page provides six interactive exhibits and a Cultural Connections
section:

1. **Living Alphabet** — browse all 26 glyphs, their phonetic sounds and
   symbolic meanings; play the Symbolism Challenge.
2. **Vocabulary Library** — search and filter the 65 canonical words from the
   vocabulary CSV files; play Ætherian-to-English, English-to-Ætherian, and
   Glyph Recognition challenges.
3. **Translation Chamber** — explore subject–verb–object sentences, use
   Beginner or Advanced sentence-builder labels, take the Sentence
   Construction Challenge, and look up dictionary entries in either direction.
4. **Cipher Vault** — complete the Glyph Decoder, Word Cipher, and Transmission
   Decoder. Its transmissions are fictional training simulations.
5. **Citizen Language Journey** — review attempts, first/latest/best scores,
   accuracy, assessed items, recommendations, and language ranks for all eight
   challenge modes.
6. **Intelligent Practice** — practice with Recommended, Glyph Reinforcement,
   Vocabulary Reinforcement, or Mixed Practice. Recommendations use local
   performance and rule-based selection, not an external AI model.
7. **Cultural Connections** — explore language and identity, symbols across
   cultures, unity through diversity, and the purpose of Ætherian, with
   vocabulary drawn from the canonical dictionary.

## Canonical data

The alphabet and its glyph assets are in `src/data/alphabet.js` and
`public/images/aetherian-glyphs/`. The three CSV files in `src/data/` are the
source of truth for the 65 vocabulary entries. Sentence examples are curated
in `src/data/translationSentences.js`; the builder does not generate arbitrary
word combinations. Accented letters render with their existing base-letter
glyphs while preserving the displayed Ætherian spelling.

## Learning progress and privacy

Challenge attempts and practice history are stored in this browser's
versioned localStorage entry:

```text
aetherian-codexus:language-progress:v1
```

Progress is local to the browser profile and is not account-synced. Clearing
browser storage removes it. The Citizen Language Journey has a confirmation
step before resetting saved language progress. Practice sessions are stored
separately from challenge completion, mastery, and language-rank calculations.
Mastery currently uses an 80% best-score threshold; language ranks require
sequential challenge mastery and are separate from citizenship clearance.

The app does not currently use authentication, Supabase, external AI services,
or paid dependencies. Intelligent Practice is rule-based and works from local
performance history.

## Accessibility

Glyphs include neutral shape descriptions that do not name their answer.
Glyph-based challenges provide an optional text-description control, and the
alphabet grid supports arrow-key navigation as well as standard keyboard
focus and activation. This is an initial accessibility layer; it has not yet
been validated with a complete screen-reader/browser matrix.

## Current limitations and roadmap

- Language progress is device-local; accounts and cross-device synchronization
  are not available.
- Intelligent Practice is not an AI service. Any future Synth Nova Intelligence
  Core integration requires a separately reviewed design, privacy assessment,
  and user-approved implementation.
- Sentence construction is limited to the curated combinations in the
  translation data. Additional sentences or grammar rules require approval
  before being added.
- The 80% mastery threshold is provisional.
- Future work includes expanded assistive-technology testing, continued
  responsive/accessibility QA, and evaluation of a privacy-conscious
  Intelligence Core integration. No external service or API key is configured.

## Development checks

```sh
npm run build
npm run lint
npm test
git diff --check
```

Tests use Node's built-in test runner. The lint command uses Oxlint.

---

Created by **Charity Perkins**.
