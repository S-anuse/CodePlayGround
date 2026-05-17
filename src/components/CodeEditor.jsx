// src/components/CodeEditor.jsx
// ─────────────────────────────────────────────────────────────────────────────
// CodeEditor component
//
// Renders the code editing area.  Currently uses a plain <textarea> for
// maximum simplicity and zero extra dependencies.  The textarea is styled
// with the `.code-textarea` class from index.css to look monospaced and
// code-like.
//
// Enhancement note for the future:
//   Replacing the <textarea> with CodeMirror 6 or Monaco Editor would add
//   syntax highlighting, line numbers, bracket matching, etc.  The interface
//   of this component (props) would remain the same.
//
// Props:
//   code          string                — current code string
//   language      "html"|"css"|"js"     — active language (used for aria-label)
//   onChange      (newCode: string) => void
// ─────────────────────────────────────────────────────────────────────────────

import TabBar from "./TabBar.jsx";

/**
 * @param {{
 *   code: string,
 *   language: string,
 *   onChange: (v: string) => void,
 *   activeTab: string,
 *   onTabChange: (tab: string) => void,
 * }} props
 */
function CodeEditor({ code, language, onChange, activeTab, onTabChange }) {
  /**
   * handleKeyDown
   * Intercepts the Tab key so that pressing Tab inside the textarea inserts
   * two spaces (the standard web-editor behaviour) instead of moving focus
   * to the next element.
   */
  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault(); // stop focus from moving

      const el = e.target;
      const start = el.selectionStart;
      const end = el.selectionEnd;

      // Build the new value: text before cursor + 2 spaces + text after cursor
      const newValue =
        code.substring(0, start) + "  " + code.substring(end);

      onChange(newValue);

      // Restore cursor the tick after React re-renders the textarea value.
      // requestAnimationFrame guarantees the DOM has already been updated.
      requestAnimationFrame(() => {
        el.selectionStart = start + 2;
        el.selectionEnd = start + 2;
      });
    }
  };

  return (
    /* Outer container fills the full available height of its parent flex cell.
       It must be position:relative so the textarea can be absolutely positioned
       inside it if needed in the future. */
    <div className="flex flex-col h-full" style={{ overflow: "hidden" }}>
      {/* Tab bar sits at the top of the editor panel */}
      <TabBar activeTab={activeTab} onTabChange={onTabChange} />

      {/* Scrollable code area */}
      <div className="flex-1 overflow-auto">
        <textarea
          /* code-textarea class is in index.css — sets monospace font, etc. */
          className="code-textarea"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}        // disable browser spell-checking for code
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          aria-label={`${language.toUpperCase()} code editor`}
          style={{
            // Make the textarea fill the remaining space.
            // We use min-height so that short files don't look cramped.
            minHeight: "100%",
            height: "100%",
          }}
        />
      </div>
    </div>
  );
}

export default CodeEditor;
