// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// App — Root Component
//
// This is the top-level component that:
//   1. Holds all editor state (html, css, js code strings + active tab).
//   2. Persists state to localStorage via useLocalStorage.
//   3. Derives the live preview srcDoc and console logs via usePreview.
//   4. Wires up the Export ZIP feature via useExport.
//   5. Composes the UI from child components:
//        Header        — top nav bar (logo, reset, export)
//        CodeEditor    — textarea + tab bar on the left
//        ResizeHandle  — draggable splitter between left and right
//        Preview       — live iframe on the right
//        Console       — collapsible log panel at the bottom right
//
// Layout (flex-based):
//
//   ┌──────────────────────────────────────────────────┐
//   │  <Header>                                        │
//   ├─────────────────┬───┬──────────────────────────  │
//   │                 │   │  <Preview>                 │
//   │  <CodeEditor>   │ R │──────────────────────────  │
//   │                 │ e │  <Console>                 │
//   │                 │ s │                            │
//   └─────────────────┴───┴────────────────────────────┘
//
// ─────────────────────────────────────────────────────────────────────────────

import { useRef, useState } from "react";

// Custom hooks
import useLocalStorage from "./hooks/useLocalStorage.js";
import usePreview      from "./hooks/usePreview.js";
import useExport       from "./hooks/useExport.js";

// Default starter code
import {
  DEFAULT_HTML,
  DEFAULT_CSS,
  DEFAULT_JS,
} from "./constants/defaultCode.js";

// UI Components
import Header       from "./components/Header.jsx";
import CodeEditor   from "./components/CodeEditor.jsx";
import ResizeHandle from "./components/ResizeHandle.jsx";
import Preview      from "./components/Preview.jsx";
import Console      from "./components/Console.jsx";

// ── localStorage keys ────────────────────────────────────────────────────────
// Naming convention: "liveedit-<field>" avoids collisions with other apps.
const LS_KEY_HTML     = "liveedit-html";
const LS_KEY_CSS      = "liveedit-css";
const LS_KEY_JS       = "liveedit-js";
const LS_KEY_SPLIT    = "liveedit-split";   // editor / preview split %
const LS_KEY_TAB      = "liveedit-tab";     // which tab is active

function App() {
  // ── Persisted code state ─────────────────────────────────────────────────
  // Each of these reads from localStorage on mount and writes back on change.
  const [html, setHtml] = useLocalStorage(LS_KEY_HTML, DEFAULT_HTML);
  const [css,  setCss]  = useLocalStorage(LS_KEY_CSS,  DEFAULT_CSS);
  const [js,   setJs]   = useLocalStorage(LS_KEY_JS,   DEFAULT_JS);

  // ── UI state ─────────────────────────────────────────────────────────────
  // Active editor tab ("html" | "css" | "js")
  const [activeTab, setActiveTab] = useLocalStorage(LS_KEY_TAB, "html");

  // Editor panel width as a percentage of the main content area.
  // Default is 50% (equal split).
  const [splitPct, setSplitPct] = useLocalStorage(LS_KEY_SPLIT, 50);

  // Whether the export is in progress (shows a spinner on the button).
  const [isExporting, setIsExporting] = useState(false);

  // ── Ref to the main content flex container ────────────────────────────────
  // Used by ResizeHandle to calculate x-position relative to the container.
  const mainRef = useRef(null);

  // ── Derived: which code string is currently being edited ─────────────────
  // Map from tab key to [getter, setter] for the active code.
  const CODE_MAP = {
    html: [html, setHtml],
    css:  [css,  setCss],
    js:   [js,   setJs],
  };
  const [activeCode, setActiveCode] = CODE_MAP[activeTab];

  // ── Preview hook ──────────────────────────────────────────────────────────
  // Builds the iframe srcDoc and exposes console log state.
  const { srcDoc, logs, clearLogs } = usePreview({ html, css, js });

  // ── Export hook ───────────────────────────────────────────────────────────
  // Handles zip generation and file download.
  const { exportProject } = useExport({ html, css, js });

  // ── Handlers ─────────────────────────────────────────────────────────────

  /**
   * handleReset
   * Restores all three code files to their defaults.
   * A window.confirm prevents accidental data loss.
   */
  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all code to the default starter template?\nThis will overwrite your current work."
    );
    if (!confirmed) return;

    setHtml(DEFAULT_HTML);
    setCss(DEFAULT_CSS);
    setJs(DEFAULT_JS);
    setActiveTab("html");
    clearLogs();
  };

  /**
   * handleExport
   * Async wrapper so we can show a loading state on the button.
   */
  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportProject();
    } finally {
      // Even if the export fails, re-enable the button.
      setIsExporting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    /*
     * Root container: full viewport height, dark background, flex column.
     * `overflow: hidden` ensures inner panels manage their own scroll.
     */
    <div
      className="flex flex-col"
      style={{ height: "100vh", background: "var(--color-bg-base)", overflow: "hidden" }}
    >
      {/* ── Top Navigation Bar ─────────────────────────────────────────── */}
      <Header
        onReset={handleReset}
        onExport={handleExport}
        isExporting={isExporting}
      />

      {/* ── Main Content Area ──────────────────────────────────────────── */}
      {/*
       * flex-row: editor on the left, resize handle in the middle,
       * preview + console on the right.
       * flex: 1 makes it fill the remaining vertical space below the header.
       */}
      <div
        ref={mainRef}
        className="flex flex-row flex-1"
        style={{ overflow: "hidden", minHeight: 0 }}
      >
        {/* ── Left Panel: Code Editor ──────────────────────────────────── */}
        {/*
         * flex-basis is set dynamically from splitPct state.
         * We also add a 1px right border to visually separate it from the
         * resize handle.
         */}
        <div
          className="panel flex flex-col"
          style={{
            flexBasis: `${splitPct}%`,
            flexShrink: 0,
            flexGrow: 0,
            minWidth: "20%",
            maxWidth: "80%",
            borderRadius: 0,
            border: "none",
            borderRight: "1px solid var(--color-border)",
          }}
        >
          <CodeEditor
            code={activeCode}
            language={activeTab}
            onChange={setActiveCode}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        {/* ── Resize Handle ────────────────────────────────────────────── */}
        <ResizeHandle onResize={setSplitPct} containerRef={mainRef} />

        {/* ── Right Panel: Preview + Console ───────────────────────────── */}
        {/*
         * flex: 1 means it takes all remaining width after the editor and
         * the handle.  We nest two sub-panels vertically (preview on top,
         * console on bottom) using another flex-col.
         */}
        <div
          className="flex flex-col flex-1"
          style={{ minWidth: 0, overflow: "hidden" }}
        >
          {/* Live Preview — fills all space above the console */}
          <div className="flex-1" style={{ overflow: "hidden", minHeight: 0 }}>
            <Preview srcDoc={srcDoc} />
          </div>

          {/* Built-in Console — fixed height at the bottom */}
          <Console logs={logs} onClear={clearLogs} />
        </div>
      </div>
    </div>
  );
}

export default App;
