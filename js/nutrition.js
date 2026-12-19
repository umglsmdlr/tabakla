// Beslenme hesapları: profil, BKİ, günlük enerji ihtiyacı, makro hedefleri,
// tabakların besin değerinin hesaplanması ve porsiyonların kişiye göre ölçeklenmesi.
window.Tabakla = window.Tabakla || {};

(function setupNutrition(app) {
  const PROFILE_KEY = "tabakla-profil";

  // Günlük enerjinin öğünlere dağılımı (ara öğün ve tatlı aynı bölmeyi paylaşır)
  const MEAL_SHARES = { kahvalti: 0.25, ogle: 0.3, aksam: 0.3, ara: 0.15 };

  const ACTIVITY_LEVELS = {
    hareketsiz: { factor: 1.2, label: "Hareketsiz (masa başı, spor yok)" },
    az: { factor: 1.375, label: "Az hareketli (haftada 1–3 gün spor)" },
    orta: { factor: 1.55, label: "Orta hareketli (haftada 3–5 gün spor)" },
    cok: { factor: 1.725, label: "Çok hareketli (haftada 6–7 gün spor)" }
  };

  const GOALS = {
    ver: { change: -500, label: "Kilo vermek" },
    koru: { change: 0, label: "Kilomu korumak" },
    al: { change: 300, label: "Kilo almak" }
  };

  const UNIT_NAMES = { adet: "adet", dilim: "dilim", tk: "tatlı kaşığı" };

  // ---------- Profil ----------
  function getProfile() {
    const profile = app.readStorage(PROFILE_KEY, null);
    return profile && typeof profile === "object" && profile.kilo ? profile : null;
  }

  function saveProfile(profile) {
    app.writeStorage(PROFILE_KEY, profile);
  }

  function clearProfile() {
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch (error) {
      // Silinemese de sorun değil
    }
  }

  // Kayıtlı profil varsa hedefleri döndürür (aynı profil için bir kez hesaplanır)
  let cachedKey = null;
  let cachedTargets = null;
  function currentTargets() {
    const profile = getProfile();
    if (!profile) return null;
    const key = JSON.stringify(profile);
    if (key !== cachedKey) {
      cachedKey = key;
      cachedTargets = calculateTargets(profile);
    }
    return cachedTargets;
  }

  // ---------- Hesaplar ----------
  function calculateBmi(weightKg, heightCm) {
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return "Zayıf";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Fazla kilolu";
    return "Obez";
  }

  // Mifflin-St Jeor denklemi ile bazal metabolizma hızı (kcal/gün)
  function calculateBmr(profile) {
    const base = 10 * profile.kilo + 6.25 * profile.boy - 5 * profile.yas;
    return profile.cinsiyet === "erkek" ? base + 5 : base - 161;
  }

  function roundTo(value, step) {
    return Math.round(value / step) * step;
  }

  // Profilden günlük ve öğün başı hedefleri çıkarır
  function calculateTargets(profile) {
    const bmi = calculateBmi(profile.kilo, profile.boy);
    const bmr = calculateBmr(profile);
    const activity = ACTIVITY_LEVELS[profile.aktivite] || ACTIVITY_LEVELS.hareketsiz;
    const maintenance = bmr * activity.factor;

    // Zayıf aralıktaki birine kalori açığı önerilmez
    let goal = profile.hedef;
    const notes = [];
    if (goal === "ver" && bmi < 18.5) {
      goal = "koru";
      notes.push("BKİ'n zayıf aralıkta olduğu için kilo verme yerine korumaya göre hesapladık.");
    }

    const minimum = profile.cinsiyet === "erkek" ? 1500 : 1200;
    let calories = maintenance + GOALS[goal].change;
    if (calories < minimum) {
      calories = minimum;
      notes.push(`Günlük enerji ${minimum} kcal'nin altına indirilmedi.`);
    }
    calories = roundTo(calories, 10);

    // Protein: kilo verirken ve alırken 1,6 g/kg, korurken 1,2 g/kg.
    // BKİ 25'in üstündeyse aşırı yüksek çıkmaması için BKİ 25'e karşılık gelen kilo kullanılır.
    const heightM = profile.boy / 100;
    const referenceWeight = Math.min(profile.kilo, 25 * heightM * heightM);
    const proteinPerKg = goal === "koru" ? 1.2 : 1.6;
    const protein = Math.round(referenceWeight * proteinPerKg);

    const fat = Math.round((calories * 0.3) / 9); // enerjinin %30'u yağdan
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
    const fiber = Math.round((calories / 1000) * 14); // her 1000 kcal için 14 g lif
    const water = roundTo(profile.kilo * 33, 50); // ml

    const meals = {};
    Object.entries(MEAL_SHARES).forEach(([slot, share]) => {
      meals[slot] = {
        kalori: Math.round(calories * share),
        protein: Math.round(protein * share),
        karbonhidrat: Math.round(carbs * share),
        yag: Math.round(fat * share),
        lif: Math.round(fiber * share)
      };
    });

    return {
      bmi,
      bmiCategory: bmiCategory(bmi),
      bmr: Math.round(bmr),
      maintenance: Math.round(maintenance),
      goal,
      calories,
      protein,
      fat,
      carbs,
      fiber,
      water,
      meals,
      notes
    };
  }

  // ---------- Tabak besin değerleri ----------
  let foods = {};

  function setFoods(foodTable) {
    foods = foodTable || {};
  }

  function gramsOf(component) {
    const food = foods[component.besin];
    if (!food) return 0;
    if (component.birim === "g") return component.miktar;
    return component.miktar * (food.birimler[component.birim] || 0);
  }

  function totalsOf(components) {
    const totals = { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0, lif: 0 };
    components.forEach((component) => {
      const food = foods[component.besin];
      if (!food) return;
      const ratio = gramsOf(component) / 100;
      Object.keys(totals).forEach((key) => {
        totals[key] += food[key] * ratio;
      });
    });
    return {
      kalori: Math.round(totals.kalori),
      protein: Math.round(totals.protein),
      karbonhidrat: Math.round(totals.karbonhidrat),
      yag: Math.round(totals.yag),
      lif: Math.round(totals.lif)
    };
  }

  // Tabak görseli için bileşenleri türe göre gruplayıp gram payını hesaplar.
  // Yağ (zeytinyağı) tabakta yer kaplamadığı için hesaba katılmaz.
  function plateShares(components) {
    const groups = {};
    components.forEach((component) => {
      const food = foods[component.besin];
      if (!food || component.besin === "zeytinyagi") return;
      if (!groups[food.tur]) groups[food.tur] = { tur: food.tur, gram: 0, adlar: [] };
      groups[food.tur].gram += gramsOf(component);
      groups[food.tur].adlar.push(food.ad);
    });

    const list = Object.values(groups).sort((a, b) => b.gram - a.gram);
    const totalGrams = list.reduce((sum, group) => sum + group.gram, 0) || 1;
    const parts = list.map((group) => ({
      ad: group.adlar.join(", "),
      tur: group.tur,
      oran: Math.max(1, Math.round((group.gram / totalGrams) * 100))
    }));
    // Yuvarlama farkını en büyük gruba ekleyerek toplamı 100'e tamamla
    const difference = 100 - parts.reduce((sum, part) => sum + part.oran, 0);
    if (parts.length) parts[0].oran += difference;
    return parts;
  }

  // Tek bir bileşenin adı, gramı ve besin değerleri
  function componentInfo(component) {
    const food = foods[component.besin];
    if (!food) return null;
    const gram = gramsOf(component);
    const ratio = gram / 100;
    return {
      besin: component.besin,
      miktar: component.miktar,
      birim: component.birim,
      ad: food.ad,
      tur: food.tur,
      gram,
      kalori: food.kalori * ratio,
      protein: food.protein * ratio,
      karbonhidrat: food.karbonhidrat * ratio,
      yag: food.yag * ratio,
      lif: food.lif * ratio
    };
  }

  const SAUCE_FOODS = ["zeytinyagi", "bal"];
  const MAIN_MEALS = ["kahvalti", "ogle", "aksam"];

  function percent(part, whole) {
    return whole > 0 ? Math.round((part / whole) * 100) : 0;
  }

  // Tabağın ayrıntılı analizi: bileşen dökümü, tabak oranları, enerji dağılımı ve yorumlar
  function analyzePlate(components, mealId, target) {
    const items = components.map(componentInfo).filter(Boolean);
    const totals = totalsOf(components);

    // Tabakta kapladığı yer (gram) — sos ve yağlar hariç
    const solid = items.filter((item) => !SAUCE_FOODS.includes(item.besin));
    const solidGrams = solid.reduce((sum, item) => sum + item.gram, 0);
    const gramsOfTypes = (types) => solid.filter((item) => types.includes(item.tur)).reduce((sum, item) => sum + item.gram, 0);
    const composition = {
      sebze: percent(gramsOfTypes(["sebze"]), solidGrams),
      protein: percent(gramsOfTypes(["protein", "sut"]), solidGrams),
      karb: percent(gramsOfTypes(["karb"]), solidGrams),
      meyve: percent(gramsOfTypes(["meyve"]), solidGrams),
      yag: percent(gramsOfTypes(["yag"]), solidGrams)
    };

    // Enerjinin hangi makrodan geldiği
    const energyTotal = totals.protein * 4 + totals.karbonhidrat * 4 + totals.yag * 9 || 1;
    const energy = {
      protein: percent(totals.protein * 4, energyTotal),
      karbonhidrat: percent(totals.karbonhidrat * 4, energyTotal),
      yag: 0
    };
    energy.yag = 100 - energy.protein - energy.karbonhidrat;

    const byCalories = [...items].sort((a, b) => b.kalori - a.kalori);
    const byProtein = [...items].sort((a, b) => b.protein - a.protein);
    const byFiber = [...items].sort((a, b) => b.lif - a.lif);
    const lower = (text) => text.toLocaleLowerCase("tr");
    const notes = [];
    const isMain = MAIN_MEALS.includes(mealId);

    if (isMain) {
      if (composition.sebze >= 45) {
        notes.push({ type: "good", text: `Tabağın %${composition.sebze}'i sebze: model tabağın önerdiği yarım tabağa ulaşıyor.` });
      } else {
        notes.push({ type: "tip", text: `Sebze payı %${composition.sebze}. Yarım tabağa ulaşmak için yanına bir avuç yeşillik ya da salatalık ekle (yaklaşık 15 kcal).` });
      }
    } else if (composition.meyve >= 50) {
      notes.push({ type: "good", text: `Tabağın %${composition.meyve}'i meyve: tatlı isteğini şekersiz karşılar.` });
    }

    if (target) {
      if (totals.protein >= target.protein * 0.9) {
        notes.push({ type: "good", text: `Protein ${totals.protein} g; bu öğünün ${target.protein} g hedefini karşılıyor.` });
      } else {
        notes.push({ type: "tip", text: `Protein ${totals.protein} g, öğün hedefin ${target.protein} g. Bir yumurta ya da birkaç kaşık yoğurt eklemek farkı kapatır.` });
      }
    } else {
      notes.push({
        type: energy.protein >= 25 ? "good" : "info",
        text: `Enerjinin %${energy.protein}'i proteinden geliyor${energy.protein >= 25 ? "; tok tutan bir tabak." : "."}`
      });
    }

    const fiberGoal = target ? target.lif : 25;
    notes.push({
      type: totals.lif >= (target ? target.lif : 7) ? "good" : "info",
      text: target
        ? `Lif ${totals.lif} g; öğün hedefin ${target.lif} g. En çok lifi ${lower(byFiber[0].ad)} veriyor.`
        : `Lif ${totals.lif} g; günlük ${fiberGoal} g önerinin %${percent(totals.lif, fiberGoal)}'i. En çok lifi ${lower(byFiber[0].ad)} veriyor.`
    });

    notes.push({
      type: "info",
      text: `En çok enerjiyi ${lower(byCalories[0].ad)} veriyor (${Math.round(byCalories[0].kalori)} kcal, tabağın %${percent(byCalories[0].kalori, totals.kalori)}'i). Asıl protein kaynağı ${lower(byProtein[0].ad)}.`
    });

    if (energy.yag >= 40) {
      const fatSources = [...items].sort((a, b) => b.yag - a.yag).slice(0, 2).map((item) => lower(item.ad));
      notes.push({
        type: "info",
        text: `Enerjinin %${energy.yag}'i yağdan geliyor. En çok yağ veren besinler: ${fatSources.join(" ve ")}. Ekstra yağ eklemeden servis et.`
      });
    }

    return { items: byCalories, totals, composition, energy, notes, isMain };
  }

  // Bir bileşenin miktarını okunur metne çevirir: "2 adet yumurta (100 g)"
  function describeComponent(component) {
    const food = foods[component.besin];
    const grams = Math.round(gramsOf(component));
    if (component.birim === "g") return `${grams} g ${food.ad.toLocaleLowerCase("tr")}`;
    const amount = String(component.miktar).replace(".", ",");
    return `${amount} ${UNIT_NAMES[component.birim]} ${food.ad.toLocaleLowerCase("tr")} (${grams} g)`;
  }

  // Veriyi yükledikten sonra her tabağa hesaplanan değerleri ekler
  function enrichPlates(data) {
    setFoods(data.besinler);
    data.tarifler.forEach((plate) => {
      Object.assign(plate, totalsOf(plate.bilesenler));
      plate.tabak = plateShares(plate.bilesenler);
      plate.icerik = plate.bilesenler.map((component) => (foods[component.besin] || {}).ad || "");
      const proteinShare = (plate.protein * 4) / plate.kalori;
      if (plate.protein >= 20 && proteinShare >= 0.25 && !plate.etiketler.includes("yuksek-protein")) {
        plate.etiketler.push("yuksek-protein");
      }
    });
    return data;
  }

  // ---------- Kişiye göre ölçekleme ----------
  function slotForMeal(mealId) {
    return mealId === "tatli" ? "ara" : mealId;
  }

  function roundAmount(component, food, value) {
    if (component.birim === "adet" && component.besin === "yumurta") return Math.max(1, Math.round(value));
    if (component.birim !== "g") return Math.max(0.5, Math.round(value * 2) / 2);
    const step = value < 30 ? 1 : 5;
    return Math.max(step, roundTo(value, step));
  }

  // Tabağı öğün hedefine göre büyütür ya da küçültür. Sebzeler hiçbir zaman azaltılmaz.
  function scalePlate(plate, targetCalories) {
    const factor = Math.min(1.8, Math.max(0.6, targetCalories / plate.kalori));
    const components = plate.bilesenler.map((component) => {
      const food = foods[component.besin];
      const componentFactor = food && food.tur === "sebze" ? Math.max(1, factor) : factor;
      return { ...component, miktar: roundAmount(component, food, component.miktar * componentFactor) };
    });
    return { factor, components, totals: totalsOf(components), shares: plateShares(components) };
  }

  // Profil varsa tabağın kişiye göre hâlini, yoksa standart hâlini döndürür
  function personalize(plate, targets) {
    if (!targets) {
      return { personal: false, components: plate.bilesenler, totals: totalsOf(plate.bilesenler), shares: plate.tabak };
    }
    const target = targets.meals[slotForMeal(plate.ogun)];
    const scaled = scalePlate(plate, target.kalori);
    return { personal: true, target, ...scaled };
  }

  // Hedefe ne kadar uyduğuna göre puan (küçük olan daha iyi)
  function fitScore(totals, target) {
    const calorieGap = Math.abs(totals.kalori - target.kalori) / target.kalori;
    const proteinGap = Math.max(0, target.protein - totals.protein) / Math.max(target.protein, 1);
    const fiberGap = Math.max(0, target.lif - totals.lif) / Math.max(target.lif, 1);
    return calorieGap + proteinGap * 1.5 + fiberGap * 0.5;
  }

  // Her öğün bölmesi için hedefe en uygun tabağı seçer
  function recommendDay(plates, targets) {
    const slotMeals = { kahvalti: ["kahvalti"], ogle: ["ogle"], aksam: ["aksam"], ara: ["ara", "tatli"] };
    const day = {};
    Object.entries(slotMeals).forEach(([slot, meals]) => {
      const target = targets.meals[slot];
      let best = null;
      plates
        .filter((plate) => meals.includes(plate.ogun))
        .forEach((plate) => {
          const scaled = scalePlate(plate, target.kalori);
          const score = fitScore(scaled.totals, target);
          if (!best || score < best.score) best = { plate, score, ...scaled };
        });
      day[slot] = best;
    });
    return day;
  }

  Object.assign(app, {
    MEAL_SHARES,
    ACTIVITY_LEVELS,
    GOALS,
    getProfile,
    saveProfile,
    clearProfile,
    calculateTargets,
    currentTargets,
    calculateBmi,
    enrichPlates,
    describeComponent,
    componentInfo,
    analyzePlate,
    slotForMeal,
    scalePlate,
    personalize,
    recommendDay,
    totalsOf
  });
})(window.Tabakla);
