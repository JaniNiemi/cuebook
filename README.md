# Cuebook

A visual and audio reference for writing game and app prompts. Search by name or description, open a card for an example prompt, or use + to combine several ideas. Try “blurry background”, “god rays”, or “underwater”.

The library includes 36 AI-generated illustrations, six CSS interface samples and 25 synthesized sound examples. Illustrations approximate the intended appearance. Audio plays on demand using Web Audio. The bars on sound cards are decorative.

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
- Edit `src/library.ts` to add or change entries. Numeric media keys correspond to WebP files in `public/`. UI samples use CSS classes in `src/style.css`, and audio keys select sounds in `src/audio.ts`. The app and prompt builder are in `src/main.tsx`.
