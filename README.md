# Coastal Components

Automotive parts intelligence and operations platform for hydraulic component distributors.

## Status

Foundation only. The app shell, navigation and placeholder screens are in place. No business data is imported and no module is functional yet.

## Run locally

    npm install
    npm run dev

Open http://localhost:3000.

## Structure

- `src/app/page.tsx`: home screen with the module tiles
- `src/app/[slug]/page.tsx`: placeholder screen for each module
- `src/lib/modules.ts`: module list (add or change modules here)
- `src/app/globals.css`: colour palette and theme tokens
- `src/app/fonts/`: Outfit font, bundled locally

## Environment

No secrets are required yet. Supabase and other credentials will be documented here when those features are connected.
