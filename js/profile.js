// Ana sayfadaki profil formu: boy, kilo, yaş ve hareket düzeyinden günlük ihtiyacı
// hesaplar, sonucu gösterir ve hedeflere en uygun dört tabaklık bir gün önerir.
(function setupProfile(app) {
  const form = document.getElementById("profil-formu");
  const result = document.getElementById("profil-sonuc");
  const editButton = document.getElementById("profil-duzenle");
  const suggested = document.getElementById("onerilen");
  const suggestedCards = document.getElementById("onerilen-kartlar");
  const addDayButton = document.getElementById("gunu-ekle");

  const SLOT_NAMES = { kahvalti: "Kahvaltı", ogle: "Öğle", aksam: "Akşam", ara: "Ara öğün / tatlı" };

  let plates = [];
  let suggestedDay = null;

  // ---------- Doğrulama ----------
  function numberRule(label, min, max) {
    return (value) => {
      if (value.trim() === "") return `${label} alanını doldurmalısın.`;
      const number = Number(value.replace(",", "."));
      if (!Number.isFinite(number)) return `${label} bir sayı olmalı.`;
      if (number < min || number > max) return `${label} ${min} ile ${max} arasında olmalı.`;
      return "";
    };
  }

  const validators = {
    cinsiyet: (value) => (value ? "" : "Hesaplama için cinsiyet seçmelisin."),
    yas: numberRule("Yaş", 18, 80),
    boy: numberRule("Boy", 140, 220),
    kilo: numberRule("Kilo", 35, 250),
    aktivite: (value) => (value ? "" : "Hareket düzeyini seçmelisin."),
    amac: (value) => (value ? "" : "Amacını seçmelisin.")
  };

  function fieldValue(name) {
    const element = form.elements[name];
    return element ? String(element.value || "") : "";
  }

  function fieldWrapper(name) {
    const element = form.elements[name];
    const input = element instanceof RadioNodeList ? element[0] : element;
    return input.closest(".field");
  }

  function validateField(name) {
    const message = validators[name](fieldValue(name));
    const wrapper = fieldWrapper(name);
    document.getElementById(`${name}-hata`).textContent = message;
    wrapper.classList.toggle("is-invalid", Boolean(message));
    wrapper.classList.toggle("is-valid", !message);

    const element = form.elements[name];
    const inputs = element instanceof RadioNodeList ? Array.from(element) : [element];
    inputs.forEach((input) => input.setAttribute("aria-invalid", String(Boolean(message))));
    return !message;
  }

  function firstInput(name) {
    const element = form.elements[name];
    return element instanceof RadioNodeList ? element[0] : element;
  }

  // ---------- Sonuçlar ----------
  function formatNumber(value, digits = 0) {
    return value.toLocaleString("tr-TR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function createTargetItem(label, value, unit, note) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = label;
    const amount = document.createElement("strong");
    amount.textContent = `${value} ${unit}`;
    const detail = document.createElement("small");
    detail.textContent = note;
    item.append(name, amount, detail);
    return item;
  }

  function renderTargets(profile, targets) {
    document.getElementById("sonuc-bki").textContent = formatNumber(targets.bmi, 1);
    document.getElementById("sonuc-bki-durum").textContent = targets.bmiCategory;
    document.getElementById("sonuc-kalori").textContent = formatNumber(targets.calories);
    document.getElementById("sonuc-su").textContent = formatNumber(targets.water / 1000, 1);

    // BKİ çubuğu 15–40 aralığını gösterir
    const position = Math.min(100, Math.max(0, ((targets.bmi - 15) / 25) * 100));
    document.getElementById("bki-isaret").style.setProperty("--bmi-pos", `${position}%`);

    document.getElementById("sonuc-makrolar").replaceChildren(
      createTargetItem("Protein", targets.protein, "g", "Kası korur, tok tutar"),
      createTargetItem("Karbonhidrat", targets.carbs, "g", "Enerjinin kalanı"),
      createTargetItem("Yağ", targets.fat, "g", "Enerjinin %30'u"),
      createTargetItem("Lif", targets.fiber, "g", "Her 1000 kcal için 14 g")
    );

    document.getElementById("sonuc-ogunler").replaceChildren(
      ...Object.entries(targets.meals).map(([slot, meal]) => {
        const item = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = SLOT_NAMES[slot];
        const value = document.createElement("strong");
        value.textContent = `${meal.kalori} kcal`;
        const detail = document.createElement("small");
        detail.textContent = `${meal.protein} g protein · ${meal.lif} g lif`;
        item.append(name, value, detail);
        return item;
      })
    );

    const goalText = {
      ver: "Kilo vermek için koruma ihtiyacından günde 500 kcal az",
      koru: "Kilonu korumak için ihtiyacın kadar",
      al: "Kilo almak için koruma ihtiyacından günde 300 kcal fazla"
    }[targets.goal];
    const notes = [
      `Bazal metabolizman ${formatNumber(targets.bmr)} kcal, hareketinle birlikte ${formatNumber(targets.maintenance)} kcal yakıyorsun. ${goalText} hesapladık.`,
      ...targets.notes,
      "Hesap Mifflin-St Jeor denklemine dayanır."
    ];
    document.getElementById("sonuc-notlar").textContent = notes.join(" ");

    form.hidden = true;
    result.hidden = false;
  }

  function renderSuggestedDay(targets) {
    if (!plates.length) return;
    suggestedDay = app.recommendDay(plates, targets);

    const cards = Object.values(suggestedDay).map((entry, index) => app.createRecipeCard(entry.plate, { index }));
    suggestedCards.replaceChildren(...cards);

    const total = Object.values(suggestedDay).reduce(
      (sum, entry) => ({
        kalori: sum.kalori + entry.totals.kalori,
        protein: sum.protein + entry.totals.protein,
        lif: sum.lif + entry.totals.lif
      }),
      { kalori: 0, protein: 0, lif: 0 }
    );
    document.getElementById("onerilen-ozet").textContent =
      `Porsiyonlar senin öğün hedeflerine göre ayarlandı. Bu gün toplam ${total.kalori} kcal, ` +
      `${total.protein} g protein ve ${total.lif} g lif veriyor (hedefin ${targets.calories} kcal, ` +
      `${targets.protein} g protein, ${targets.fiber} g lif). Tabağa tıklayınca gramajları görürsün.`;
    suggested.hidden = false;
  }

  function fillForm(profile) {
    form.elements.cinsiyet.value = profile.cinsiyet;
    form.elements.yas.value = profile.yas;
    form.elements.boy.value = profile.boy;
    form.elements.kilo.value = profile.kilo;
    form.elements.aktivite.value = profile.aktivite;
    form.elements.amac.value = profile.hedef;
  }

  function showProfile(profile) {
    const targets = app.currentTargets();
    renderTargets(profile, targets);
    renderSuggestedDay(targets);
  }

  // ---------- Olaylar ----------
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const names = Object.keys(validators);
    const invalid = names.filter((name) => !validateField(name));
    if (invalid.length) {
      firstInput(invalid[0]).focus();
      return;
    }

    const profile = {
      cinsiyet: fieldValue("cinsiyet"),
      yas: Number(fieldValue("yas")),
      boy: Number(fieldValue("boy")),
      kilo: Number(fieldValue("kilo").replace(",", ".")),
      aktivite: fieldValue("aktivite"),
      hedef: fieldValue("amac")
    };
    app.saveProfile(profile);
    showProfile(profile);
    document.dispatchEvent(new CustomEvent("tabakla:profil"));
    app.showToast("Hedeflerin hesaplandı");
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Bir alandan çıkınca ya da seçim değişince o alanı denetle
  form.addEventListener("change", (event) => {
    const name = event.target.name;
    if (validators[name]) validateField(name);
  });

  editButton.addEventListener("click", () => {
    result.hidden = true;
    form.hidden = false;
    firstInput("yas").focus();
  });

  addDayButton.addEventListener("click", () => {
    if (!suggestedDay) return;
    const plan = {};
    Object.entries(suggestedDay).forEach(([slot, entry]) => {
      plan[slot] = entry.plate.id;
    });
    app.savePlan(plan);
    app.showToast("Önerilen gün planına eklendi");
  });

  suggestedCards.addEventListener("click", (event) => {
    const favButton = event.target.closest("[data-favorite]");
    if (!favButton) return;
    const added = app.toggleFavorite(favButton.dataset.favorite);
    app.updateFavoriteButton(favButton, added);
    app.showToast(added ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
  });

  // ---------- Başlangıç ----------
  async function init() {
    const profile = app.getProfile();
    if (profile) {
      fillForm(profile);
      renderTargets(profile, app.currentTargets());
    }
    try {
      const data = await app.loadRecipeData();
      plates = data.tarifler;
      if (profile) renderSuggestedDay(app.currentTargets());
    } catch (error) {
      // Tabaklar yüklenemezse hata mesajını öğün bölümü gösterir
    }
  }

  init();
})(window.Tabakla);
