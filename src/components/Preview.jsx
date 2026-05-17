// src/components/Preview.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Preview component
//
// Renders the live preview inside a sandboxed <iframe>.
// The `srcDoc` prop (built by usePreview hook) is assigned directly to the
// iframe so the browser re-parses and re-renders the full document on every
// change — with zero network activity.
//
// Security note:
//   `sandbox` is set to allow-scripts so that the user's JavaScript runs.
//   We intentionally do NOT include allow-same-origin to keep the iframe
//   isolated from the parent window's DOM and cookies.
//   The console bridge still works because postMessage is allowed even across
//   origins.
//
// Props:
//   srcDoc   string  — full HTML document string to render in the iframe
// ─────────────────────────────────────────────────────────────────────────────

import { Monitor } from "lucide-react";

/**
 * @param {{ srcDoc: string }} props
 */
function Preview({ srcDoc }) {
  return (
    /* Outer wrapper: fills its parent's available space.
       `overflow: hidden` clips the iframe at the panel boundaries. */
    <div
      className="flex flex-col h-full"
      style={{ background: "var(--color-bg-surface)", overflow: "hidden" }}
    >
      {/* ── Panel title bar ─────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b"
        style={{
          background: "var(--color-bg-elevated)",
          borderColor: "var(--color-border)",
          flexShrink: 0,
        }}
      >
        <Monitor size={14} style={{ color: "var(--color-text-secondary)" }} />
        <span
          style={{
            color: "var(--color-text-secondary)",
            fontSize: "12px",
            fontWeight: 500,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          Preview
        </span>

        {/* Decorative traffic-light dots (macOS style) */}
        <div className="flex items-center gap-1.5 ml-auto">
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f87171" }} />
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fbbf24" }} />
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
        </div>
      </div>

      {/* ── iframe ──────────────────────────────────────────────────────── */}
      {/* The white background is intentional — it mimics a real browser tab.
          The user's CSS can override it within the iframe. */}
      <div className="flex-1" style={{ overflow: "hidden", background: "#fff" }}>
        <iframe
          className="preview-iframe" // defined in index.css
          srcDoc={srcDoc}
          title="Live Preview"
          /*
           * sandbox attribute breakdown:
           *   allow-scripts        — the user's JS can run
           *   allow-forms          — HTML forms can submit
           *   allow-modals         — alert() / confirm() work
           *   allow-popups         — window.open() works
           *
           * NOT included:
           *   allow-same-origin    — keeps iframe isolated from parent
           */
          sandbox="allow-scripts allow-forms allow-modals allow-popups"
        />
      </div>
    </div>
  );
}

export default Preview;
