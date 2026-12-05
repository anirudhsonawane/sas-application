# AYUSH Pharma & Engineering — sas-application

React + TypeScript + Vite landing page with the original canvas-based AYUSH intro and a live React homepage expansion.

## Run locally

Use a Node.js version supported by the locked Vite version (Node 22.12+ is recommended). From the extracted `sas-application` directory:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build:

```bash
npx tsc --noEmit
npm run build
npm run preview
```

## Intro and assets

- `index.html`: first-paint protection and original live preview geometry styles.
- `src/preloader.js`: original canvas animation and expansion timeline; Escape skips the intro. Add `?preview=1` to the URL to enable the existing replay and speed controls.
- `src/main.tsx`: mounts React synchronously before starting the intro, and contains an emergency reveal fallback.
- `src/components/landing-pg/landing-motion.ts`: synchronises the new hero entrance with the original intro's live preview. Reduced-motion settings are respected.
- `src/components/landing-pg/landing-page.tsx` and `landing-pg.css`: responsive homepage UI.
- `public/assets/images/`: original intro and homepage backgrounds.
- `public/assets/brand/`: white transparent AP logo in SVG and PNG, derived from the supplied favicon vector.
- `public/assets/legacy/`: original unused preloader images, retained for reference.
- `public/fonts/`: original project font asset.
- `public/ap-favicon.svg`: unchanged favicon.

The homepage is the only page implemented in the supplied project. Services links point to the hero's service list; About, Projects and Contact are placeholders for future sections. No fabricated contact details were added.

## Validation and packaging

TypeScript 5.8.3 (available in the repair environment) checked the repaired sources successfully against the supplied React/Vite type declarations. The original package manifest and lockfile are retained. The original project supplied macOS ARM dependencies, so a fresh installation is required on the target machine. Full Vite production build and browser interaction/reload tests could not be completed in the repair environment because dependency installation and browser navigation were unavailable. The archive excludes `node_modules`, `dist`, Git metadata, and macOS metadata.
