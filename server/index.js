import fs from "node:fs";
import path from "node:path";
import express from "express";
import app from "./app.js";

// After `npm run build`, the same server also serves the app from dist/.
const dist = path.join(import.meta.dirname, "../dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
  app.use(express.static(dist));
  app.get("/{*path}", (req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`Server on http://localhost:${port}`));
