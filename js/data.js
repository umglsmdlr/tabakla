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

  const BACKUP_URL = "js/data-yedek.js";

  let dataPromise = null;

  // Sayfa dosyadan (file://) açıldığında tarayıcı fetch'e izin vermez.
  // Bu durumda verinin kopyası script etiketiyle yüklenir.
  function loadBackupData() {
    if (app.yedekVeri) return Promise.resolve(app.yedekVeri);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = BACKUP_URL;
      script.addEventListener("load", () => {
        if (app.yedekVeri) resolve(app.yedekVeri);
        else reject(new Error("Yedek veri okunamadı"));
      });
      script.addEventListener("error", () => reject(new Error("Yedek veri dosyası bulunamadı")));
      document.head.append(script);
    });
  }

  async function fetchData() {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Veri alınamadı (HTTP ${response.status})`);
    }
    return response.json();
  }

  // data.json dosyasını bir kez çeker, sonraki çağrılarda aynı sonucu kullanır.
  async function loadRecipeData() {
    if (!dataPromise) {
      dataPromise = (async () => {
        const fromFile = location.protocol === "file:";
        // Yedek nesnenin kendisi değişmesin diye kopyası kullanılır
        const data = fromFile ? structuredClone(await loadBackupData()) : await fetchData();
        if (!data || !Array.isArray(data.tarifler)) {
          throw new Error("Veri dosyasının biçimi hatalı");
        }
        // Yalnızca fotoğrafı hazır olan tabaklar listelenir
        data.tarifler = data.tarifler.filter((plate) => plate.foto);
        // Tabakların kalori ve makrolarını besin tablosundan hesapla
        return app.enrichPlates ? app.enrichPlates(data) : data;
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

  // Etiket; simgesi varsa (vegan, glutensiz...) başına eklenir ve kendi rengini alır
  function createTag(text, tagId) {
    const tag = document.createElement("li");
    tag.className = tagId ? `tag tag--${tagId}` : "tag";
    tag.textContent = text;
    const svg = tagId && app.icon ? app.icon(tagId) : null;
    if (svg) tag.prepend(svg);
    return tag;
  }

  // Simge + metin içeren küçük bilgi parçası (kalori, protein, süre)
  function createMetaItem(iconName, ...content) {
    const item = document.createElement("span");
    item.className = "meta-item";
    const svg = app.icon ? app.icon(iconName) : null;
    if (svg) item.append(svg);
    item.append(...content);
    return item;
  }

  function updateFavoriteButton(button, active) {
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "♥" : "♡";
  }

  // Tek bir tabak kartı (article) oluşturur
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
    const mealIcon = app.icon ? app.icon(recipe.ogun) : null;
    if (mealIcon) mealTag.prepend(mealIcon);

    const favButton = document.createElement("button");
    favButton.type = "button";
    favButton.className = "icon-btn fav-btn";
    favButton.dataset.favorite = recipe.id;
    favButton.setAttribute("aria-label", `${recipe.ad} tabağını favorilere ekle`);
    updateFavoriteButton(favButton, isFavorite(recipe.id));

    top.append(mealTag, favButton);

    const visual = document.createElement("div");
    visual.className = "card-visual";
    // Profil girildiyse değerler ve tabaktaki gramajlar kişinin öğün hedefine göre ölçeklenmiş porsiyonu gösterir
    const targets = app.currentTargets ? app.currentTargets() : null;
    const portion = app.personalize(recipe, targets);
    const values = portion.totals;
    visual.append(app.createPlatePhoto(portion.components, { label: recipe.ad, photo: recipe.foto }));

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    const link = document.createElement("a");
    link.href = `tarif.html?id=${encodeURIComponent(recipe.id)}`;
    link.textContent = recipe.ad;
    title.append(link);

    const meta = document.createElement("p");
    meta.className = "card-meta";
    const caloriesValue = document.createElement("strong");
    caloriesValue.textContent = values.kalori;
    const calories = createMetaItem("kalori", caloriesValue, " kcal");
    const protein = createMetaItem("protein", `${values.protein} g protein`);
    const time = createMetaItem("sure", `${recipe.sure} dk`);
    meta.append(calories, protein, time);
    if (targets) {
      const personal = document.createElement("span");
      personal.className = "card-fit";
      personal.textContent = "sana göre";
      meta.append(personal);
    }

    const tags = document.createElement("ul");
    tags.className = "tag-list";
    tags.setAttribute("aria-label", "Etiketler");
    recipe.etiketler.forEach((tagId) => tags.append(createTag(TAG_NAMES[tagId] || tagId, tagId)));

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
    createTag,
    createRecipeCard,
    updateFavoriteButton,
    showStatus,
    hideStatus
  });
})(window.Tabakla);
