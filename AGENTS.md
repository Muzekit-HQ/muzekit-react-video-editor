# AGENTS.md

React Video Editor starter for [Muzekit](https://muzekit.com), a white-label image and video editor embedded in an app.

## Run

- `npm install`, then `npm run dev` and open http://localhost:5173.
- The key: `MUZEKIT_SECRET_KEY` in `.env` (copy `.env.example`). The user pastes it themselves. Never ask for it in chat, print it, commit it or log it.
- `npm test` checks the session route with the Muzekit API stubbed; it needs no key.

## Rules

- The secret key stays on the server. Never in browser code, a `VITE_` variable, a URL or the repo.
- Test keys (`mk_test_…`) open the editor on http://localhost, 127.0.0.1 and private network addresses, and on domains listed under Test domains. A deployed app needs a Live key (`mk_live_…`) and its https origin under Live domains (dashboard, Custom Domains).
- `user.id` is the app's own stable id for the person. Designs and uploads follow it, so never send a random or per-session id.
- The editor fills its container: keep a real height on it.
- Billing, API keys and deleting an editor are done in the Muzekit dashboard only.

## Files

- `server/muzekit-session.js`: The route that opens a session for the signed-in user with your secret key (from the setup guide).
- `server/app.js`: The Express app: a stand-in signed-in user, the session route and error answers.
- `src/components/MuzekitEditor.jsx`: The component that loads the SDK and mounts the editor with video downloads, and hands the editor to the app.
- `src/App.jsx`: Your video app: a header with a templates button and save status, your videos, and a list of exports that fills as your user downloads.
- `vite.config.js`: Proxies `/api` to the Express server in development, so the browser calls one origin.
- `api/muzekit-session.js`: The same Express app as a Vercel Function, for the Vercel deploy.
- `server/index.js`: starts the Express server (port 3001), serving the built app from `dist/`.

## Setup guide notes

- With Vite, proxy /api/muzekit-session to your backend in vite.config (server.proxy) during development.
- Secret key: MUZEKIT_SECRET_KEY goes in .env (or your secret store) on the server only. Never in browser code, never committed.
- Every user.id is your own id for that person: their designs and uploads follow it across sessions.
- Send user.name and user.email only when you have them: Muzekit refuses null and "" with a 400.
- mode: "design" opens the full editor; "fill" opens a form over a template (send template: "<key or tpl_ id>" too).
- Give the container a real height: the editor fills it.

## Docs

- Framework guide: https://muzekit.com/docs/examples/react
- Sessions: https://muzekit.com/docs/sessions
- Browser SDK: https://muzekit.com/docs/embed-sdk
- Editor modes: https://muzekit.com/docs/editor-modes
- API reference: https://muzekit.com/docs/api-reference
- Everything as text: https://muzekit.com/llms-full.txt
