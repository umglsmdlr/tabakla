// Ortak veri ve yardımcı fonksiyonlar: tarif verisini çekme, favoriler,
// plan kaydı ve tarif kartı / tabak görseli oluşturma.
window.Tabakla = window.Tabakla || {};

(function setupData(app) {
  const DATA_URL = "data.json";
  const FAVORITES_KEY = "tabakla-favoriler";
  const PLAN_KEY = "tabakla-plan";

  const MEAL_NAMES = {
    kahvalti: "Kahvaltı",
    ogle: "Öğle",
    aksam: "Akşam",
    ara: "Ara öğün",
    tatli: "Tatlı"
  };

  const TAG_NAMES = {
    vejetaryen: "Vejetaryen",
    vegan: "Vegan",
    glutensiz: "Glutensiz",
    "yuksek-protein": "Yüksek protein"
  };

  const FOOD_TYPE_NAMES = {
    sebze: "Sebze",
    protein: "Protein",
    karb: "Tahıl / karbonhidrat",
    meyve: "Meyve",
    yag: "Sağlıklı yağ",
    sut: "Süt ürünü"
  };

  let dataPromise = null;

  // data.json dosyasını bir kez çeker, sonraki çağrılarda aynı sonucu kullanır.
  async function loadRecipeData() {
    if (!dataPromise) {
      dataPromise = (async () => {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
          throw new Error(`Veri alınamadı (HTTP ${response.status})`);
        }
        const data = await response.json();
        if (!data || !Array.isArray(data.tarifler)) {
          throw new Error("Veri dosyasının biçimi hatalı");
        }
        return data;
      })();

      // Hata olursa bir sonraki denemede yeniden çekilebilsin
      dataPromise.catch(() => {
        dataPromise = null;
      });
    }
    return dataPromise;
  }

  // localStorage erişimini tek yerden ve hataya dayanıklı yapar
  function readStorage(key, fallbackValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallbackValue : JSON.parse(raw);
    } catch (error) {
      return fallbackValue;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Gizli sekme gibi durumlarda kayıt yapılamayabilir; site yine çalışır.
    }
  }

  function getFavorites() {
    const favorites = readStorage(FAVORITES_KEY, []);
    return Array.isArray(favorites) ? favorites : [];
  }

  function isFavorite(recipeId) {
    return getFavorites().includes(recipeId);
  }

  // Favoriye ekler ya da çıkarır; yeni durumu döndürür
  function toggleFavorite(recipeId) {
    const favorites = getFavorites();
    const index = favorites.indexOf(recipeId);
    if (index === -1) {
      favorites.push(recipeId);
    } else {
      favorites.splice(index, 1);
    }
    writeStorage(FAVORITES_KEY, favorites);
    return index === -1;
  }

  function getPlan() {
    const plan = readStorage(PLAN_KEY, {});
    return plan && typeof plan === "object" ? plan : {};
  }

  function savePlan(plan) {
    writeStorage(PLAN_KEY, plan);
  }

  // Tatlılar ve ara öğünler plandaki aynı bölmeye gider
  function planSlotForMeal(mealId) {
    return mealId === "tatli" ? "ara" : mealId;
  }

  // Tabak bölümlerinden conic-gradient değeri üretir
  function buildPlateGradient(plateParts) {
    let start = 0;
    const stops = plateParts.map((part) => {
      const end = start + part.oran;
      const stop = `var(--food-${part.tur}) ${start}% ${end}%`;
      start = end;
      return stop;
    });
    return `conic-gradient(from -90deg, ${stops.join(", ")})`;
  }

  function describePlate(plateParts) {
    return plateParts.map((part) => `${part.ad} %${part.oran}`).join(", ");
  }

  // Tabak görselini (div.plate) oluşturur
  function createPlate(plateParts, extraClass) {
    const plate = document.createElement("div");
    plate.className = extraClass ? `plate ${extraClass}` : "plate";
    plate.setAttribute("role", "img");
    plate.setAttribute("aria-label", `Tabak düzeni: ${describePlate(plateParts)}`);
    plate.style.setProperty("--plate-fill", buildPlateGradient(plateParts));
    return plate;
  }

  // Tabağın renk açıklamasını (lejant) liste öğeleri olarak üretir
  function createLegendItems(plateParts) {
    return plateParts.map((part) => {
      const item = document.createElement("li");

      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.backgroundColor = `var(--food-${part.tur})`;

      const label = document.createElement("span");
      label.textContent = part.ad;
      label.title = FOOD_TYPE_NAMES[part.tur] || "";

      const percent = document.createElement("span");
      percent.className = "pct";
      percent.textContent = `%${part.oran}`;

      item.append(swatch, label, percent);
      return item;
    });
  }

  function createTag(text) {
    const tag = document.createElement("li");
    tag.className = "tag";
    tag.textContent = text;
    return tag;
  }

  function updateFavoriteButton(button, active) {
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "♥" : "♡";
  }

  // Tek bir tarif kartı (article) oluşturur
  function createRecipeCard(recipe, options = {}) {
    const card = document.createElement("article");
    card.className = "recipe-card";
    if (typeof options.index === "number") {
      card.style.animationDelay = `${Math.min(options.index, 8) * 60}ms`;
    }

    const top = document.createElement("div");
    top.className = "card-top";

    const mealTag = document.createElement("span");
    mealTag.className = "tag";
    mealTag.textContent = MEAL_NAMES[recipe.ogun] || recipe.ogun;

    const favButton = document.createElement("button");
    favButton.type = "button";
    favButton.className = "icon-btn fav-btn";
    favButton.dataset.favorite = recipe.id;
    favButton.setAttribute("aria-label", `${recipe.ad} tarifini favorilere ekle`);
    updateFavoriteButton(favButton, isFavorite(recipe.id));

    top.append(mealTag, favButton);

    const visual = document.createElement("div");
    visual.className = "card-visual";
    visual.append(createPlate(recipe.tabak));

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    const link = document.createElement("a");
    link.href = `tarif.html?id=${encodeURIComponent(recipe.id)}`;
    link.textContent = recipe.ad;
    title.append(link);

    const meta = document.createElement("p");
    meta.className = "card-meta";
    const calories = document.createElement("span");
    const caloriesValue = document.createElement("strong");
    caloriesValue.textContent = recipe.kalori;
    calories.append(caloriesValue, " kcal");
    const protein = document.createElement("span");
    protein.textContent = `${recipe.protein} g protein`;
    const time = document.createElement("span");
    time.textContent = `${recipe.sure} dk`;
    meta.append(calories, protein, time);

    const tags = document.createElement("ul");
    tags.className = "tag-list";
    tags.setAttribute("aria-label", "Etiketler");
    recipe.etiketler.forEach((tagId) => tags.append(createTag(TAG_NAMES[tagId] || tagId)));

    body.append(title, meta, tags);
    card.append(top, visual, body);
    return card;
  }

  // Yükleniyor / hata / boş mesajını gösterir.
  // Veri çekme hatalarında "Tekrar dene" düğmesi de eklenir.
  function showStatus(statusElement, type, message, options = {}) {
    const showRetry = options.retry !== undefined ? options.retry : type === "error";
    statusElement.hidden = false;
    statusElement.classList.toggle("status--error", type === "error");
    statusElement.replaceChildren();

    if (type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      statusElement.append(spinner);
    }

    const text = document.createElement("p");
    text.textContent = message;
    statusElement.append(text);

    if (showRetry) {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "btn btn--ghost btn--small";
      retry.textContent = "Tekrar dene";
      retry.addEventListener("click", () => window.location.reload());
      statusElement.append(retry);
    }
  }

  function hideStatus(statusElement) {
    statusElement.hidden = true;
  }

  Object.assign(app, {
    MEAL_NAMES,
    TAG_NAMES,
    FOOD_TYPE_NAMES,
    loadRecipeData,
    getFavorites,
    isFavorite,
    toggleFavorite,
    getPlan,
    savePlan,
    planSlotForMeal,
    readStorage,
    writeStorage,
    createPlate,
    createLegendItems,
    createTag,
    createRecipeCard,
    updateFavoriteButton,
    showStatus,
    hideStatus
  });
})(window.Tabakla);
