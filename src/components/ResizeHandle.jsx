// src/components/ResizeHandle.jsx
// ─────────────────────────────────────────────────────────────────────────────
// ResizeHandle component
//
// A vertical drag handle that sits between the editor panel and the preview
// panel, allowing the user to resize both sections horizontally.
//
// How it works:
//   1. When the user presses the mouse button on the handle, we start
//      listening for global mousemove and mouseup events.
//   2. On each mousemove we compute the new left-panel width as a percentage
//      of the parent container and clamp it between 20% and 80%.
//   3. The parent component (App.jsx) stores this percentage in state and
//      applies it as an inline `flex-basis` style to the editor container.
//   4. On mouseup we stop listening and mark dragging as done.
//
// Props:
//   onResize   (widthPct: number) => void  — called with new left-panel %
//   containerRef  React.RefObject           — ref to the outer flex container
//                                            used for x-position calculations
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback } from "react";

/**
 * @param {{
 *   onResize: (pct: number) => void,
 *   containerRef: React.RefObject<HTMLDivElement>
 * }} props
 */
function ResizeHandle({ onResize, containerRef }) {
  const [dragging, setDragging] = useState(false);

  /**
   * handleMouseDown
   * Attaches global mousemove + mouseup listeners and starts a drag session.
   */
  const handleMouseDown = useCallback(
    (e) => {
      e.preventDefault(); // prevent text selection while dragging
      setDragging(true);

      /**
       * onMouseMove
       * Fires continuously as the user drags.
       * We compute the cursor's x position relative to the container and
       * express it as a percentage.
       */
      const onMouseMove = (moveEvent) => {
        if (!containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const relativeX = moveEvent.clientX - containerRect.left;
        const pct = (relativeX / containerRect.width) * 100;

        // Clamp between 20% and 80% to prevent panels from disappearing.
        const clamped = Math.min(80, Math.max(20, pct));
        onResize(clamped);
      };

      /** onMouseUp — clean up global listeners */
      const onMouseUp = () => {
        setDragging(false);
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
        // Restore text cursor
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };

      // While dragging we want a col-resize cursor everywhere, not just on the
      // handle itself (the mouse may move off the handle during fast drags).
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none"; // prevent text selection

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [onResize, containerRef]
  );

  return (
    <div
      /* resize-handle class sets appearance; .dragging class darkens it */
      className={`resize-handle ${dragging ? "dragging" : ""}`}
      onMouseDown={handleMouseDown}
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize editor and preview panels"
      tabIndex={0}
      /* Keyboard support: left/right arrow keys adjust the split */
      onKeyDown={(e) => {
        const STEP = 5; // percentage points to move per keypress
        if (e.key === "ArrowLeft") onResize(Math.max(20, (prev) => prev - STEP));
        if (e.key === "ArrowRight") onResize(Math.min(80, (prev) => prev + STEP));
      }}
    />
  );
}

export default ResizeHandle;
