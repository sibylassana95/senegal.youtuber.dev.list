const THEME_KEY = "theme-preference";

// The initial theme is applied by an inline script in <head> (no flash).
// Dark is the default; only an explicit "light" choice is persisted as such.
export function setupTheme() {
  const toggle = document.getElementById("themeToggle");
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');

  const sync = () => {
    const isDark = root.classList.contains("dark");
    toggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    meta?.setAttribute("content", isDark ? "#0c0d0b" : "#f4f1ea");
  };

  toggle.addEventListener("click", () => {
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch (_) {
      /* storage unavailable: theme just won't persist */
    }
    sync();
  });

  sync();
}
