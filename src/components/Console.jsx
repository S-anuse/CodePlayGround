// src/components/Console.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Console component
//
// Displays log messages captured from the preview iframe.
// Each message has a `type` ("log", "warn", "error", "info") which maps to
// a CSS class (console-log, console-warn, etc.) defined in index.css.
//
// The panel can be:
//   • collapsed / expanded via the chevron toggle button
//   • cleared with the trash icon button
//
// Props:
//   logs          LogEntry[]   — array of { type, message, timestamp }
//   onClear       () => void   — empties the log array
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import { Terminal, Trash2, ChevronDown, ChevronUp } from "lucide-react";

/**
 * Maps a console type to the CSS class that styles it.
 * All classes are declared in index.css.
 */
const TYPE_CLASS = {
  log:   "console-log",
  warn:  "console-warn",
  error: "console-error",
  info:  "console-info",
};

/**
 * Maps a console type to a short prefix symbol rendered before the message.
 */
const TYPE_PREFIX = {
  log:   "›",
  warn:  "⚠",
  error: "✖",
  info:  "ℹ",
};

/**
 * @param {{ logs: import('../hooks/usePreview').LogEntry[], onClear: () => void }} props
 */
function Console({ logs, onClear }) {
  // ── Collapsed state ──────────────────────────────────────────────────────
  // When collapsed the panel shrinks to just its title bar.
  const [collapsed, setCollapsed] = useState(false);

  // ── Auto-scroll ──────────────────────────────────────────────────────────
  // Whenever a new log entry is added we scroll to the bottom of the list.
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!collapsed && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, collapsed]);

  // ── Unread badge ─────────────────────────────────────────────────────────
  // Show a count badge when the console is collapsed and new logs arrive.
  const unreadCount = collapsed ? logs.length : 0;

  return (
    <div
      className="flex flex-col border-t"
      style={{
        background: "var(--color-bg-surface)",
        borderColor: "var(--color-border)",
        // When collapsed only show the title bar (~40px); otherwise full height.
        height: collapsed ? "auto" : "var(--console-height)",
        flexShrink: 0,
        transition: "height 0.2s ease",
      }}
    >
      {/* ── Title bar ───────────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-2 px-4 py-2 border-b"
        style={{
          background: "var(--color-bg-elevated)",
          borderColor: "var(--color-border)",
          flexShrink: 0,
        }}
      >
        {/* Icon */}
        <Terminal size={14} style={{ color: "var(--color-text-secondary)" }} />

        {/* Label */}
        <span
          style={{
            color: "var(--color-text-secondary)",
            fontSize: "12px",
            fontWeight: 500,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          Console
        </span>

        {/* Unread count badge (visible only when collapsed) */}
        {unreadCount > 0 && (
          <span
            className="flex items-center justify-center rounded-full text-white font-bold"
            style={{
              background: "var(--color-accent)",
              fontSize: "10px",
              width: 18,
              height: 18,
              lineHeight: 1,
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Log count */}
        {logs.length > 0 && !collapsed && (
          <span style={{ color: "var(--color-text-muted)", fontSize: "11px" }}>
            {logs.length} {logs.length === 1 ? "entry" : "entries"}
          </span>
        )}

        {/* Clear button */}
        <button
          onClick={onClear}
          className="icon-btn"
          title="Clear console"
          disabled={logs.length === 0}
          style={{ opacity: logs.length === 0 ? 0.4 : 1 }}
        >
          <Trash2 size={13} />
        </button>

        {/* Collapse / Expand toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="icon-btn"
          title={collapsed ? "Expand console" : "Collapse console"}
        >
          {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* ── Log list ────────────────────────────────────────────────────── */}
      {/* Hidden when collapsed */}
      {!collapsed && (
        <div
          className="flex-1 overflow-y-auto"
          style={{ padding: "8px 0" }}
        >
          {/* Empty state */}
          {logs.length === 0 ? (
            <div
              className="flex items-center justify-center h-full"
              style={{ color: "var(--color-text-muted)", fontSize: "12px" }}
            >
              No console output yet. Try{" "}
              <code
                style={{
                  margin: "0 4px",
                  padding: "1px 5px",
                  background: "var(--color-bg-hover)",
                  borderRadius: 4,
                  fontFamily: "monospace",
                }}
              >
                console.log()
              </code>{" "}
              in the JS tab.
            </div>
          ) : (
            logs.map((entry, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 px-4 py-1 ${TYPE_CLASS[entry.type] ?? "console-log"}`}
                style={{
                  fontSize: "12.5px",
                  fontFamily: '"JetBrains Mono", "Fira Code", "Consolas", monospace',
                  lineHeight: 1.6,
                  borderBottom: "1px solid transparent",
                  /* Subtle background stripe for errors and warnings */
                  background:
                    entry.type === "error"
                      ? "rgba(248, 113, 113, 0.06)"
                      : entry.type === "warn"
                      ? "rgba(251, 191, 36, 0.06)"
                      : "transparent",
                }}
              >
                {/* Type prefix symbol */}
                <span style={{ opacity: 0.6, userSelect: "none", flexShrink: 0 }}>
                  {TYPE_PREFIX[entry.type] ?? "›"}
                </span>
                {/* Message — pre-wrap preserves newlines from JSON.stringify */}
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-all",
                    margin: 0,
                    flex: 1,
                  }}
                >
                  {entry.message}
                </pre>
              </div>
            ))
          )}

          {/* Invisible anchor element used for auto-scrolling */}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}

export default Console;
