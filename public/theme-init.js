try {
  const stored = localStorage.getItem("pastesafe.theme");
  const dark =
    stored === "dark" ||
    (stored !== "light" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#111110" : "#f6f6f3");
} catch {
  /* theme boot is best-effort */
}
