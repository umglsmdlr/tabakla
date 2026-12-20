// Tüm sayfalarda çalışan ortak davranışlar: mobil menü, karanlık mod,
// bildirim (toast) ve yıl bilgisi.
window.Tabakla = window.Tabakla || {};

(function setupLayout(app) {
  const THEME_KEY = "tabakla-tema";
  const DESKTOP_WIDTH = 960;

  const root = document.documentElement;
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const themeToggle = document.querySelector(".theme-toggle");

  // ---------- Mobil menü ----------
  function setMenuOpen(isOpen) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      setMenuOpen(!siteNav.classList.contains("is-open"));
    });

    // Bir bağlantıya tıklanınca menü kapanır
    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenuOpen(false);
    });

    // Esc tuşu menüyü kapatır ve odağı düğmeye geri verir
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    // Masaüstü genişliğine geçilince açık kalan menüyü sıfırla
    window.addEventListener("resize", () => {
      if (window.innerWidth >= DESKTOP_WIDTH) setMenuOpen(false);
    });
  }

  // ---------- Karanlık mod ----------
  function syncThemeButton() {
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-pressed", String(root.classList.contains("theme-dark")));
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener("click", () => {
      const isDark = root.classList.toggle("theme-dark");
      try {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      } catch (error) {
        // Kayıt yapılamazsa tema yalnızca bu sayfa için değişir
      }
      syncThemeButton();
    });
  }

  // ---------- Bildirim (toast) ----------
  let toastElement = null;
  let toastTimer = null;

  function showToast(message) {
    if (!toastElement) {
      toastElement = document.createElement("div");
      toastElement.className = "toast";
      toastElement.setAttribute("role", "status");
      toastElement.setAttribute("aria-live", "polite");
      document.body.append(toastElement);
    }
    toastElement.textContent = message;
    // Tarayıcının yeni öğeyi çizmesine fırsat verip animasyonu başlat
    requestAnimationFrame(() => toastElement.classList.add("is-visible"));

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastElement.classList.remove("is-visible"), 2600);
  }

  // ---------- Kaydırınca beliren bölümler ----------
  // .reveal sınıflı öğeler ekrana girdiğinde yumuşakça belirir (bir kez).
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
      revealItems.forEach((item) => observer.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }
  }

  // ---------- Yıl ----------
  document.querySelectorAll(".js-year").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  app.showToast = showToast;
})(window.Tabakla);
