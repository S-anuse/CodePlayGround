// src/components/Header.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Header component
//
// Renders the top navigation bar which contains:
//   • App logo + branding
//   • "Live" indicator pulse dot
//   • "Reset Code" button  — resets both editors and preview to defaults
//   • "Export ZIP" button  — triggers the download via useExport
//
// Props:
//   onReset       () => void   — callback to reset all code to defaults
//   onExport      () => void   — callback to export ZIP
//   isExporting   boolean      — disables button while export is in progress
// ─────────────────────────────────────────────────────────────────────────────

import { Download, RotateCcw, Code2, Zap } from "lucide-react";

/**
 * @param {{ onReset: () => void, onExport: () => void, isExporting: boolean }} props
 */
function Header({ onReset, onExport, isExporting }) {
  return (
    /* Full-width bar pinned to the top.  We use a subtle bottom border to
       visually separate it from the editor panels below. */
    <header
      className="flex items-center justify-between px-5 py-3 border-b"
      style={{
        background: "var(--color-bg-elevated)",
        borderColor: "var(--color-border)",
        minHeight: "56px",
        flexShrink: 0, // prevents the header from shrinking in a flex column layout
      }}
    >
      {/* ── Left: Logo ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        {/* Gradient icon container */}
        <div
          className="flex items-center justify-center rounded-xl"
          style={{
            width: 36,
            height: 36,
            background: "linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))",
          }}
        >
          <Code2 size={18} color="#fff" />
        </div>

        {/* App name with gradient text effect */}
        <div className="flex flex-col leading-tight">
          <span className="text-gradient font-bold text-lg tracking-tight">
            LiveEdit
          </span>
          <span style={{ color: "var(--color-text-muted)", fontSize: "11px" }}>
            Code • Preview • Debug
          </span>
        </div>

        {/* Live status indicator — animated green dot */}
        <div
          className="flex items-center gap-1.5 ml-3 px-2 py-1 rounded-full"
          style={{ background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.25)" }}
        >
          <div className="pulse-dot" />
          <span style={{ color: "#22c55e", fontSize: "11px", fontWeight: 600 }}>
            LIVE
          </span>
        </div>
      </div>

      {/* ── Right: Action Buttons ────────────────────────────────────────── */}
      <div className="flex items-center gap-2">

        {/* Reset Code button — outlined style */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150"
          style={{
            background: "transparent",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-secondary)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-bg-hover)";
            e.currentTarget.style.color = "var(--color-text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--color-text-secondary)";
          }}
          title="Reset code to defaults"
        >
          <RotateCcw size={14} />
          Reset
        </button>

        {/* Export ZIP button — filled accent style */}
        <button
          onClick={onExport}
          disabled={isExporting}
          className="btn-accent flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{
            cursor: isExporting ? "not-allowed" : "pointer",
            opacity: isExporting ? 0.7 : 1,
          }}
          title="Export project as ZIP"
        >
          {/* Show spinner icon while exporting */}
          {isExporting ? (
            <Zap size={14} className="animate-spin" />
          ) : (
            <Download size={14} />
          )}
          {isExporting ? "Exporting…" : "Export ZIP"}
        </button>
      </div>
    </header>
  );
}

export default Header;
