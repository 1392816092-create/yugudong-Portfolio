try {
  const theme = localStorage.getItem("prompt-atlas.theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
} catch {
  // Keep the light default when storage is unavailable.
}
