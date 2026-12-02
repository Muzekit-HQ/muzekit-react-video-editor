import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the Express server (server/index.js) runs on port 3001 and
// Vite sends /api to it, so the browser talks to one origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:3001" },
  },
});
