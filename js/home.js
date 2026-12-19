// Ana sayfa: öğün sekmeleri ve seçilen öğünün tabak kartları.
(function setupHomePage(app) {
  const CARDS_PER_MEAL = 3;

  const tabList = document.querySelector(".meal-tabs");
  const tabs = Array.from(document.querySelectorAll(".meal-tab"));
  const tabLight = document.querySelector(".tab-light");
  const panel = document.getElementById("ogun-paneli");
  const statusElement = document.getElementById("ogun-durum");
  const cardGrid = document.getElementById("ogun-kartlari");

  let recipes = [];

  // Aktif sekmenin altındaki ışığı o sekmenin konumuna kaydırır
  function moveTabLight(activeTab) {
    tabLight.style.width = `${activeTab.offsetWidth}px`;
    tabLight.style.transform = `translateX(${activeTab.offsetLeft}px)`;
  }

  function renderMeal(mealId) {
    const mealRecipes = recipes.filter((recipe) => recipe.ogun === mealId).slice(0, CARDS_PER_MEAL);
    const cards = mealRecipes.map((recipe, index) => app.createRecipeCard(recipe, { index }));
    cardGrid.replaceChildren(...cards);

    if (cards.length === 0) {
      app.showStatus(statusElement, "empty", "Bu öğün için henüz tabak yok.");
    } else {
      app.hideStatus(statusElement);
    }
  }

  function selectTab(tab, moveFocus) {
    tabs.forEach((item) => {
      const isActive = item === tab;
      item.setAttribute("aria-selected", String(isActive));
      item.tabIndex = isActive ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tab.id);
    moveTabLight(tab);
    if (moveFocus) tab.focus();
    if (recipes.length) renderMeal(tab.dataset.ogun);
  }

  function activeTab() {
    return tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
  }

  tabList.addEventListener("click", (event) => {
    const tab = event.target.closest(".meal-tab");
    if (tab) selectTab(tab, false);
  });

  // Sol / sağ ok tuşlarıyla sekmeler arasında gezinme
  tabList.addEventListener("keydown", (event) => {
    const currentIndex = tabs.indexOf(activeTab());
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      selectTab(tabs[nextIndex], true);
    }
  });

  window.addEventListener("resize", () => moveTabLight(activeTab()));

  // Profil kaydedilince kartlardaki değerler kişiye göre yenilenir
  document.addEventListener("tabakla:profil", () => {
    if (recipes.length) renderMeal(activeTab().dataset.ogun);
  });

  // Kart üzerindeki kalp düğmesi
  cardGrid.addEventListener("click", (event) => {
    const favButton = event.target.closest("[data-favorite]");
    if (!favButton) return;
    const added = app.toggleFavorite(favButton.dataset.favorite);
    app.updateFavoriteButton(favButton, added);
    app.showToast(added ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
  });

  function updateStats(data) {
    const total = data.tarifler.length;
    const average = Math.round(data.tarifler.reduce((sum, recipe) => sum + recipe.kalori, 0) / total);
    document.querySelector('[data-stat="tarif"]').textContent = String(total);
    document.querySelector('[data-stat="ogun"]').textContent = String(data.ogunler.length);
    document.querySelector('[data-stat="ortalama"]').textContent = String(average);
  }

  async function init() {
    moveTabLight(activeTab());
    app.showStatus(statusElement, "loading", "Tabaklar hazırlanıyor…");
    try {
      const data = await app.loadRecipeData();
      recipes = data.tarifler;
      updateStats(data);
      renderMeal(activeTab().dataset.ogun);
    } catch (error) {
      app.showStatus(statusElement, "error", `Tabaklar yüklenemedi. ${error.message}`);
    }
  }

  // Yazı tipleri yüklenince sekme genişlikleri değişebilir
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveTabLight(activeTab()));
  }

  init();
})(window.Tabakla);
