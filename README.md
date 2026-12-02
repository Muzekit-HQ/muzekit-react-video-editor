# Muzekit React Video Editor

Add a white-label video editor to your React app. Your users edit your video templates on a timeline, with animations, voiceover and auto captions, then download MP4 without leaving your product.

**[Try the live demo](https://muzekit.com/demo?utm_source=github&utm_medium=starter&utm_campaign=muzekit-react-video-editor)**

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-react-video-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-react-video-editor&amp;repository-name=muzekit-react-video-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-react-video-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

![The Muzekit editor as a video editor in a React app: a vertical video template with its timeline and enter animations](.github/images/editor.webp)

This starter is a React app (Vite and Express) with the [Muzekit](https://muzekit.com) editor set up for video. The component offers MP4, WEBM and GIF downloads and hands the editor to the app, which opens your video templates from its own button, shows when a video saves and lists each export. A small Express server opens a session for the signed-in user. Copy it, or copy the component and the session route into your own app. Read the [docs](https://muzekit.com/docs/examples/react) or browse [all starters](https://github.com/Muzekit-HQ/muzekit-starters).

## What your users get

- **Video:** a timeline with playback and audio, animations, voiceover and auto captions.
- **Video templates:** start from yours; mark the fields to fill and lock the layers that must not move.
- **Downloads:** MP4, WEBM and GIF once you turn video downloads on (below), MOV too if you add it.
- **Design:** text with every Google font, images, video clips, shapes, pages and layers, with undo and shortcuts.
- **Brand kits:** your logos, colors and fonts in every video.
- **Your brand:** your colors, fonts, labels and language, on your own domain if you like.

## Quick start

You need Node.js 20.12 or newer and a Muzekit editor ([sign up](https://muzekit.com/signup)).

**1. Copy the starter**

```bash
npx degit Muzekit-HQ/muzekit-react-video-editor my-editor
cd my-editor
npm install
```

**2. Add your Test key**

Copy your Test key (`mk_test_…`) from **API keys** in the dashboard, then:

```bash
cp .env.example .env
# then paste the key after MUZEKIT_SECRET_KEY= in .env
```

![API keys in the Muzekit dashboard](.github/images/api-keys.webp)

**3. Run it**

```bash
npm run dev
```

Open http://localhost:5173. The editor loads for a demo user, and the session shows on your dashboard's Home. Test keys are free on `localhost` and `127.0.0.1`.

## Let your coding agent do it

Paste this into Claude Code, Cursor or Codex to start from this repo:

```text
Clone https://github.com/Muzekit-HQ/muzekit-react-video-editor into ./my-editor, run npm install and read AGENTS.md.
Then ask me to paste my Muzekit Test key into .env myself (never ask me for it in chat).
Run npm run dev and open http://localhost:5173.
```

Or to add the editor to the React app you already have:

```text
Add the Muzekit editor to this React app as a video editor, the way https://github.com/Muzekit-HQ/muzekit-react-video-editor does it:
a POST /api/muzekit-session route on our backend that opens a session for the signed-in user
with MUZEKIT_SECRET_KEY, and a component that mounts the editor with videoFormats ["mp4", "webm", "gif"].
Use our existing sign-in for the user. Never put the key in browser code or a VITE_ variable.
```

With the [Muzekit MCP server](https://muzekit.com/docs/mcp) connected, your agent reads your repo and writes the same files for your stack.

## How it works

![How it works: 1. the page posts to /api/muzekit-session on your server; 2. your server calls POST /v1/sessions with your secret key and your user's id; 3. Muzekit returns a short-lived client_secret; 4. your server passes it to the page; 5. Muzekit.mount() opens the editor for your user.](.github/images/how-it-works.webp)

The component loads the SDK script once, mounts the editor into a div it holds with `useRef`, and destroys it when it unmounts. Nothing secret is in the bundle: every `VITE_` variable is public, so the key must never be one. The backend route reads the signed-in user from your session or JWT before calling Muzekit.

| File | What it does |
|---|---|
| [`server/muzekit-session.js`](server/muzekit-session.js) | The route that opens a session for the signed-in user with your secret key (from the setup guide). |
| [`server/app.js`](server/app.js) | The Express app: a stand-in signed-in user, the session route and error answers. |
| [`src/components/MuzekitEditor.jsx`](src/components/MuzekitEditor.jsx) | The component that loads the SDK and mounts the editor with video downloads, and hands the editor to the app. |
| [`src/App.jsx`](src/App.jsx) | Your video app: a header with a templates button and save status, your videos, and a list of exports that fills as your user downloads. |
| [`vite.config.js`](vite.config.js) | Proxies `/api` to the Express server in development, so the browser calls one origin. |
| [`api/muzekit-session.js`](api/muzekit-session.js) | The same Express app as a Vercel Function, for the Vercel deploy. |

The editor component, `src/components/MuzekitEditor.jsx`. It is the setup guide's React component with video downloads and an `onReady` prop:

```jsx
import { useEffect, useRef } from "react";

const SDK = "https://editor.muzekit.com/sdk/v1.js";

function loadSdk() {
  if (window.Muzekit) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SDK;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export default function MuzekitEditor({ onReady }) {
  const ref = useRef(null);
  useEffect(() => {
    let editor;
    let gone = false;
    loadSdk().then(() => {
      if (gone) return;
      editor = window.Muzekit.mount(ref.current, {
      fetchClientSecret: () =>
        fetch("/api/muzekit-session", { method: "POST" })
          .then((r) => r.json())
          .then((s) => s.client_secret),
      videoFormats: ["mp4", "webm", "gif"],
      on: {
        // The app gets the editor: editor.on(), editor.openTemplates(), editor.save().
        ready: () => onReady?.(editor),
        save: (e) => console.log("Saved", e.template, e.revision),
        error: (e) => console.error("Muzekit", e.code, e.message),
      },
    });
    });
    return () => {
      gone = true;
      editor?.destroy();
    };
  }, []);
  return <div ref={ref} style={{ height: "100%" }} />;
}
```

## Turn on video downloads

Video downloads start off in a new editor. Turn them on under **Customize › Features** in the dashboard and pick the formats (MP4 by default; WEBM, GIF and MOV too). A video download renders on Muzekit's servers and spends your API credits, which is why the switch is yours. `videoFormats` in the component only narrows what the session allows; it can't turn video on.

## Talk to the editor from your app

`onReady` gives `src/App.jsx` the editor once it is open. The app listens for downloads and saves, and opens the templates picker from its own button:

```jsx
function onReady(editor) {
  editor.on("save", () => setSaved(time()));
  editor.on("download", (e) => setExports((list) => [{ format: e.format.toUpperCase(), at: time() }, ...list]));
  setEditor(editor);
}

<button onClick={() => editor.openTemplates("templates")}>Video templates</button>
```

`download` tells you the format the user saved (`mp4`, `webm`, `gif`). `save` gives the design's `template` id: store it against your user to reopen the video later or render it on your server. Every event and method is in the [Browser SDK](https://muzekit.com/docs/embed-sdk) docs.

## Video templates

Make your video templates in the Muzekit dashboard: a page's length comes from its videos, animations and audio. Mark the text, images and clips your users may change, and lock the rest. To open the picker on your templates every time, add `templatePicker: { open: "always", tab: "templates" }` to the mount options; see [editor modes](https://muzekit.com/docs/editor-modes).

## Use your own sign-in

The starter signs everyone in as one demo user, in `server/app.js`:

```js
app.use((req, res, next) => {
  req.user = { id: "demo-user", name: "Demo User", email: "demo@example.com" };
  next();
});
```

Replace it with your own: `req.user` from Passport or express-session, or the user from your JWT. Send your own stable id for each person: their designs and uploads follow that id across sessions.

## Make it yours

Set the editor's colors, fonts, corners, labels and language under **Customize** in the dashboard, and turn off the parts your users don't need. This starter's page follows the device's light or dark mode; set **Customize, Look, Theme** to System and the editor follows it too. Per session you can also open one template, start in fill mode (`mode: "fill"`, only the fields you marked) or view mode. See [editor modes](https://muzekit.com/docs/editor-modes).

![Customize the editor's look in the Muzekit dashboard](.github/images/customize-look.webp)

## Get the files

The SDK's `save` event gives you the design's `template` id. Store it against your user, then render it from your server in any format:

```js
const res = await fetch("https://api.muzekit.com/v1/renders", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MUZEKIT_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ template: "tpl_…", format: "mp4" }),
});
const render = await res.json();
```

A video render is queued: it answers `202` with `status: "queued"`. Get the render until it is `succeeded`, listen for the `render.succeeded` webhook, or send `Prefer: wait` to wait up to a minute for the finished file.

Or turn on **Render on save** under **Webhooks** and get the files each time a user saves. See [renders](https://muzekit.com/docs/api-reference/renders-create) and [webhooks](https://muzekit.com/docs/webhooks).

## Deploy

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-react-video-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-react-video-editor&amp;repository-name=muzekit-react-video-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-react-video-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

A deployed app needs a **Live key** (`mk_live_…`) and its address (like `https://app.example.com`) under **Live domains** on the dashboard's **Custom Domains** page. Test keys open the editor on localhost and on the staging addresses you list under **Test domains**. Set `MUZEKIT_SECRET_KEY` in your host's environment variables, never in the code.

Ship the static build to any host (Netlify, Vercel, S3 and CloudFront) and keep `MUZEKIT_SECRET_KEY` in the backend's environment. When the front end and API are on different domains, send credentials with the fetch or serve the API under the same domain.

## Common problems

**CORS errors on the session route.** In development the Vite server and your backend run on different ports. Proxy `/api` in `vite.config.js` with `server.proxy`, so the browser calls one origin and your session cookie goes along.

**A blank editor in a hidden tab.** The editor fills its container. A container with no height, like one inside a closed tab, shows nothing: give it a height when it is visible.

**TypeScript says Muzekit doesn't exist on Window.** Add `declare global { interface Window { Muzekit: any } }` to the component, or a `.d.ts` file.

## More starters

- [React Image Editor](https://github.com/Muzekit-HQ/muzekit-react-image-editor)
- [JavaScript Image Editor](https://github.com/Muzekit-HQ/muzekit-javascript-image-editor)
- [Angular Image Editor](https://github.com/Muzekit-HQ/muzekit-angular-image-editor)
- [Next.js Image Editor](https://github.com/Muzekit-HQ/muzekit-nextjs-image-editor)
- [Every Muzekit starter](https://github.com/Muzekit-HQ/muzekit-starters): Vue, Laravel, Rails, Django, Go and more.
- [Framework guides](https://muzekit.com/docs/examples) in the Muzekit docs.

## License

MIT. The starter code is yours to copy and change. The editor itself runs on [Muzekit](https://muzekit.com) and needs a Muzekit account.
