// The inline script in Layout.astro reads the "theme" and "sidebar" keys directly.
const PREFIX = 'modern-python:v1:';

/** Returns the fallback when nothing is saved, or when storage is not available. */
export function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(PREFIX + key);
    return saved === null ? fallback : (JSON.parse(saved) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Private browsing or full storage. The page still works without saving.
  }
}

/** Calls back when another tab changes the value. */
export function watch(key: string, onChange: () => void): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (event) => {
    // The key is null when all storage is cleared.
    if (event.key === null || event.key === PREFIX + key) onChange();
  });
}
