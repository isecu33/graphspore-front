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
| `npm run e2e` | The built app in a browser. See [End-to-end tests](#end-to-end-tests) |
| `npm run api:types` | Types from `openapi.json`. Copy that file from the API repository when the contract changes |
| `npm run build` | Files to deploy, in `dist` |

## End-to-end tests
They need a browser: run `npx playwright install chromium` first, or set `PLAYWRIGHT_CHANNEL=chrome` to use the Chrome of the machine.

`npm run e2e` alone runs the smoke tests, with a fake API. CI runs only these, because the API is in a private repository.

All of them use the headers of `deploy/nginx.conf.template`, with its security policy.

The full tests in `e2e/full` walk through the app with the real API. Start it from its own repository, and give its address here:

```sh
# In the API repository
npm run build
PORT=4121 ALLOWED_ORIGINS=http://localhost:4173 TRUSTED_PROXIES=1 node dist/main.js

# Here
E2E_API_URL=http://localhost:4121 npm run e2e
```

`TRUSTED_PROXIES=1` lets each test count as another person. Without it they share one limit of requests and some fail with 429. `E2E_PORT` changes the port of the app, which `ALLOWED_ORIGINS` has to match.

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

**The app needs https**, with its own certificate or behind a proxy that has one. Without it browsers allow neither installing the app nor the download for the forest (`localhost` is the only exception), and the rest works. The API then needs https too. On another server than nginx, `sw.js`, `index.html` and `manifest.webmanifest` must not have a long cache.

If the API serves its photos from another address (`MEDIA_BASE_URL`), give that address in `MEDIA_URL`, for the security policy to allow the download of the photos.

The API must allow the address of the app in its `ALLOWED_ORIGINS`.
