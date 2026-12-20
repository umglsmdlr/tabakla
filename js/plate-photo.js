// Tabak görseli: her tabağın gerçek fotoğrafı (hepsi aynı beyaz tabak ve mermer zemin).
// Fotoğraftaki her besinin yerinde küçük bir işaret durur; fare, klavye ya da dokunmayla
// işaretin üstüne gelince besinin adı, gramı ve besin değerleri gösterilir.
window.Tabakla = window.Tabakla || {};

(function setupPlatePhoto(app) {
  const PHOTO_DIR = "img/tabaklar/";

  // Listelerdeki küçük renk kareleri için besin renkleri
  const COLORS = {
    sebze: "#5f9a3f",
    protein: "#c0703f",
    karb: "#d9b26a",
    sut: "#e9e4d4",
    meyve: "#d8283a",
    yag: "#b8a536"
  };
  const FOOD_COLORS = {
    yumurta: "#f4b51d", avokado: "#a9c45a", domates: "#e2452f", salatalik: "#7fb05a", brokoli: "#3f7d34",
    ispanak: "#2f6a2c", marul: "#79b052", roka: "#4f8a3a", havuc: "#f39a3d", kabak: "#9bbf5a",
    "kirmizi-biber": "#d63a2a", "sivri-biber": "#6fa83c", "mor-lahana": "#7c3f8e", turp: "#d6456b",
    mantar: "#a68a6d", kuskonmaz: "#6b9a3a", "kirmizi-sogan": "#a3407a", sogan: "#e8d9b5", misir: "#f4c838",
    cilek: "#d8283a", "yaban-mersini": "#3e5191", bogurtlen: "#3d2141", ahududu: "#e0456e", muz: "#f2dc8c",
    elma: "#c8d86a", armut: "#c6cf6a", uzum: "#a9ca5c", kavun: "#f6b46a", seftali: "#f8a65b", hurma: "#5d3216",
    ceviz: "#9b6b3c", badem: "#c48c56", "kabak-cekirdegi": "#5f8a3a", "yesil-zeytin": "#8a8a3a", "siyah-zeytin": "#2c2420",
    "tavuk-gogsu": "#d9a96a", somon: "#f0875a", dana: "#8a4b32", kiyma: "#7a4a32", "ton-baligi": "#c9a59a",
    "beyaz-peynir": "#f2eee2", kasar: "#f3cd62", lor: "#f5f1e6", yogurt: "#f4f1e8", "suzme-yogurt": "#efe9d8",
    "tam-bugday-ekmegi": "#c99a5f", "cavdar-ekmegi": "#7a5536", lavas: "#d8b98a", "pirinc-pilavi": "#eee6cc",
    "esmer-pirinc": "#cdb48a", bulgur: "#c99f5a", kinoa: "#e3cf9f", yulaf: "#d8bf8c", patates: "#efd38a",
    "firin-patates": "#e0b25c", "tatli-patates": "#f0913a", nohut: "#e6c48a", mercimek: "#7d5e33",
    "kirmizi-mercimek": "#d9783a", edamame: "#8dc05a", "taze-fasulye": "#5c9a3c", zeytinyagi: "#b8a536", bal: "#e3a21f",
    granola: "#b5803e", susam: "#e9dcb5", "domates-sosu": "#c8392b", "bitter-cikolata": "#4a2a1a"
  };

  function foodColor(foodId) {
    if (FOOD_COLORS[foodId]) return FOOD_COLORS[foodId];
    const info = app.componentInfo({ besin: foodId, miktar: 100, birim: "g" });
    return info ? COLORS[info.tur] || "#cccccc" : "#cccccc";
  }

  function formatNumber(value) {
    return (Math.round(value * 10) / 10).toLocaleString("tr-TR");
  }

  // Aynı noktayı paylaşan besinler (ör. menemenin yumurtası, domatesi, biberi) tek işarette toplanır
  function groupSpots(infos) {
    const groups = new Map();
    infos.forEach((info) => {
      if (!info.nokta) return;
      const key = info.parca || info.besin;
      if (!groups.has(key)) {
        groups.set(key, { key, title: info.parca || info.ad, x: info.nokta[0], y: info.nokta[1], items: [] });
      }
      groups.get(key).items.push(info);
    });
    return [...groups.values()];
  }

  function sumOf(items, field) {
    return items.reduce((sum, item) => sum + item[field], 0);
  }

  function fillTooltip(tooltip, group) {
    const title = document.createElement("strong");
    title.textContent = group.title;
    const parts = [title];

    if (group.items.length > 1) {
      const list = document.createElement("span");
      list.className = "tip-items";
      list.textContent = group.items.map((item) => `${item.ad} ${Math.round(item.gram)} g`).join(" · ");
      parts.push(list);
    }

    const amount = document.createElement("span");
    const grams = group.items.length === 1 ? `${Math.round(group.items[0].gram)} g · ` : "";
    amount.textContent = `${grams}${Math.round(sumOf(group.items, "kalori"))} kcal`;
    const macros = document.createElement("span");
    macros.className = "tip-macros";
    macros.textContent = `P ${formatNumber(sumOf(group.items, "protein"))} g · K ${formatNumber(sumOf(group.items, "karbonhidrat"))} g · Y ${formatNumber(sumOf(group.items, "yag"))} g · Lif ${formatNumber(sumOf(group.items, "lif"))} g`;
    parts.push(amount, macros);
    tooltip.replaceChildren(...parts);
  }

  function createPhoto(photo, label, names) {
    const image = document.createElement("img");
    image.className = "plate-photo";
    image.src = `${PHOTO_DIR}${photo}-480.jpg`;
    image.srcset = `${PHOTO_DIR}${photo}-480.jpg 480w, ${PHOTO_DIR}${photo}.jpg 900w`;
    image.sizes = "(max-width: 640px) 90vw, (max-width: 960px) 45vw, 420px";
    image.width = 900;
    image.height = 900;
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = names ? `${label}: ${names}` : label;
    return image;
  }

  // components: tabağın (gerekirse kişiye göre ölçeklenmiş) bileşenleri
  // options: photo (dosya adı), label, interactive, className
  function createPlatePhoto(components, options = {}) {
    const label = options.label || "Tabak";
    const stage = document.createElement("div");
    stage.className = `plate-stage${options.className ? ` ${options.className}` : ""}`;

    if (!options.photo) {
      // Henüz tabak seçilmemiş bölme (ör. planda boş öğün)
      stage.classList.add("plate-stage--empty");
      const empty = document.createElement("div");
      empty.className = "plate-empty";
      empty.setAttribute("role", "img");
      empty.setAttribute("aria-label", label);
      stage.append(empty);
      return stage;
    }

    const infos = components
      .map((component) => {
        const info = app.componentInfo(component);
        return info ? { ...info, parca: component.parca, nokta: component.nokta } : null;
      })
      .filter(Boolean);
    const names = infos.map((info) => info.ad.toLocaleLowerCase("tr")).join(", ");
    stage.append(createPhoto(options.photo, label, names));

    if (options.interactive === false) return stage;

    const groups = groupSpots(infos);
    const spots = groups.map((group) => {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = "plate-spot";
      spot.style.left = `${group.x}%`;
      spot.style.top = `${group.y}%`;
      spot.dataset.foods = group.items.map((item) => item.besin).join(" ");
      spot.setAttribute("aria-label", `${group.title}: ${Math.round(sumOf(group.items, "kalori"))} kalori`);
      spot.group = group;
      stage.append(spot);
      return spot;
    });

    const tooltip = document.createElement("div");
    tooltip.className = "plate-tip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.hidden = true;
    stage.append(tooltip);

    let active = null;

    function show(spot) {
      if (active && active !== spot) active.classList.remove("is-active");
      active = spot;
      spot.classList.add("is-active");
      fillTooltip(tooltip, spot.group);
      tooltip.hidden = false;
      const box = stage.getBoundingClientRect();
      const x = (spot.group.x / 100) * box.width;
      const y = (spot.group.y / 100) * box.height;
      tooltip.style.left = `${Math.min(Math.max(x, 80), box.width - 80)}px`;
      tooltip.style.top = `${y}px`;
      tooltip.classList.toggle("is-below", y < box.height * 0.3);
      stage.classList.add("is-hovering");
      stage.dispatchEvent(new CustomEvent("tabakla:besin", {
        detail: { foods: spot.group.items.map((item) => item.besin) },
        bubbles: true
      }));
    }

    function hide() {
      if (!active) return;
      active.classList.remove("is-active");
      active = null;
      tooltip.hidden = true;
      stage.classList.remove("is-hovering");
      stage.dispatchEvent(new CustomEvent("tabakla:besin", { detail: { foods: [] }, bubbles: true }));
    }

    // Fare: işaretin üstüne gelince göster, ayrılınca gizle
    stage.addEventListener("pointerover", (event) => {
      if (event.pointerType !== "mouse") return;
      const spot = event.target.closest(".plate-spot");
      if (spot) show(spot);
    });
    stage.addEventListener("pointerout", (event) => {
      if (event.pointerType !== "mouse") return;
      if (event.target.closest(".plate-spot") && !(event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest(".plate-spot"))) {
        hide();
      }
    });
    stage.addEventListener("pointerleave", hide);

    // Dokunmatik ve klavye: işarete dokununca/basınca aç, tekrar dokununca kapat.
    // Kart içindeki işarete dokunmak bağlantıyı tetiklemesin.
    stage.addEventListener("click", (event) => {
      const spot = event.target.closest(".plate-spot");
      if (!spot) return;
      event.preventDefault();
      event.stopPropagation();
      // Farede tıklama açık ipucunu kapatmaz; dokunmatikte ikinci dokunuş kapatır
      if (active === spot && event.pointerType === "touch") hide();
      else show(spot);
    });
    stage.addEventListener("focusin", (event) => {
      const spot = event.target.closest(".plate-spot");
      if (spot) show(spot);
    });
    stage.addEventListener("focusout", (event) => {
      if (!stage.contains(event.relatedTarget)) hide();
    });
    stage.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hide();
    });

    // Dışarıdan (ör. besin listesinden) vurgulama
    stage.highlightFood = (foodId) => {
      const spot = foodId ? spots.find((item) => item.dataset.foods.split(" ").includes(foodId)) : null;
      if (spot) show(spot);
      else hide();
    };

    return stage;
  }

  Object.assign(app, { createPlatePhoto, foodColor });
})(window.Tabakla);
