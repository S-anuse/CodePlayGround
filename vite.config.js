// vite.config.js
// ─────────────────────────────────────────────────────────────────────────────
// Vite build configuration.
// We use the official @tailwindcss/vite plugin which handles all Tailwind CSS
// processing during development and production builds without a separate
// PostCSS config file.
// ─────────────────────────────────────────────────────────────────────────────

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),       // enables React Fast-Refresh + JSX transform
    tailwindcss(), // processes Tailwind CSS directives (@import "tailwindcss")
  ],
});
