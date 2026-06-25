// ============================================================================
// Persistence layer.
// Every read/write goes through here. Today it uses localStorage; to move to a
// real backend later, replace the body of `load`/`save` with API calls and the
// rest of the app does not change. This is also the data layer a future
// React Native (Android/iOS) app would call.
// ============================================================================

import { useState, useEffect, useRef, useCallback } from "react";

const PREFIX = "special1:v1:";

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key) {
  try { localStorage.removeItem(PREFIX + key); } catch {}
}

// Wipe everything (used by a "reset demo data" affordance).
export function clearAll() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {}
}

// useState that hydrates from storage once and persists on every change.
// `seedFactory` is only called when there's nothing stored yet.
export function usePersistentState(key, seedFactory) {
  const [state, setState] = useState(() => {
    const existing = load(key, undefined);
    if (existing !== undefined) return existing;
    return typeof seedFactory === "function" ? seedFactory() : seedFactory;
  });
  // debounce writes a touch so rapid updates don't thrash storage
  const timer = useRef(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => save(key, state), 120);
    return () => timer.current && clearTimeout(timer.current);
  }, [key, state]);
  return [state, setState];
}

// A monotonic counter persisted in storage — used for receipt numbers etc.
export function nextSequence(key, start = 1) {
  const cur = load("seq:" + key, start - 1) + 1;
  save("seq:" + key, cur);
  return cur;
}
