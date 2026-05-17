// src/hooks/useExport.js
// ─────────────────────────────────────────────────────────────────────────────
// Custom hook: useExport
//
// Provides an `exportProject` function that:
//   1. Creates an in-memory ZIP archive using JSZip.
//   2. Adds three files: index.html, style.css, script.js.
//   3. The HTML file links the CSS and JS externally so they work correctly
//      when unzipped.
//   4. Triggers a file download using file-saver's saveAs utility.
//
// Dependencies: jszip, file-saver (both installed via npm)
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";

/**
 * @param {{ html: string, css: string, js: string }} code
 * @returns {{ exportProject: () => Promise<void> }}
 */
function useExport({ html, css, js }) {
  /**
   * exportProject
   * Async function that builds and downloads the ZIP.
   * We wrap it in useCallback so the reference stays stable across renders —
   * useful if it is ever passed as a prop to a memoised child component.
   */
  const exportProject = useCallback(async () => {
    // ── Step 1: Create a new JSZip instance ────────────────────────────────
    const zip = new JSZip();

    // ── Step 2: Build the standalone index.html ───────────────────────────
    // We reconstruct the HTML so that it externally links style.css and
    // script.js instead of embedding them inline.
    let exportHtml = html;

    // Insert <link> to style.css just before </head>
    const linkTag = `  <link rel="stylesheet" href="style.css" />`;
    if (exportHtml.includes("</head>")) {
      exportHtml = exportHtml.replace("</head>", `${linkTag}\n</head>`);
    } else {
      exportHtml = linkTag + "\n" + exportHtml;
    }

    // Insert <script> for script.js just before </body>
    const scriptTag = `  <script src="script.js"><\/script>`;
    if (exportHtml.includes("</body>")) {
      exportHtml = exportHtml.replace("</body>", `${scriptTag}\n</body>`);
    } else {
      exportHtml = exportHtml + "\n" + scriptTag;
    }

    // ── Step 3: Add files to the zip ──────────────────────────────────────
    zip.file("index.html", exportHtml);
    zip.file("style.css", css);
    zip.file("script.js", js);

    // ── Step 4: Generate the blob and trigger download ────────────────────
    // `generateAsync` is Promise-based and does the heavy compression work.
    const blob = await zip.generateAsync({ type: "blob" });

    // saveAs (from file-saver) invokes the browser's "Save As" dialog or
    // automatically downloads to the default download directory.
    saveAs(blob, "live-code-editor-project.zip");
  }, [html, css, js]);

  return { exportProject };
}

export default useExport;
