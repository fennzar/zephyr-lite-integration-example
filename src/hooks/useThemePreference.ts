import { useCallback, useEffect, useRef, useState } from "react";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "zec-theme";

function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = mode;
  if (document.body) {
    document.body.dataset.theme = mode;
  }
}

export function useThemePreference(initial: ThemeMode = "light") {
  const [theme, setTheme] = useState<ThemeMode>(initial);
  const [ready, setReady] = useState(false);
  const userOverride = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let resolved: ThemeMode = initial;
    try {
      const stored = window.localStorage?.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        resolved = stored;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        resolved = "dark";
      }
    } catch (err) {
      console.warn("theme preference read failed", err);
    }
    applyTheme(resolved);
    setTheme(resolved);
    setReady(true);
  }, [initial]);

  useEffect(() => {
    if (!ready) return;
    applyTheme(theme);
    if (typeof window !== "undefined") {
      try {
        window.localStorage?.setItem(STORAGE_KEY, theme);
      } catch (err) {
        console.warn("theme preference persist failed", err);
      }
    }
  }, [theme, ready]);

  const updateTheme = useCallback((next: ThemeMode) => {
    userOverride.current = true;
    if (!ready) setReady(true);
    setTheme(next);
  }, [ready]);

  return { theme, setTheme: updateTheme, ready, userInitiated: userOverride.current } as const;
}
