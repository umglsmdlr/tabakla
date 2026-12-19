// Tarif detay sayfası: adres çubuğundaki ?id= değerine göre tarifi gösterir.
(function setupRecipePage(app) {
  const statusElement = document.getElementById("tarif-durum");
  const article = document.getElementById("tarif");
  const favoriteButton = document.getElementById("favori-btn");
  const addToPlanButton = document.getElementById("plana-ekle");

  function setFavoriteButton(active) {
    favoriteButton.setAttribute("aria-pressed", String(active));
    favoriteButton.textContent = active ? "♥ Favorilerde" : "♡ Favorilere ekle";
  }

  function createMacro(label, value) {
    const wrapper = document.createElement("div");
    wrapper.className = "macro";
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    wrapper.append(term, detail);
    return wrapper;
  }

  function createIngredient(text, index) {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `malzeme-${index}`;
    const span = document.createElement("span");
    span.textContent = text;
    label.append(checkbox, span);
    item.append(label);
    return item;
  }

  function renderRecipe(recipe) {
    document.title = `${recipe.ad} — Tabakla`;

    document.getElementById("tarif-ogun").textContent = app.MEAL_NAMES[recipe.ogun] || recipe.ogun;
    document.getElementById("tarif-baslik").textContent = recipe.ad;
    document.getElementById("tarif-ozet").textContent = recipe.ozet;
    document.getElementById("tarif-porsiyon").textContent =
      `${recipe.porsiyon} porsiyon · ${recipe.sure} dakika · besin değerleri 1 porsiyon içindir`;

    const tagList = document.getElementById("tarif-etiketler");
    tagList.replaceChildren(...recipe.etiketler.map((tagId) => app.createTag(app.TAG_NAMES[tagId] || tagId)));

    const plate = app.createPlate(recipe.tabak, "plate--large");
    plate.id = "tarif-tabak";
    document.getElementById("tarif-tabak").replaceWith(plate);
    document.getElementById("tarif-lejant").replaceChildren(...app.createLegendItems(recipe.tabak));

    document.getElementById("tarif-besin").replaceChildren(
      createMacro("Kalori", `${recipe.kalori} kcal`),
      createMacro("Protein", `${recipe.protein} g`),
      createMacro("Karbonhidrat", `${recipe.karbonhidrat} g`),
      createMacro("Yağ", `${recipe.yag} g`)
    );

    document.getElementById("tarif-malzemeler").replaceChildren(...recipe.malzemeler.map(createIngredient));

    document.getElementById("tarif-adimlar").replaceChildren(
      ...recipe.adimlar.map((stepText) => {
        const step = document.createElement("li");
        step.textContent = stepText;
        return step;
      })
    );

    setFavoriteButton(app.isFavorite(recipe.id));

    favoriteButton.addEventListener("click", () => {
      const added = app.toggleFavorite(recipe.id);
      setFavoriteButton(added);
      app.showToast(added ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
    });

    addToPlanButton.addEventListener("click", () => {
      const slot = app.planSlotForMeal(recipe.ogun);
      const plan = app.getPlan();
      plan[slot] = recipe.id;
      app.savePlan(plan);
      app.showToast(`Planına eklendi: ${app.MEAL_NAMES[slot]}`);
    });

    app.hideStatus(statusElement);
    article.hidden = false;
  }

  async function init() {
    const recipeId = new URLSearchParams(window.location.search).get("id");
    if (!recipeId) {
      app.showStatus(statusElement, "error", "Hangi tarifin açılacağı belirtilmemiş. Tarifler sayfasından bir tarif seç.", { retry: false });
      return;
    }

    try {
      const data = await app.loadRecipeData();
      const recipe = data.tarifler.find((item) => item.id === recipeId);
      if (!recipe) {
        app.showStatus(statusElement, "error", "Bu tarif bulunamadı. Bağlantı eski ya da hatalı olabilir.", { retry: false });
        return;
      }
      renderRecipe(recipe);
    } catch (error) {
      app.showStatus(statusElement, "error", `Tarif yüklenemedi. ${error.message}`);
    }
  }

  init();
})(window.Tabakla);
