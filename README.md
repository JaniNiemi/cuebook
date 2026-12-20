# Cuebook

[Open Cuebook](https://janiniemi.github.io/cuebook/)

Each push to `main` runs [the Pages workflow](.github/workflows/pages.yml). GitHub Actions installs the locked dependencies, type-checks and builds Cuebook, then publishes `dist/` to GitHub Pages. Bookmarks and prompt drafts stay in the browser on each device.

A visual and audio reference for writing game and app prompts. Search by name or description, open a card for an example prompt, or use + to combine several ideas. Try “blurry background”, “god rays”, or “underwater”.

Browse 214 entries across 16 categories. The 159 visual references include 72 AI-generated illustrations, UI and palette examples, and live Canvas demos. The 55 sound examples play on demand using Web Audio. The bars on audio cards are decorative.

Open a card by its title to compare a selection of effects, adjust material properties, copy a palette color or pause an animation. Audio Effects offers both dry and processed playback. The graphics demos illustrate the look of a technique using simplified scenes. The audio clips use short synthesized approximations, including for instruments and Foley.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Saved references and the prompt draft live in browser storage for that address. No account, API key or backend is needed. Press ? for shortcuts.

## Development

- `npm run build` checks TypeScript and creates a static build in `dist/`.
- With the dev server running, run `npm test` for the Edge smoke test. Set `APP_URL` to the server address if it differs from http://localhost:5173. The test uses an isolated browser context and copies a sample prompt to the clipboard.

## Extend the library

Add a row in the relevant section of `src/library.ts` with a media key, unique name, filter tag, description, prompt and optional search aliases. Existing names identify bookmarks and prompt entries. Keep them stable. Update the expected counts in `smoke.mjs` when adding entries.

- Use the next numeric key for a new illustration and save the matching WebP in `public/`.
- UI and palette previews live in `src/Visual.tsx`, with styling in `src/style.css` and `src/examples.css`.
- `src/Demo.tsx` controls canvas playback and comparisons. Add rendering code in `src/scenes.ts`, `src/surface.ts` or `src/motion.ts`.
- `src/audio.ts` handles playback and basic waveforms. `src/synthesis.ts` contains additional effects and musical cues.
- Register new categories in the category list and in the navigation map in `src/main.tsx`.
