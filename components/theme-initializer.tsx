"use client";

import { useEffect } from "react";

export function ThemeInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize theme on mount
    const stored = localStorage.getItem("theme") as "light" | "dark" | null;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = stored || (systemDark ? "dark" : "light");

    // Set the data-theme attribute on html element
    document.documentElement.setAttribute("data-theme", initialTheme);
    document.documentElement.style.colorScheme = initialTheme;
  }, []);

  return <>{children}</>;
}
