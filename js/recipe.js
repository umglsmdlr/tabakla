// Tabak detay sayfası: adres çubuğundaki ?id= değerine göre tabağı gösterir.
(function setupRecipePage(app) {
  const statusElement = document.getElementById("tarif-durum");
  const article = document.getElementById("tarif");
  const favoriteButton = document.getElementById("favori-btn");
  const addToPlanButton = document.getElementById("plana-ekle");

  function setFavoriteButton(active) {
    favoriteButton.setAttribute("aria-pressed", String(active));
    favoriteButton.textContent = active ? "♥ Favorilerde" : "♡ Favorilere ekle";
  }

  function createMacro(label, value, note) {
    const wrapper = document.createElement("div");
    wrapper.className = "macro";
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    wrapper.append(term, detail);
    if (note) {
      const small = document.createElement("small");
      small.textContent = note;
      wrapper.append(small);
    }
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

  function formatGram(value) {
    return `${(Math.round(value * 10) / 10).toLocaleString("tr-TR")} g`;
  }

  // Yüzdelere göre yığılmış çubuk ve açıklaması
  function renderStackBar(bar, legend, segments) {
    const visible = segments.filter((segment) => segment.value > 0);
    bar.replaceChildren(
      ...visible.map((segment) => {
        const part = document.createElement("span");
        part.style.width = `${segment.value}%`;
        part.style.background = segment.color;
        part.title = `${segment.label} %${segment.value}`;
        return part;
      })
    );
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", visible.map((segment) => `${segment.label} %${segment.value}`).join(", "));
    if (legend) {
      legend.replaceChildren(
        ...visible.map((segment) => {
          const item = document.createElement("li");
          const swatch = document.createElement("span");
          swatch.className = "swatch";
          swatch.style.background = segment.color;
          item.append(swatch, `${segment.label} %${segment.value}`);
          return item;
        })
      );
    }
  }

  function renderAnalysis(recipe, portion) {
    const analysis = app.analyzePlate(portion.components, recipe.ogun, portion.personal ? portion.target : null);
    const c = analysis.composition;

    renderStackBar(document.getElementById("analiz-oran"), document.getElementById("analiz-oran-lejant"), [
      { label: "Sebze", value: c.sebze, color: "var(--food-sebze)" },
      { label: "Protein", value: c.protein, color: "var(--food-protein)" },
      { label: "Tahıl", value: c.karb, color: "var(--food-karb)" },
      { label: "Meyve", value: c.meyve, color: "var(--food-meyve)" },
      { label: "Sağlıklı yağ", value: c.yag, color: "var(--food-yag)" }
    ]);

    const modelBar = document.getElementById("analiz-model");
    const modelLabel = document.getElementById("model-etiket");
    modelBar.hidden = !analysis.isMain;
    modelLabel.hidden = !analysis.isMain;
    if (analysis.isMain) {
      renderStackBar(modelBar, null, [
        { label: "Sebze", value: 50, color: "var(--food-sebze)" },
        { label: "Protein", value: 25, color: "var(--food-protein)" },
        { label: "Tahıl", value: 25, color: "var(--food-karb)" }
      ]);
    }

    renderStackBar(document.getElementById("analiz-enerji"), document.getElementById("analiz-enerji-lejant"), [
      { label: "Protein", value: analysis.energy.protein, color: "var(--food-protein)" },
      { label: "Karbonhidrat", value: analysis.energy.karbonhidrat, color: "var(--food-karb)" },
      { label: "Yağ", value: analysis.energy.yag, color: "var(--food-yag)" }
    ]);

    document.getElementById("analiz-yorumlar").replaceChildren(
      ...analysis.notes.map((note) => {
        const item = document.createElement("li");
        item.className = `insight insight--${note.type}`;
        item.textContent = note.text;
        return item;
      })
    );

    const cell = (text, tag = "td") => {
      const element = document.createElement(tag);
      element.textContent = text;
      return element;
    };

    document.getElementById("analiz-tablo").replaceChildren(
      ...analysis.items.map((item) => {
        const row = document.createElement("tr");
        row.dataset.food = item.besin;
        row.tabIndex = 0;
        const name = cell("", "th");
        name.scope = "row";
        const swatch = document.createElement("span");
        swatch.className = "swatch";
        swatch.style.background = app.foodColor(item.besin);
        name.append(swatch, item.ad);
        row.append(
          name,
          cell(`${Math.round(item.gram)} g`),
          cell(`${Math.round(item.kalori)} kcal`),
          cell(formatGram(item.protein)),
          cell(formatGram(item.karbonhidrat)),
          cell(formatGram(item.yag)),
          cell(formatGram(item.lif))
        );
        return row;
      })
    );

    const totals = analysis.totals;
    const totalRow = document.createElement("tr");
    const gramTotal = analysis.items.reduce((sum, item) => sum + item.gram, 0);
    totalRow.append(
      cell("Toplam", "th"),
      cell(`${Math.round(gramTotal)} g`),
      cell(`${totals.kalori} kcal`),
      cell(`${totals.protein} g`),
      cell(`${totals.karbonhidrat} g`),
      cell(`${totals.yag} g`),
      cell(`${totals.lif} g`)
    );
    document.getElementById("analiz-toplam").replaceChildren(totalRow);
  }

  // Porsiyona bağlı her şeyi (tabak görseli, gramajlar, besin değerleri, analiz) çizer
  function renderPortion(recipe, portion) {
    const stage = app.createPlatePhoto(portion.components, {
      label: recipe.ad,
      photo: recipe.foto,
      className: "plate-stage--large"
    });
    document.getElementById("tarif-tabak").replaceChildren(stage);
    plateStage = stage;

    document.getElementById("tarif-lejant").replaceChildren(
      ...portion.components.map((component) => {
        const info = app.componentInfo(component);
        const chip = document.createElement("li");
        chip.dataset.food = component.besin;
        chip.tabIndex = 0;
        const swatch = document.createElement("span");
        swatch.className = "swatch";
        swatch.style.background = app.foodColor(component.besin);
        chip.append(swatch, `${info.ad} · ${Math.round(info.gram)} g`);
        return chip;
      })
    );

    const totals = portion.totals;
    const target = portion.personal ? portion.target : null;
    const targetText = (key, unit) => (target ? `öğün hedefin ${target[key]} ${unit}` : "");
    document.getElementById("tarif-besin").replaceChildren(
      createMacro("Kalori", `${totals.kalori} kcal`, targetText("kalori", "kcal")),
      createMacro("Protein", `${totals.protein} g`, targetText("protein", "g")),
      createMacro("Karbonhidrat", `${totals.karbonhidrat} g`, targetText("karbonhidrat", "g")),
      createMacro("Yağ", `${totals.yag} g`, targetText("yag", "g")),
      createMacro("Lif", `${totals.lif} g`, targetText("lif", "g"))
    );

    document.getElementById("tarif-malzemeler").replaceChildren(
      ...portion.components.map((component, index) => {
        const item = createIngredient(app.describeComponent(component), index);
        item.dataset.food = component.besin;
        return item;
      })
    );

    renderAnalysis(recipe, portion);
  }

  // ---------- Tabak ile listeler arasında iki yönlü vurgulama ----------
  let plateStage = null;
  const LINKED_LISTS = ["tarif-lejant", "tarif-malzemeler", "analiz-tablo"];

  function markLinked(foodIds) {
    LINKED_LISTS.forEach((id) => {
      document.getElementById(id).querySelectorAll("[data-food]").forEach((element) => {
        element.classList.toggle("is-linked", foodIds.includes(element.dataset.food));
      });
    });
  }

  // Tabakta bir besinin üzerine gelince listelerdeki karşılığı da vurgulanır
  document.getElementById("tarif-tabak").addEventListener("tabakla:besin", (event) => {
    markLinked(event.detail.foods);
  });

  LINKED_LISTS.forEach((id) => {
    const list = document.getElementById(id);
    const highlight = (event) => {
      const element = event.target.closest("[data-food]");
      if (element && plateStage) plateStage.highlightFood(element.dataset.food);
    };
    const clear = () => {
      if (plateStage) plateStage.highlightFood(null);
    };
    list.addEventListener("mouseover", highlight);
    list.addEventListener("mouseleave", clear);
    list.addEventListener("focusin", highlight);
    list.addEventListener("focusout", clear);
  });

  function setupPortions(recipe) {
    const targets = app.currentTargets();
    const note = document.getElementById("porsiyon-metni");
    const toggle = document.getElementById("porsiyon-degistir");
    const standard = app.personalize(recipe, null);

    if (!targets) {
      const link = document.createElement("a");
      link.href = "index.html#profil";
      link.textContent = "Boy ve kilonu gir";
      note.replaceChildren("Bu değerler standart porsiyon içindir. ", link, ", porsiyonu senin öğün hedefine göre ayarlayalım.");
      renderPortion(recipe, standard);
      return;
    }

    const personal = app.personalize(recipe, targets);
    const slotName = app.MEAL_NAMES[app.slotForMeal(recipe.ogun)];
    const factor = personal.factor.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
    let showPersonal = true;

    function update() {
      renderPortion(recipe, showPersonal ? personal : standard);
      note.textContent = showPersonal
        ? `Gramajlar senin ${slotName.toLocaleLowerCase("tr")} hedefine (${personal.target.kalori} kcal) göre ayarlandı (standart porsiyon × ${factor}). Sebzeler hiç azaltılmaz.`
        : `Standart porsiyonu görüyorsun (${standard.totals.kalori} kcal).`;
      toggle.textContent = showPersonal ? "Standart porsiyonu göster" : "Bana göre porsiyonu göster";
      toggle.setAttribute("aria-pressed", String(!showPersonal));
    }

    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      showPersonal = !showPersonal;
      update();
    });
    update();
  }

  function renderRecipe(recipe) {
    document.title = `${recipe.ad} — Tabakla`;

    const mealLabel = document.getElementById("tarif-ogun");
    mealLabel.textContent = app.MEAL_NAMES[recipe.ogun] || recipe.ogun;
    const mealIcon = app.icon(recipe.ogun);
    if (mealIcon) mealLabel.prepend(mealIcon);
    document.getElementById("tarif-baslik").textContent = recipe.ad;
    document.getElementById("tarif-ozet").textContent = recipe.ozet;
    document.getElementById("tarif-porsiyon").textContent =
      `1 kişilik · ${recipe.sure} dakikada hazır · gramajlar pişmiş/hazır hâl içindir`;

    const tagList = document.getElementById("tarif-etiketler");
    tagList.replaceChildren(...recipe.etiketler.map((tagId) => app.createTag(app.TAG_NAMES[tagId] || tagId, tagId)));


    const swaps = recipe.alternatifler || [];
    document.getElementById("tarif-alternatifler").replaceChildren(
      ...swaps.map((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        return item;
      })
    );
    document.querySelector(".swap-box").hidden = swaps.length === 0;

    const extra = document.getElementById("tarif-ekstra");
    extra.hidden = !recipe.ekstra;
    extra.textContent = recipe.ekstra ? `Tatlandırmak için: ${recipe.ekstra}` : "";

    setupPortions(recipe);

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
      app.showStatus(statusElement, "error", "Hangi tabağın açılacağı belirtilmemiş. Tabaklar sayfasından bir tabak seç.", { retry: false });
      return;
    }

    try {
      const data = await app.loadRecipeData();
      const recipe = data.tarifler.find((item) => item.id === recipeId);
      if (!recipe) {
        app.showStatus(statusElement, "error", "Bu tabak bulunamadı. Bağlantı eski ya da hatalı olabilir.", { retry: false });
        return;
      }
      renderRecipe(recipe);
    } catch (error) {
      app.showStatus(statusElement, "error", `Tabak yüklenemedi. ${error.message}`);
    }
  }

  init();
})(window.Tabakla);
