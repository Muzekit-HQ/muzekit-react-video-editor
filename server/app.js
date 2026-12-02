import express from "express";
import { addMuzekitSession } from "./muzekit-session.js";

// Reads .env when there is one (local runs). Hosts set the variable themselves.
try {
  process.loadEnvFile();
} catch {}

const app = express();

// Stand-in sign-in, so the starter runs at once. Replace it with your own:
// req.user from Passport or express-session, or the user from your JWT.
app.use((req, res, next) => {
  req.user = { id: "demo-user", name: "Demo User", email: "demo@example.com" };
  next();
});

app.use("/api/muzekit-session", (req, res, next) => {
  if (process.env.MUZEKIT_SECRET_KEY) return next();
  res.status(500).json({ error: "Add MUZEKIT_SECRET_KEY to .env (copy .env.example), then restart." });
});

addMuzekitSession(app);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

export default app;
