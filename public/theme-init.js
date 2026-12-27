try {
  const stored = localStorage.getItem("pastesafe.theme");
  const dark =
    stored === "dark" ||
    (stored !== "light" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0e100f" : "#f5f5f1");
} catch {
  /* theme boot is best-effort */
}
