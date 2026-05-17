// src/components/TabBar.jsx
// ─────────────────────────────────────────────────────────────────────────────
// TabBar component
//
// Renders the HTML / CSS / JS language tabs above the code editor.
// The active tab is highlighted with a coloured bottom border that matches
// the convention used by popular editors:
//   HTML = orange, CSS = sky blue, JS = yellow
//
// Props:
//   activeTab     "html" | "css" | "js"   — currently selected tab
//   onTabChange   (tab: string) => void    — called when a tab is clicked
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Tab definitions: each entry maps a tab key to its display label and colour.
 * The `color` value is set as a CSS custom property on the <button> element so
 * that the ::after pseudo-element in index.css can read it.
 */
const TABS = [
  { key: "html", label: "HTML",       color: "var(--color-tab-html)", dot: "🟠" },
  { key: "css",  label: "CSS",        color: "var(--color-tab-css)",  dot: "🔵" },
  { key: "js",   label: "JavaScript", color: "var(--color-tab-js)",   dot: "🟡" },
];

/**
 * @param {{ activeTab: string, onTabChange: (tab: string) => void }} props
 */
function TabBar({ activeTab, onTabChange }) {
  return (
    /* The tab-bar class is defined in index.css */
    <div className="tab-bar">
      {TABS.map(({ key, label, color, dot }) => {
        const isActive = key === activeTab;

        return (
          <button
            key={key}
            /* The "tab" and optional "active" classes are also in index.css.
               The --tab-color custom property is consumed by the ::after rule. */
            className={`tab ${isActive ? "active" : ""}`}
            style={{ "--tab-color": color }}
            onClick={() => onTabChange(key)}
            aria-selected={isActive}
            aria-label={`Switch to ${label} editor`}
          >
            {/* Coloured dot for quick visual identification */}
            <span aria-hidden="true" style={{ fontSize: "8px" }}>
              {dot}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default TabBar;
