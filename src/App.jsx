import { useState } from "react";
import MuzekitEditor from "./components/MuzekitEditor.jsx";

// Your video app around the editor: a header, your videos and their exports
// in a side panel, and the editor filling the rest. The videos are
// placeholders; the exports list is real and fills as your user downloads.
const VIDEOS = [
  { name: "Launch reel", meta: "9:16 · 0:15", color: "linear-gradient(160deg, #0f172a, #7c3aed)" },
  { name: "Customer story", meta: "16:9 · 0:30", color: "linear-gradient(160deg, #134e4a, #2dd4bf)" },
  { name: "Feature teaser", meta: "1:1 · 0:08", color: "linear-gradient(160deg, #7c2d12, #fb923c)" },
  { name: "Webinar promo", meta: "9:16 · 0:12", color: "linear-gradient(160deg, #1e3a8a, #60a5fa)" },
];

const time = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function App() {
  const [editor, setEditor] = useState(null);
  const [saved, setSaved] = useState(null);
  const [exports, setExports] = useState([]);

  // The editor is open: listen for saves and downloads, and keep it for the buttons.
  function onReady(ed) {
    ed.on("save", () => setSaved(time()));
    ed.on("download", (e) => setExports((list) => [{ format: e.format.toUpperCase(), at: time() }, ...list]));
    setEditor(ed);
  }

  return (
    <div className="app">
      <header className="header">
        <a className="brand" href="#">
          <span className="logo" aria-hidden="true" />
          Your app
        </a>
        <span className="divider" aria-hidden="true" />
        <div className="project">
          <span className="project-name">Launch reel</span>
          <span className="chip">9:16 · 0:15</span>
        </div>
        <div className="header-actions">
          <span className="status">{saved ? `Saved ${saved}` : "Not saved yet"}</span>
          <button type="button" className="button" disabled={!editor} onClick={() => editor.openTemplates("templates")}>
            Video templates
          </button>
          <span className="avatar" aria-hidden="true">
            DU
          </span>
        </div>
      </header>

      <div className="body">
        <aside className="panel" aria-label="Your videos">
          <div className="panel-title">Videos</div>
          {VIDEOS.map((v, i) => (
            <a key={v.name} href="#" className="video" aria-current={i === 0 ? "page" : undefined}>
              <span className="thumb" style={{ background: v.color }}>
                <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
              </span>
              <span className="video-text">
                <span className="video-name">{v.name}</span>
                <span className="video-meta">{v.meta}</span>
              </span>
            </a>
          ))}

          <div className="panel-title exports-title">Exports</div>
          {exports.length ? (
            exports.map((x, i) => (
              <div key={i} className="export">
                <span className="format">{x.format}</span>
                Downloaded
                <span className="at">{x.at}</span>
              </div>
            ))
          ) : (
            <p className="empty">Downloads from the editor show up here.</p>
          )}
        </aside>

        <main className="editor">
          <MuzekitEditor onReady={onReady} />
        </main>
      </div>
    </div>
  );
}
