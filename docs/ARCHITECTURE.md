# GraphSpore app architecture

This repository only shows things and collects answers. Every decision about mushrooms comes from the API in the `graphspore` repository. React, TypeScript, Vite, and one component library: **Mantine**.

| Folder | Holds | May import |
| --- | --- | --- |
| `src/ui` | The design system: `theme.ts` and components. Knows nothing about mushrooms, the API or translations; all text arrives as props | Mantine |
| `src/lib/models3d` | The three.js model engine and specs, loaded on demand | three |
| `src/api` | Types generated from `openapi.json`, the client, and one query hook per endpoint | |
| `src/i18n` | i18next setup and `locales/<lang>/*.json` for interface texts. Mushroom texts come from the API | |
| `src/sw` | The service worker. Built apart from the app and imports only `src/api/offline/names.ts` | |
| `src/features/<name>` | Screens: `start`, `guide`, `graph`, `candidates`, `settings`, plus `session` (answers kept on the phone), `compare` (examples of every choice of a step), `media` (photos and 3D by media key), `results` (what graph and candidates share about species) `emergency` (what to do when someone has eaten it) and `offline` (the download for the forest, and links that need a connection) | `ui`, `api`, `i18n`, other features only through their `index.ts`. Only `media` imports `lib/models3d` |
| `src/app` | Router, providers, shell | all |

## Component rules
1. Use the Mantine component when there is one, styled only through `src/ui/theme.ts` (tokens, `variants`, default props). No one-off colours, radii or font sizes in features.
2. Only when Mantine has nothing suitable, create a component in `src/ui/components/<Name>/` with this shape: `<Name>.tsx`, `<Name>.module.css`, `<Name>.test.tsx`, `index.ts`. Build it with Mantine's `factory` and `useStyles`, so that it accepts `classNames`, `styles`, `variant`, style props and a `ref` like any Mantine component, and can be the base of others.
3. Features never write raw `<button>`, `<input>`, `<select>`, `<dialog>` or `<a>`. ESLint enforces it.
4. No visible text in code: everything goes through `t()`. `npm run i18n:check` fails on a missing, unused or different key set between languages.

## One mushroom at a time
`session/state.ts` keeps everything about a mushroom in `Mushroom`: answers, drafts, actions, path, place and `atHome`. Restarting or starting an example moves it whole to `previous`, so nothing is asked first: `UndoNotice` and the start screen give it back. Settings stay. A new field about the mushroom goes in `Mushroom`, so that it restarts with it.

The spore print never holds a result back. When the field is done the API says `end` and lists the print in `laterSteps`; the candidates then show `HomeCheck`, whose button sets `atHome`. Steps of the stage `print` never count as missing.

## Without a connection
The app is installable. The service worker (`src/sw/sw.ts`) saves the app itself: code, fonts, 3D engine and models. A new version of the app starts once every window is closed. Until then only the start screen offers it (`AppUpdateNotice`), never a step.

"Take it to the forest" saves the guide in Cache Storage: engine, knowledge, content of every language, media list and photos. The engine is a module that the API builds and serves. It is never copied into this repository.

- `src/api/source.ts` has the two sources, the network and the phone, with the same questions and answers. `offlineStore.ts` decides which one answers. Hooks ask the current source and nothing else asks the API for the guide.
- The data decides whether a guide is ready. It is saved whole, with a record written last, and only when the version was the same before and after its files arrived. Photos come later. A missing one shows its small size or a notice, and never stops the guide.
- A source takes over together with its content, and its id is part of every query key, so that results of two versions never mix.
- The first download takes over at once. An update waits until no mushroom is open, or for the next start.
- If the engine on the phone fails, the network answers, once its content is there. The card then offers to download again.
- `/offline/<version>/engine.js` is an address of this site that only the service worker answers. The security policy therefore allows scripts from this site only, not from the API.
- Raise `PACK_FORMAT` in `packStore.ts` when the app needs something that saved guides lack. They then have to be downloaded again.
- The emergency numbers are also kept from each visit, for someone who downloaded nothing.

`npm run dev` has no service worker, so the download only works in a build, on `localhost` or https.

## Look
Phone first, one column up to 480px, readable at 360px. Geist font. Violet accent (#5B3DF5 light, #A797FF dark), neutral grey surfaces, large radii. Red means danger and nothing else. Light and dark follow the phone.
