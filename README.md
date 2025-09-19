# Zephyr Extension Connect Example

A minimal **Next.js** project (Node 22+) that demonstrates how to discover, connect to, and interact with the Zephyr WXT browser extension from a web app.

## Getting Started

1. **Install dependencies** using the Node version from `.nvmrc`:

   ```bash
   nvm use
   npm install
   ```

   The example includes a lightweight re-implementation of the `zephyr-extension-client` interface under
   `src/lib/zephyr-extension-client.ts` so the demo can run without the package published yet.

2. **Run the dev server**:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 to view the demo page.

## Project Structure

- `src/pages/index.tsx` – landing page with project overview.
- `src/pages/extension-connect.tsx` – end-to-end example that:
  - Detects the injected provider (`window.zephyr`).
  - Initiates the connection handshake (with timeout handling).
  - Pings the extension, subscribes to state/history, and refreshes balances on demand.
  - Initiates transfers by calling `sendTransfer` through the client.
- `src/lib/assetUtils.ts` – shared helpers for asset labels and conversions.
- `src/styles/globals.css` – lightweight styling used across both pages.

## Notes

- The alias for `zephyr-extension-client` is configured in `next.config.mjs` and `tsconfig.json` to point at `../wxt-zephyr/zephyr-lite/src/extension-client/index.ts`.
- Update those paths if your WXT repository lives elsewhere.
- When balances appear empty, ensure the Zephyr popup is open so the wallet session activates and publishes state.

## Scripts

- `npm run dev` – start Next.js in development mode.
- `npm run build` – create an optimized production build.
- `npm run start` – run the production build.
- `npm run lint` – lint the project with Next.js defaults.
