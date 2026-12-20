// Tabaklar sayfası: arama, filtreleme, sıralama ve favoriler.
(function setupRecipesPage(app) {
  const filterForm = document.getElementById("filtre-formu");
  const searchInput = document.getElementById("arama");
  const tagSelect = document.getElementById("etiket");
  const calorieRange = document.getElementById("max-kalori");
  const calorieOutput = document.getElementById("max-kalori-deger");
  const sortSelect = document.getElementById("siralama");
  const mealChips = document.getElementById("ogun-cipleri");
  const favoritesOnly = document.getElementById("sadece-favori");
  const resetButton = document.getElementById("filtre-sifirla");
  const resultCount = document.getElementById("sonuc-sayisi");
  const statusElement = document.getElementById("liste-durum");
  const recipeGrid = document.getElementById("tarif-listesi");

  let recipes = [];

  const filters = {
    query: "",
    meal: "",
    tag: "",
    maxCalories: Number(calorieRange.value),
    sort: "onerilen",
    favoritesOnly: false
  };

  // Türkçe karakterleri doğru küçültüp aksanları sadeleştirir (ör. "Çılbır" → "cilbir")
  // Kartta görünen değerler: profil varsa kişiye göre porsiyon, yoksa standart
  function shownValues(recipe) {
    return app.personalize(recipe, app.currentTargets()).totals;
  }

  function normalizeText(text) {
    return text
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
  }

  function matchesQuery(recipe, query) {
    if (!query) return true;
    const haystack = normalizeText([recipe.ad, recipe.ozet, ...recipe.icerik].join(" "));
    return query.split(/\s+/).every((word) => haystack.includes(word));
  }

  function sortRecipes(list) {
    const sorted = [...list];
    if (filters.sort === "kalori-artan") sorted.sort((a, b) => shownValues(a).kalori - shownValues(b).kalori);
    if (filters.sort === "kalori-azalan") sorted.sort((a, b) => shownValues(b).kalori - shownValues(a).kalori);
    if (filters.sort === "protein") sorted.sort((a, b) => shownValues(b).protein - shownValues(a).protein);
    if (filters.sort === "sure") sorted.sort((a, b) => a.sure - b.sure);
    return sorted;
  }

  function getFilteredRecipes() {
    const query = normalizeText(filters.query.trim());
    const favorites = app.getFavorites();

    const filtered = recipes.filter((recipe) => {
      if (filters.meal && recipe.ogun !== filters.meal) return false;
      if (filters.tag && !recipe.etiketler.includes(filters.tag)) return false;
      if (shownValues(recipe).kalori > filters.maxCalories) return false;
      if (filters.favoritesOnly && !favorites.includes(recipe.id)) return false;
      return matchesQuery(recipe, query);
    });

    return sortRecipes(filtered);
  }

  function render() {
    const list = getFilteredRecipes();
    const cards = list.map((recipe, index) => app.createRecipeCard(recipe, { index }));
    recipeGrid.replaceChildren(...cards);

    resultCount.textContent = `${list.length} / ${recipes.length} tabak gösteriliyor`;

    if (list.length === 0) {
      const message = filters.favoritesOnly && app.getFavorites().length === 0
        ? "Henüz favori tabağın yok. Kartlardaki kalbe dokunarak ekleyebilirsin."
        : "Bu filtrelere uyan tabak bulunamadı. Filtreleri gevşetmeyi dene.";
      app.showStatus(statusElement, "empty", message);
    } else {
      app.hideStatus(statusElement);
    }
  }

  function setActiveMealChip(mealId) {
    mealChips.querySelectorAll(".chip").forEach((chip) => {
      const isActive = chip.dataset.ogun === mealId;
      chip.classList.toggle("is-active", isActive);
      chip.setAttribute("aria-pressed", String(isActive));
    });
  }

  function createMealChips(meals) {
    meals.forEach((meal) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.dataset.ogun = meal.id;
      chip.setAttribute("aria-pressed", "false");
      chip.textContent = meal.ad;
      mealChips.append(chip);
    });
    app.decorateMealButtons(mealChips);
  }

  // ---------- Olaylar ----------
  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
  });

  searchInput.addEventListener("input", () => {
    filters.query = searchInput.value;
    render();
  });

  tagSelect.addEventListener("change", () => {
    filters.tag = tagSelect.value;
    render();
  });

  calorieRange.addEventListener("input", () => {
    filters.maxCalories = Number(calorieRange.value);
    calorieOutput.textContent = calorieRange.value;
    render();
  });

  sortSelect.addEventListener("change", () => {
    filters.sort = sortSelect.value;
    render();
  });

  mealChips.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    filters.meal = chip.dataset.ogun;
    setActiveMealChip(filters.meal);
    render();
  });

  favoritesOnly.addEventListener("change", () => {
    filters.favoritesOnly = favoritesOnly.checked;
    render();
  });

  resetButton.addEventListener("click", () => {
    filterForm.reset();
    Object.assign(filters, {
      query: "",
      meal: "",
      tag: "",
      maxCalories: Number(calorieRange.max),
      sort: "onerilen",
      favoritesOnly: false
    });
    calorieRange.value = calorieRange.max;
    calorieOutput.textContent = calorieRange.max;
    setActiveMealChip("");
    render();
    searchInput.focus();
  });

  recipeGrid.addEventListener("click", (event) => {
    const favButton = event.target.closest("[data-favorite]");
    if (!favButton) return;
    const added = app.toggleFavorite(favButton.dataset.favorite);
    app.updateFavoriteButton(favButton, added);
    app.showToast(added ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
    if (filters.favoritesOnly && !added) render();
  });

  // ---------- Başlangıç ----------
  async function init() {
    app.showStatus(statusElement, "loading", "Tabaklar yükleniyor…");
    try {
      const data = await app.loadRecipeData();
      recipes = data.tarifler;
      createMealChips(data.ogunler);

      // Ana sayfadan ?ogun=kahvalti gibi bir bağlantıyla gelindiyse o öğünü seç
      const mealFromUrl = new URLSearchParams(window.location.search).get("ogun");
      if (mealFromUrl && data.ogunler.some((meal) => meal.id === mealFromUrl)) {
        filters.meal = mealFromUrl;
        setActiveMealChip(mealFromUrl);
      }

      render();
    } catch (error) {
      resultCount.textContent = "Tabaklar yüklenemedi";
      app.showStatus(statusElement, "error", `Tabaklar yüklenemedi. ${error.message}`);
    }
  }

  init();
})(window.Tabakla);
