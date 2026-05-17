// src/main.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Application entry point.
// React 18 uses `createRoot` instead of the older `ReactDOM.render`.
// StrictMode renders every component twice in development to help you catch
// side-effects early — it has no effect in production.
// ─────────────────────────────────────────────────────────────────────────────

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css"; // Global styles (Tailwind + custom CSS variables)
import App from "./App.jsx"; // Root application component

// Mount the React tree on the <div id="root"> element inside index.html
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
