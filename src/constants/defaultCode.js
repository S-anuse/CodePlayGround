// src/constants/defaultCode.js
// ─────────────────────────────────────────────────────────────────────────────
// Default starter code that is pre-loaded when the user opens the editor for
// the very first time (or after clearing localStorage).
//
// Each export is a plain string containing a code snippet.
// The HTML snippet already has a <link> and <script> placeholders so that the
// preview iframe can work without the user having to write boilerplate.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Starter HTML — demonstrates a simple animated card layout.
 * The preview engine injects <style> and <script> content produced by the
 * other two tabs around the <!-- STYLE --> and <!-- SCRIPT --> markers
 * (see hooks/usePreview.js for the injection logic).
 */
export const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Live Preview</title>
</head>
<body>

  <div class="container">
    <div class="card">
      <div class="icon">⚡</div>
      <h1>Live Code Editor</h1>
      <p>
        Edit the <strong>HTML</strong>, <strong>CSS</strong>, and
        <strong>JavaScript</strong> tabs and watch the preview update
        in real time!
      </p>
      <button id="clickMe">Click me</button>
      <p id="message" class="message"></p>
    </div>
  </div>

</body>
</html>`;

/**
 * Starter CSS — styles for the demo card above.
 */
export const DEFAULT_CSS = `/* Global reset */
* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0d0f17 0%, #1a1e2e 100%);
  font-family: "Inter", system-ui, sans-serif;
}

.container {
  padding: 24px;
  width: 100%;
  max-width: 480px;
}

.card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 40px 32px;
  text-align: center;
  backdrop-filter: blur(12px);
  animation: slideUp 0.6s ease both;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0);    }
}

.icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #e2e8f0;
  margin-bottom: 12px;
}

p {
  color: #94a3b8;
  line-height: 1.6;
  margin-bottom: 24px;
}

strong { color: #a78bfa; }

button {
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  color: #fff;
  border: none;
  padding: 12px 28px;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.15s;
  margin-bottom: 16px;
}

button:hover {
  box-shadow: 0 0 24px rgba(124, 58, 237, 0.5);
  transform: translateY(-2px);
}

.message {
  font-size: 0.95rem;
  min-height: 24px;
  color: #22c55e !important;
  margin-bottom: 0;
}`;

/**
 * Starter JavaScript — simple DOM interaction tied to the button above.
 * console.log / warn / error calls here will appear in the built-in console.
 */
export const DEFAULT_JS = `// JavaScript is injected into the preview iframe.
// console.log, console.warn, and console.error are all captured!

const btn = document.getElementById("clickMe");
const msg = document.getElementById("message");

const messages = [
  "🚀 Hello from LiveEdit!",
  "🎨 Try editing the CSS tab.",
  "🛠️ Check the console below.",
  "⚡ Changes appear instantly!",
];

let count = 0;

btn.addEventListener("click", () => {
  msg.textContent = messages[count % messages.length];
  count++;
  console.log("Button clicked! Count:", count);
});

console.log("🟢 Script loaded successfully.");
console.warn("This is a sample warning.");
`;
