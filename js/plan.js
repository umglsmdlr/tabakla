// Planım sayfası: dört öğün için tabak seçimi ve günlük toplamlar.
(function setupPlanPage(app) {
  const TARGET_KEY = "tabakla-hedef";
  const DEFAULT_TARGET = 1800;

  const SLOTS = [
    { id: "kahvalti", name: "Kahvaltı", meals: ["kahvalti"] },
    { id: "ogle", name: "Öğle", meals: ["ogle"] },
    { id: "aksam", name: "Akşam", meals: ["aksam"] },
    { id: "ara", name: "Ara öğün ve tatlı", meals: ["ara", "tatli"] }
  ];

  const statusElement = document.getElementById("plan-durum");
  const planLayout = document.getElementById("plan");
  const slotGrid = document.getElementById("ogun-slotlari");
  const targetInput = document.getElementById("hedef");
  const clearButton = document.getElementById("plani-temizle");
  const progress = document.querySelector(".progress");
  const progressBar = document.getElementById("hedef-cubuk");
  const targetText = document.getElementById("hedef-metin");

  let recipesById = new Map();
  let plan = app.getPlan();
  const targets = app.currentTargets();

  // Profil varsa hedef profilden gelir; yoksa kullanıcının yazdığı değer kullanılır
  function getTarget() {
    if (targets) return targets.calories;
    const saved = Number(app.readStorage(TARGET_KEY, DEFAULT_TARGET));
    return saved >= 1000 && saved <= 4000 ? saved : DEFAULT_TARGET;
  }

  // Bölmedeki tabağın kişiye göre (profil yoksa standart) değerleri
  function valuesFor(recipe) {
    return app.personalize(recipe, targets).totals;
  }

  function createSelect(slot, recipes) {
    const select = document.createElement("select");
    select.id = `secim-${slot.id}`;
    select.dataset.slot = slot.id;

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Tabak seç…";
    select.append(emptyOption);

    slot.meals.forEach((mealId) => {
      const group = document.createElement("optgroup");
      group.label = app.MEAL_NAMES[mealId];
      recipes
        .filter((recipe) => recipe.ogun === mealId)
        .forEach((recipe) => {
          const option = document.createElement("option");
          option.value = recipe.id;
          option.textContent = `${recipe.ad} · ${valuesFor(recipe).kalori} kcal`;
          group.append(option);
        });
      select.append(group);
    });

    select.value = plan[slot.id] && recipesById.has(plan[slot.id]) ? plan[slot.id] : "";
    return select;
  }

  function createSlot(slot, recipes) {
    const card = document.createElement("article");
    card.className = "slot";
    card.dataset.slot = slot.id;

    const head = document.createElement("div");
    head.className = "slot-head";
    const platePlaceholder = document.createElement("div");
    platePlaceholder.className = "plate";
    platePlaceholder.dataset.role = "plate";
    const title = document.createElement("h2");
    title.textContent = slot.name;
    const slotIcon = app.icon(slot.id);
    if (slotIcon) {
      slotIcon.setAttribute("class", "icon slot-icon");
      title.prepend(slotIcon);
    }
    head.append(platePlaceholder, title);

    const label = document.createElement("label");
    label.className = "visually-hidden";
    label.htmlFor = `secim-${slot.id}`;
    label.textContent = `${slot.name} için tabak seç`;

    const select = createSelect(slot, recipes);

    const info = document.createElement("p");
    info.className = "slot-info";
    info.dataset.role = "info";

    card.append(head, label, select, info);
    return card;
  }

  // Bir bölmenin tabak görselini ve bilgi satırını seçime göre günceller
  function updateSlot(card) {
    const recipe = recipesById.get(plan[card.dataset.slot]);
    const oldPlate = card.querySelector('[data-role="plate"]');
    const info = card.querySelector('[data-role="info"]');

    // Boş bölmede de aynı tabak görünür, yalnızca içi boştur
    const components = recipe ? app.personalize(recipe, targets).components : [];
    const newPlate = app.createPlatePhoto(components, {
      label: recipe ? recipe.ad : "Boş tabak",
      photo: recipe ? recipe.foto : null,
      className: "plate-stage--small",
      interactive: Boolean(recipe)
    });
    newPlate.dataset.role = "plate";
    oldPlate.replaceWith(newPlate);

    card.classList.toggle("is-filled", Boolean(recipe));
    info.replaceChildren();

    if (recipe) {
      const link = document.createElement("a");
      link.href = `tarif.html?id=${encodeURIComponent(recipe.id)}`;
      link.textContent = "Tabağı aç";
      const values = valuesFor(recipe);
      info.append(`${values.kalori} kcal · ${values.protein} g protein · ${values.lif} g lif · `, link);
    } else {
      info.textContent = "Henüz seçilmedi";
    }
  }

  function updateTotals() {
    const totals = { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0, lif: 0 };
    SLOTS.forEach((slot) => {
      const recipe = recipesById.get(plan[slot.id]);
      if (!recipe) return;
      const values = valuesFor(recipe);
      Object.keys(totals).forEach((key) => {
        totals[key] += values[key];
      });
    });

    const target = getTarget();
    const percent = Math.round((totals.kalori / target) * 100);

    document.getElementById("toplam-kalori").textContent = String(totals.kalori);
    document.getElementById("toplam-protein").textContent = String(totals.protein);
    document.getElementById("toplam-karb").textContent = String(totals.karbonhidrat);
    document.getElementById("toplam-yag").textContent = String(totals.yag);
    document.getElementById("toplam-lif").textContent = String(totals.lif);

    progressBar.style.width = `${Math.min(percent, 100)}%`;
    progressBar.classList.toggle("is-over", percent > 100);
    progress.setAttribute("aria-valuenow", String(Math.min(percent, 100)));

    const difference = target - totals.kalori;
    targetText.textContent = difference >= 0
      ? `Hedefin ${target} kcal · ${difference} kcal kaldı`
      : `Hedefin ${target} kcal · ${Math.abs(difference)} kcal aştın`;
  }

  // ---------- Olaylar ----------
  slotGrid.addEventListener("change", (event) => {
    const select = event.target.closest("select[data-slot]");
    if (!select) return;
    if (select.value) {
      plan[select.dataset.slot] = select.value;
    } else {
      delete plan[select.dataset.slot];
    }
    app.savePlan(plan);
    updateSlot(select.closest(".slot"));
    updateTotals();
  });

  targetInput.addEventListener("input", () => {
    const value = Number(targetInput.value);
    if (value >= 1000 && value <= 4000) {
      app.writeStorage(TARGET_KEY, value);
      updateTotals();
    }
  });

  clearButton.addEventListener("click", () => {
    plan = {};
    app.savePlan(plan);
    slotGrid.querySelectorAll("select").forEach((select) => {
      select.value = "";
    });
    slotGrid.querySelectorAll(".slot").forEach(updateSlot);
    updateTotals();
    app.showToast("Plan temizlendi");
  });

  // ---------- Başlangıç ----------
  async function init() {
    app.showStatus(statusElement, "loading", "Tabaklar yükleniyor…");
    try {
      const data = await app.loadRecipeData();
      recipesById = new Map(data.tarifler.map((recipe) => [recipe.id, recipe]));

      const slotCards = SLOTS.map((slot) => createSlot(slot, data.tarifler));
      slotGrid.replaceChildren(...slotCards);
      slotCards.forEach(updateSlot);

      targetInput.value = String(getTarget());
      const source = document.getElementById("hedef-kaynak");
      if (targets) {
        targetInput.disabled = true;
        const link = document.createElement("a");
        link.href = "index.html#profil";
        link.textContent = "Profilini düzenle";
        source.replaceChildren(
          `Profilinden hesaplandı. Günlük hedefin ${targets.protein} g protein, ${targets.fiber} g lif. Porsiyonlar öğün hedeflerine göre ayarlandı. `,
          link
        );
      } else {
        const link = document.createElement("a");
        link.href = "index.html#profil";
        link.textContent = "Boy ve kilonu girersen";
        source.replaceChildren(link, " hedef ve porsiyonlar sana göre hesaplanır.");
      }
      updateTotals();

      app.hideStatus(statusElement);
      planLayout.hidden = false;
    } catch (error) {
      app.showStatus(statusElement, "error", `Plan yüklenemedi. ${error.message}`);
    }
  }

  init();
})(window.Tabakla);
