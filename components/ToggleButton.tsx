
"use client";

import { useTheme } from "@/context/ThemeContext";
import { MoonIcon, SunIcon } from "./icons";

export default function ToggleTheme() {
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      data-cursor={isDark ? "toggle light mode" : "toggle dark mode"}
      onClick={toggleTheme}
      aria-label={`Toggle ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="relative flex h-7 w-10 shrink-0 items-center justify-center transition-transform duration-300 ease-in-out hover:scale-110 hover:rotate-20 cursor-pointer"
    >
      <SunIcon
        className={`absolute h-5 w-5 text-[#2D1810] transition-all duration-500 ${
          isDark
            ? "rotate-0 opacity-100"
            : "rotate-180 opacity-0"
        }`}
      />

      <MoonIcon
        className={`absolute h-4 w-4 text-[#2D1810] transition-all duration-500 ${
          isDark
            ? "rotate-180 opacity-0"
            : "rotate-0 opacity-100"
        }`}
      />
    </button>
  );
}
