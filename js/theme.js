// Sayfa çizilmeden önce kayıtlı temayı uygular; böylece açılışta beyaz bir parlama olmaz.
(function applySavedTheme() {
  // JavaScript çalışıyor: kaydırınca beliren bölümler başta gizlenebilir
  document.documentElement.classList.add("js");

  const THEME_KEY = "tabakla-tema";
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (error) {
    savedTheme = null;
  }

  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme === "dark" || (savedTheme === null && prefersDark)) {
    document.documentElement.classList.add("theme-dark");
  }
})();
