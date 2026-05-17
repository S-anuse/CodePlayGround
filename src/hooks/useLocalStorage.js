// src/hooks/useLocalStorage.js
// ─────────────────────────────────────────────────────────────────────────────
// Custom hook: useLocalStorage
//
// Wraps React's useState with localStorage persistence.
// On first render the stored value is read from localStorage.
// Whenever the state changes, the new value is written back automatically.
//
// Usage:
//   const [value, setValue] = useLocalStorage("my-key", "default");
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";

/**
 * @template T
 * @param {string} key - The localStorage key to read/write.
 * @param {T} initialValue - Value used when nothing is stored yet.
 * @returns {[T, React.Dispatch<React.SetStateAction<T>>]}
 */
function useLocalStorage(key, initialValue) {
  // ── Lazy initialiser ────────────────────────────────────────────────────
  // useState accepts a function; it is called only on the first render.
  // This avoids reading localStorage on every re-render.
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      // If a value exists, parse it back from JSON; otherwise use the default.
      return item !== null ? JSON.parse(item) : initialValue;
    } catch (err) {
      // If JSON.parse fails (e.g. corrupted data) fall back to the default.
      console.warn(`useLocalStorage: could not read key "${key}"`, err);
      return initialValue;
    }
  });

  // ── Sync to localStorage whenever the value changes ──────────────────────
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (err) {
      console.warn(`useLocalStorage: could not write key "${key}"`, err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;
