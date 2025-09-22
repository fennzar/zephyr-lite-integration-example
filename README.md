# Zephyr Extension Connect Example

A minimal **Next.js** project (Node 22+) that demonstrates how to discover, connect to and interact with the Zephyr WXT browser extension from a web app. The UI now includes a shared navigation bar, an auto-connect toggle and additional pages that help verify state persistence across routing.

## Features

- **Automatic reconnect** – when the extension approves an origin and the wallet is unlocked, the demo requests `zephyr_connect` with `{ autoconnect: true }` on load and updates the UI as soon as the fast path succeeds.
- **Manual connect / disconnect** – the “Connect” button falls back to the interactive flow (`autoconnect: false`), while “Disconnect” explicitly tears the session down.
- **Shared connection context** – all pages share a single hook so navigating between tabs keeps the hero button, balances, and activity list in sync.
- **History feed** – loads the full history page (`items`) and renders it on both the landing and activity screens. A refresh button re-queries the extension on demand.

## Getting Started

1. **Install dependencies** using the Node version from `.nvmrc`:

   ```bash
   nvm use
   npm install
   ```

   The project depends on [`zephyr-lite-client`](https://github.com/ZephyrProtocol/zephyr-lite-client). Install access credentials if the repository is private.

2. **Run the development server**:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 to explore the demo. The navigation bar provides links to the Home, Extension Connect, Portfolio, and Activity pages.

3. **Optional: use a local client build**

   To develop against a local checkout instead of the Git dependency, update the `zephyr-lite-client` entry in `package.json` to point at your workspace.

## Project Structure

- `src/pages/_app.tsx` – wraps every page in the connection provider and shared layout (navbar + compact hero button).
- `src/pages/index.tsx` – landing page with feature walkthrough, theme + auto-connect toggles, and live balances/history blocks.
- `src/pages/extension-connect.tsx` – verbose example of connection flows, pinging, balance refresh, and transfers.
- `src/pages/portfolio.tsx` & `src/pages/activity.tsx` – lightweight pages that consume shared state to verify persistence between routes.
- `src/context/ZephyrConnectionContext.tsx` – provides the `useZephyrConnection` hook globally.
- `zephyr-lite-client` – imported directly from the Git dependency; exposes `createZephyrClient` and associated types.
- `src/components/extension/*` – reusable widgets (hero button, history feed, balances, etc.).

## Scripts

- `npm run dev` – start Next.js in development mode.
- `npm run build` – create a production build.
- `npm run start` – run the production build.
- `npm run lint` – lint the project with the Next.js ESLint configuration.

## Verifying the Demo

1. Run `npm run dev` and open http://localhost:3000.
2. Enable the auto-connect toggle (on by default) and connect the wallet once. Refresh the page – the button should immediately display the connected account without opening the popup.
3. Visit the Portfolio and Activity pages to confirm balances and history persist across navigation. Use the “Refresh balances & history” button on Activity to pull the latest data from the extension.
4. Toggle auto-connect off and refresh – the hero button should revert to “Connect,” demonstrating the manual flow.

## Notes

- The demo assumes the Zephyr WXT extension is installed and exposes `window.zephyr`. If the provider is missing, the hero button remains disabled.
- History updates rely on the extension keeping an open session. If entries appear stale, open the extension popup to trigger a refresh.
- The repo targets **Node 22** as noted in `.nvmrc` and `package.json`.
