import { useState, useEffect } from 'react';

/** Prefix for every key this app writes to localStorage. */
export const STORAGE_PREFIX = 'task-dashboard:';

/**
 * Read a JSON value from localStorage.
 * Returns undefined when storage is unavailable, the key is missing,
 * or the stored value can't be parsed.
 * @param {string} key - Storage key (without prefix)
 * @returns {*} The parsed value, or undefined
 */
export const readStoredValue = (key) => {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/**
 * Like useState, but the value is saved to localStorage and restored
 * on the next page load. If nothing valid is stored (or the stored value
 * fails `validate`), the state starts from `initialValue`.
 *
 * @param {string} key - Storage key (without prefix)
 * @param {*|Function} initialValue - Fallback value, or a function returning it
 * @param {Function} [validate] - Returns true if a stored value is usable
 * @returns {[*, Function]} The state value and its setter
 */
export function usePersistentState(key, initialValue, validate = () => true) {
  const [value, setValue] = useState(() => {
    const stored = readStoredValue(key);
    if (stored !== undefined && validate(stored)) {
      return stored;
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage may be full or unavailable (e.g. private mode); keep working in memory.
    }
  }, [key, value]);

  return [value, setValue];
}
