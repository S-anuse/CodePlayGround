// src/hooks/usePreview.js
// ─────────────────────────────────────────────────────────────────────────────
// Custom hook: usePreview
//
// Builds a complete HTML document string (called `srcDoc`) from the three
// separate code strings (html, css, js).  This string is assigned to the
// <iframe srcDoc> attribute, which re-renders the iframe instantly without
// any network round-trips.
//
// Bonus: the hook monkey-patches console.log / warn / error / info inside the
// iframe so that messages surface in our built-in <Console> component.
// It also captures uncaught errors via window.onerror.
//
// How the console bridge works:
//   1. We serialise a tiny "bridge" script as a string.
//   2. We inject it as the very first <script> in the generated document.
//   3. That script overrides console.* to send postMessage to the parent.
//   4. The parent window (our React app) listens for those messages in a
//      useEffect and appends them to the `logs` state array.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useMemo } from "react";

/**
 * @typedef {{ type: "log"|"warn"|"error"|"info", message: string, timestamp: number }} LogEntry
 */

/**
 * @param {{ html: string, css: string, js: string }} code
 * @returns {{ srcDoc: string, logs: LogEntry[], clearLogs: () => void }}
 */
function usePreview({ html, css, js }) {
  // ── Console log state ────────────────────────────────────────────────────
  // Each entry has: { type, message, timestamp }
  const [logs, setLogs] = useState([]);

  /**
   * clearLogs - empties the console panel.
   * Exposed so the Clear button in <Console> can call it.
   */
  const clearLogs = () => setLogs([]);

  // ── Listen for postMessage from the iframe ───────────────────────────────
  useEffect(() => {
    /**
     * handleMessage
     * Fires every time the iframe (or any child window) calls postMessage.
     * We only process messages that have `source: "live-editor-console"`.
     */
    const handleMessage = (event) => {
      if (!event.data || event.data.source !== "live-editor-console") return;

      const { type, args } = event.data;

      // Convert the args array to a human-readable string.
      // Primitives are stringified; objects are JSON-pretty-printed.
      const message = args
        .map((arg) => {
          if (typeof arg === "object" && arg !== null) {
            try {
              return JSON.stringify(arg, null, 2);
            } catch {
              return String(arg);
            }
          }
          return String(arg);
        })
        .join(" ");

      setLogs((prev) => [
        ...prev,
        { type, message, timestamp: Date.now() },
      ]);
    };

    window.addEventListener("message", handleMessage);

    // Cleanup: remove the listener when this hook unmounts or deps change.
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // ── Build the srcDoc ─────────────────────────────────────────────────────
  // useMemo re-builds the document only when html / css / js actually change.
  const srcDoc = useMemo(() => {
    /**
     * consoleBridgeScript
     * This JavaScript string is injected verbatim into the iframe.
     * It overrides the four console methods and hooks window.onerror so that
     * anything the user-written JS calls ends up in our built-in console.
     *
     * postMessage is used because the iframe may be cross-origin (or sandboxed).
     */
    const consoleBridgeScript = `
      (function() {
        // Helper: serialise and relay a console call to the parent window.
        function relay(type, args) {
          try {
            // Convert DOM nodes / circular refs safely.
            var safeArgs = Array.from(args).map(function(a) {
              if (a instanceof Error) return a.message;
              if (typeof a === "object" && a !== null) {
                try { return JSON.parse(JSON.stringify(a)); } catch(e) { return String(a); }
              }
              return a;
            });
            window.parent.postMessage({ source: "live-editor-console", type: type, args: safeArgs }, "*");
          } catch(e) { /* silently ignore relay failures */ }
        }

        // Override the four standard console methods.
        ["log", "warn", "error", "info"].forEach(function(method) {
          var orig = console[method].bind(console);
          console[method] = function() {
            orig.apply(console, arguments);   // still print to browser devtools
            relay(method, arguments);
          };
        });

        // Capture uncaught runtime errors.
        window.onerror = function(message, source, lineno, colno, error) {
          relay("error", [message + " (line " + lineno + ")"]);
          return false; // let the browser still mark the error
        };

        // Capture unhandled promise rejections.
        window.addEventListener("unhandledrejection", function(ev) {
          relay("error", ["Unhandled Promise rejection: " + (ev.reason && ev.reason.message || ev.reason)]);
        });
      })();
    `;

    // ── Merge user HTML with injected CSS, JS, and bridge script ──────────
    // Strategy:
    //   • If the user's HTML has a </head> tag, insert <style> before it.
    //   • If the user's HTML has a </body> tag, insert <script> before it.
    //   • Otherwise append to the end.
    //
    // This respects any custom <head> content the user may have written.

    let doc = html;

    // 1. Inject CSS into <head>
    const styleTag = `<style>\n${css}\n</style>`;
    if (doc.includes("</head>")) {
      doc = doc.replace("</head>", `${styleTag}\n</head>`);
    } else {
      doc = styleTag + "\n" + doc;
    }

    // 2. Inject console bridge + user JS before </body>
    const scriptTag = `<script>\n${consoleBridgeScript}\n${js}\n<\/script>`;
    if (doc.includes("</body>")) {
      doc = doc.replace("</body>", `${scriptTag}\n</body>`);
    } else {
      doc = doc + "\n" + scriptTag;
    }

    return doc;
  }, [html, css, js]);

  return { srcDoc, logs, clearLogs };
}

export default usePreview;
