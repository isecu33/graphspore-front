# GraphSpore app

Phone web app that guides a person, step by step, through looking at a wild mushroom and showing it to an expert. It never says that a mushroom can be eaten. All mushroom knowledge and logic come from the API in the `graphspore` repository.

React, TypeScript, Vite and Mantine. How the code is organised: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Which component to use: [docs/COMPONENTS.md](docs/COMPONENTS.md).

## Run it
Needs Node 22.12 or later and the API running, by default on http://localhost:8080 with `ALLOWED_ORIGINS=http://localhost:5173`.

```sh
npm install
cp .env.example .env
npm run dev
```

| Command | Does |
| --- | --- |
| `npm run lint`, `npm run typecheck` | Style, import boundaries and types |
| `npm run i18n:check` | Same texts in every language, all of them used |
| `npm test` | Unit and component tests, with a fake API |
| `npm run e2e` | The built app in a browser. `npx playwright install chromium` first, or set `PLAYWRIGHT_CHANNEL=chrome` |
| `npm run api:types` | Types from `openapi.json`. Copy that file from the API repository when the contract changes |
| `npm run build` | Files to deploy, in `dist` |

## Deploy it
`dist` is static and any server can host it, with two needs: unknown paths answer with `index.html`, and `/config.js` holds the address of the API. That address is read when the page opens, so it changes without a new build:

```js
window.__CONFIG__ = { apiUrl: 'https://api.example.com' };
```

The Docker image does both and takes the address from `API_URL`. It listens on 8080 and does not run as root.

```sh
docker build -t graphspore-front .
docker run -p 8081:8080 -e API_URL=https://api.example.com graphspore-front
```

The API must allow the address of the app in its `ALLOWED_ORIGINS`.
