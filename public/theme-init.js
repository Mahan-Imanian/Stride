var strideTheme = "light";
try {
  var t = JSON.parse(localStorage.getItem("algoscope.settings.v1") || "{}").theme || "system";
  if (t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches))
    strideTheme = "dark";
} catch {
  strideTheme = "light";
}
document.documentElement.dataset.theme = strideTheme;
// Keeps the prerendered home page from flashing when a link opens the lab or the saved list.
if (/^#\/(lab|saved)/.test(location.hash)) document.documentElement.dataset.booting = "";
