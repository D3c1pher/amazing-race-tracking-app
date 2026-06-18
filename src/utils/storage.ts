export function loadStoredState<T>(storageKey: string): T | null {
  try {
    const storedValue = window.localStorage.getItem(storageKey);
    return storedValue ? JSON.parse(storedValue) as T : null;
  } catch {
    return null;
  }
}

export function saveStoredState<T>(storageKey: string, state: T): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Timer operation remains available if storage is unavailable or full.
  }
}

export function removeStoredState(storageKey: string): void {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Nothing else is required when storage is unavailable.
  }
}
