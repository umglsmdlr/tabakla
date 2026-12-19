// Tabak çizimi: her tabak aynı beyaz tabak üzerinde çizilir, yalnızca içerik değişir.
// Her besin, gramajına göre tabakta bir dilim kaplar ve kendine özgü şekliyle çizilir.
// Fare ya da klavye ile bir besinin üzerine gelince adı ve besin değerleri gösterilir.
window.Tabakla = window.Tabakla || {};

(function setupPlateArt(app) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const WELL_RADIUS = 146; // tabağın iç çukurunun yarıçapı
  const TYPE_ORDER = ["sebze", "protein", "karb", "sut", "meyve", "yag"];

  // Besinlerin çizim tarifi: şekil türü, boyut ve renkler
  const ART = {
    yumurta: { kind: "egg", size: 21, colors: ["#f4b51d"] },
    avokado: { piece: 10, kind: "avocado", size: 20, colors: ["#a9c45a"] },
    "tam-bugday-ekmegi": { kind: "bread", size: 38, colors: ["#e4c088", "#9a6130"] },
    "cavdar-ekmegi": { kind: "bread", size: 38, colors: ["#9d6d49", "#5a3820"] },
    kasar: { kind: "slab", size: 26, colors: ["#f3cd62", "#d8a73a"] },
    "beyaz-peynir": { piece: 6, kind: "cube", size: 13, colors: ["#fcfaf2", "#d9d2bd"] },
    salatalik: { piece: 8, kind: "ring", size: 14, colors: ["#e6f0c6", "#3e7a34"], seeds: true },
    domates: { piece: 15, kind: "berry", size: 12, colors: ["#e2452f", "#b02a1b"], stem: true },
    "kirmizi-biber": { piece: 8, kind: "strip", size: 22, colors: ["#d63a2a"] },
    "mor-lahana": { piece: 4, kind: "strip", size: 17, colors: ["#7c3f8e"] },
    brokoli: { piece: 12, kind: "floret", size: 16, colors: ["#3f7d34"] },
    ispanak: { kind: "leaf", size: 17, colors: ["#3c7a37", "#2a5d27"], base: "#2f6a2c" },
    marul: { kind: "leaf", size: 22, colors: ["#8cc063", "#5f9a3f"], base: "#79b052" },
    turp: { piece: 6, kind: "ring", size: 11, colors: ["#fdf4f4", "#d6456b"] },
    havuc: { piece: 4, kind: "ring", size: 9, colors: ["#f39a3d", "#de7a1f"] },
    kabak: { piece: 12, kind: "noodle", size: 22, colors: ["#e4e8b0", "#7fa246"] },
    "taze-fasulye": { piece: 6, kind: "bean", size: 36, ratio: 0.18, colors: ["#5c9a3c", "#3f7a28"] },
    "kirmizi-sogan": { piece: 4, kind: "arc", size: 13, colors: ["#a3407a"] },
    misir: { piece: 0.4, kind: "berry", size: 4.5, colors: ["#f4c838", "#d9a21b"] },
    "domates-sosu": { kind: "blob", colors: ["#c8392b"] },
    elma: { piece: 12, kind: "wedge", size: 20, colors: ["#f6eecb", "#7fb23a"] },
    armut: { piece: 12, kind: "wedge", size: 20, colors: ["#f2ebc6", "#b5c44a"] },
    uzum: { piece: 5, kind: "berry", size: 7.5, colors: ["#a9ca5c", "#7c9f37"] },
    muz: { piece: 6, kind: "ring", size: 12, colors: ["#f8ebb4", "#e3c972"] },
    cilek: { piece: 12, kind: "strawberry", size: 17, colors: ["#d8283a"] },
    "yaban-mersini": { piece: 1.5, kind: "berry", size: 5.5, colors: ["#3e5191", "#26336a"] },
    ahududu: { piece: 4, kind: "berry", size: 6.5, colors: ["#e0456e", "#b42a50"] },
    bogurtlen: { piece: 5, kind: "berry", size: 6.5, colors: ["#3d2141", "#221026"] },
    portakal: { piece: 12, kind: "citrus", size: 17, colors: ["#f6a23a", "#fbd9a0"] },
    kivi: { piece: 10, kind: "kiwi", size: 14, colors: ["#7cb342"] },
    kiraz: { piece: 8, kind: "berry", size: 8, colors: ["#a3122a", "#6c0a1b"], stem: true },
    seftali: { piece: 15, kind: "wedge", size: 20, colors: ["#f8c46b", "#e46f37"] },
    kavun: { piece: 25, kind: "wedge", size: 25, colors: ["#f6b46a", "#cfe0a0"] },
    hurma: { kind: "nut", size: 12, colors: ["#5d3216", "#3c1f0b"] },
    ceviz: { piece: 4, kind: "walnut", size: 9, colors: ["#9b6b3c"] },
    badem: { piece: 1.2, kind: "nut", size: 7, colors: ["#c48c56", "#93633a"] },
    "kabak-cekirdegi": { piece: 0.25, kind: "nut", size: 4.5, colors: ["#5f8a3a", "#456f28"] },
    zeytinyagi: { kind: "drizzle", colors: ["#b8a536"] },
    "bitter-cikolata": { piece: 5, kind: "cube", size: 13, colors: ["#4a2a1a", "#2c180d"] },
    nohut: { piece: 0.7, kind: "berry", size: 6, colors: ["#e6c48a", "#c39b5e"] },
    mercimek: { kind: "grain", size: 2.6, colors: ["#6f5129", "#8a6a3a"], base: "#7d5e33" },
    edamame: { piece: 0.6, kind: "bean", size: 10, ratio: 0.65, colors: ["#8dc05a", "#6a9b3c"] },
    "tavuk-gogsu": { piece: 30, kind: "grilled", size: 34, colors: ["#e9c590", "#9a6533"] },
    somon: { piece: 35, kind: "salmon", size: 34, colors: ["#f0875a"] },
    dana: { piece: 20, kind: "grilled", size: 22, colors: ["#8a4b32", "#3f1f12"] },
    "tatli-patates": { piece: 8, kind: "cube", size: 11, colors: ["#f0913a", "#c96a1a"] },
    patates: { piece: 35, kind: "potato", size: 21, colors: ["#efd38a", "#b99a50"] },
    "pirinc-pilavi": { kind: "grain", size: 2.3, colors: ["#fbf7e8", "#e8dfc4"], base: "#f3ecd6", tint: "#f1c84a" },
    kinoa: { kind: "grain", size: 2, colors: ["#efdcae", "#c7a872"], base: "#e3cf9f" },
    granola: { piece: 2, kind: "cluster", size: 5, colors: ["#b5803e", "#80521f"] },
    yogurt: { kind: "blob", colors: ["#fbfaf4"] },
    "suzme-yogurt": { kind: "blob", colors: ["#f7f3e6"] },
    bal: { kind: "drizzle", colors: ["#e3a21f"] }
  };

  let plateCounter = 0;

  // ---------- Yardımcılar ----------
  function el(tag, attributes = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    children.forEach((child) => node.append(child));
    return node;
  }

  // Aynı tabak her çizimde aynı görünsün diye tohumlu rastgele sayı üreteci
  function seededRandom(text) {
    let seed = 2166136261;
    for (const char of text) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    return () => {
      seed = Math.imul(seed ^ (seed >>> 15), 2246822507);
      seed = Math.imul(seed ^ (seed >>> 13), 3266489909);
      seed ^= seed >>> 16;
      return (seed >>> 0) / 4294967296;
    };
  }

  function polar(radius, angle) {
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  }

  function wedgePath(start, end, radius) {
    const [x1, y1] = polar(radius, start);
    const [x2, y2] = polar(radius, end);
    const large = end - start > Math.PI ? 1 : 0;
    return `M0,0 L${x1.toFixed(1)},${y1.toFixed(1)} A${radius},${radius} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
  }

  function transform(x, y, rotation) {
    return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(rotation)})`;
  }

  // ---------- Tek tek besin parçaları ----------
  const DRAW = {
    egg(s) {
      return [
        el("ellipse", { rx: s, ry: s * 0.74, fill: "#fffdf6", stroke: "#e2dac4", "stroke-width": 1.5 }),
        el("circle", { cx: s * 0.08, r: s * 0.44, fill: "#f4b51d", stroke: "#e39a12", "stroke-width": 1.5 })
      ];
    },
    avocado(s) {
      return [
        el("ellipse", { rx: s * 1.15, ry: s * 0.42, fill: "#cfdc74", stroke: "#3c5e20", "stroke-width": 3 }),
        el("ellipse", { rx: s * 0.7, ry: s * 0.2, fill: "#e5ec9f", opacity: 0.7 })
      ];
    },
    bread(s, c) {
      return [
        el("rect", { x: -s * 0.8, y: -s * 0.7, width: s * 1.6, height: s * 1.4, rx: s * 0.45, fill: c[0], stroke: c[1], "stroke-width": 4 }),
        el("circle", { cx: -s * 0.2, cy: -s * 0.1, r: 1.6, fill: c[1], opacity: 0.4 }),
        el("circle", { cx: s * 0.25, cy: s * 0.2, r: 1.4, fill: c[1], opacity: 0.4 })
      ];
    },
    slab(s, c) {
      return [el("rect", { x: -s * 0.75, y: -s * 0.5, width: s * 1.5, height: s, rx: 2, fill: c[0], stroke: c[1], "stroke-width": 1.5 })];
    },
    cube(s, c) {
      return [
        el("rect", { x: -s / 2, y: -s / 2, width: s, height: s, rx: 2.5, fill: c[0], stroke: c[1], "stroke-width": 1.2 }),
        el("rect", { x: -s / 2 + 2, y: -s / 2 + 2, width: s * 0.35, height: s * 0.2, rx: 1, fill: "#ffffff", opacity: 0.35 })
      ];
    },
    ring(s, c, art) {
      const parts = [
        el("circle", { r: s, fill: c[0], stroke: c[1], "stroke-width": Math.max(1.5, s * 0.18) }),
        el("circle", { r: s * 0.45, fill: c[1], opacity: 0.12 })
      ];
      if (art.seeds) {
        for (let i = 0; i < 6; i += 1) {
          const [x, y] = polar(s * 0.42, (i / 6) * Math.PI * 2);
          parts.push(el("ellipse", { cx: x, cy: y, rx: 1.6, ry: 1, fill: "#b9c98a" }));
        }
      }
      return parts;
    },
    berry(s, c, art) {
      const parts = [
        el("circle", { r: s, fill: c[0], stroke: c[1], "stroke-width": 1 }),
        el("circle", { cx: -s * 0.35, cy: -s * 0.35, r: s * 0.26, fill: "#ffffff", opacity: 0.45 })
      ];
      if (art.stem) parts.push(el("path", { d: `M0,${-s * 0.8} l2,-3`, stroke: "#3f7a28", "stroke-width": 1.6, "stroke-linecap": "round" }));
      return parts;
    },
    strip(s, c) {
      return [el("rect", { x: -s, y: -s * 0.14, width: s * 2, height: s * 0.28, rx: s * 0.14, fill: c[0] })];
    },
    noodle(s, c) {
      const d = `M${-s},0 q${s / 4},${-s / 4} ${s / 2},0 t${s / 2},0 t${s / 2},0 t${s / 2},0`;
      return [
        el("path", { d, fill: "none", stroke: c[1], "stroke-width": 4.5, "stroke-linecap": "round" }),
        el("path", { d, fill: "none", stroke: c[0], "stroke-width": 2.8, "stroke-linecap": "round" })
      ];
    },
    floret(s) {
      const parts = [el("rect", { x: -s * 0.15, y: 0, width: s * 0.3, height: s * 0.8, rx: 2, fill: "#9cc46a" })];
      [[-0.38, -0.1], [0.38, -0.1], [0, -0.45], [-0.18, 0.2], [0.2, 0.2]].forEach(([x, y]) => {
        parts.push(el("circle", { cx: x * s, cy: y * s, r: s * 0.38, fill: "#2f6b2a" }));
        parts.push(el("circle", { cx: x * s - 1.5, cy: y * s - 1.5, r: s * 0.14, fill: "#4f8f3c" }));
      });
      return parts;
    },
    leaf(s, c) {
      return [
        el("ellipse", { rx: s, ry: s * 0.55, fill: c[0] }),
        el("path", { d: `M${-s * 0.9},0 Q0,${-s * 0.1} ${s * 0.9},0`, fill: "none", stroke: c[1], "stroke-width": 1.2 })
      ];
    },
    bean(s, c, art) {
      const height = s * (art.ratio || 0.25);
      return [el("rect", { x: -s / 2, y: -height / 2, width: s, height, rx: height / 2, fill: c[0], stroke: c[1], "stroke-width": 1 })];
    },
    arc(s, c) {
      return [el("path", { d: `M${-s},0 A${s},${s} 0 0 1 ${s},0`, fill: "none", stroke: c[0], "stroke-width": 3, "stroke-linecap": "round" })];
    },
    wedge(s, c) {
      return [
        el("path", { d: `M${-s},0 A${s},${s * 0.5} 0 0 0 ${s},0 Z`, fill: c[0] }),
        el("path", { d: `M${-s},0 A${s},${s * 0.5} 0 0 0 ${s},0`, fill: "none", stroke: c[1], "stroke-width": 3.5, "stroke-linecap": "round" })
      ];
    },
    strawberry(s) {
      const parts = [
        el("path", {
          d: `M0,${-s * 0.55} C${s * 0.95},${-s * 0.65} ${s * 0.65},${s * 0.45} 0,${s * 0.9} C${-s * 0.65},${s * 0.45} ${-s * 0.95},${-s * 0.65} 0,${-s * 0.55} Z`,
          fill: "#d8283a",
          stroke: "#a81c2b",
          "stroke-width": 1
        }),
        el("path", { d: `M${-s * 0.45},${-s * 0.6} L0,${-s * 0.35} L${s * 0.45},${-s * 0.6} L0,${-s * 0.8} Z`, fill: "#3f8a2e" })
      ];
      [[-0.25, -0.05], [0.25, -0.05], [0, 0.25], [-0.2, 0.45], [0.2, 0.45]].forEach(([x, y]) => {
        parts.push(el("ellipse", { cx: x * s, cy: y * s, rx: 0.9, ry: 1.3, fill: "#f6e27a" }));
      });
      return parts;
    },
    citrus(s, c) {
      const parts = [el("circle", { r: s, fill: c[0], stroke: c[1], "stroke-width": 2.2 })];
      for (let i = 0; i < 8; i += 1) {
        const [x, y] = polar(s * 0.85, (i / 8) * Math.PI * 2);
        parts.push(el("line", { x1: 0, y1: 0, x2: x, y2: y, stroke: c[1], "stroke-width": 1 }));
      }
      return parts;
    },
    kiwi(s) {
      const parts = [
        el("circle", { r: s, fill: "#7cb342", stroke: "#6b4b2a", "stroke-width": 2 }),
        el("circle", { r: s * 0.32, fill: "#eef0c8" })
      ];
      for (let i = 0; i < 10; i += 1) {
        const [x, y] = polar(s * 0.55, (i / 10) * Math.PI * 2);
        parts.push(el("ellipse", { cx: x, cy: y, rx: 1.1, ry: 0.7, fill: "#1e1a14" }));
      }
      return parts;
    },
    nut(s, c) {
      return [
        el("ellipse", { rx: s, ry: s * 0.6, fill: c[0], stroke: c[1], "stroke-width": 1 }),
        el("path", { d: `M${-s * 0.6},0 L${s * 0.6},0`, stroke: c[1], "stroke-width": 0.8, opacity: 0.6 })
      ];
    },
    walnut(s) {
      return [
        el("circle", { cx: -s * 0.4, r: s * 0.62, fill: "#9b6b3c", stroke: "#6b4423", "stroke-width": 1 }),
        el("circle", { cx: s * 0.4, r: s * 0.62, fill: "#a87545", stroke: "#6b4423", "stroke-width": 1 }),
        el("path", { d: `M${-s * 0.8},0 q${s * 0.4},${-s * 0.4} ${s * 0.8},0 t${s * 0.8},0`, fill: "none", stroke: "#6b4423", "stroke-width": 1 })
      ];
    },
    grilled(s, c) {
      const parts = [el("rect", { x: -s * 0.75, y: -s * 0.38, width: s * 1.5, height: s * 0.76, rx: s * 0.25, fill: c[0], stroke: c[1], "stroke-width": 1 })];
      for (let i = -1; i <= 1; i += 1) {
        parts.push(el("line", { x1: i * s * 0.4 - s * 0.15, y1: -s * 0.3, x2: i * s * 0.4 + s * 0.15, y2: s * 0.3, stroke: c[1], "stroke-width": 2.6, opacity: 0.75, "stroke-linecap": "round" }));
      }
      return parts;
    },
    salmon(s) {
      const parts = [el("rect", { x: -s * 0.8, y: -s * 0.5, width: s * 1.6, height: s, rx: s * 0.2, fill: "#f0875a", stroke: "#c25f37", "stroke-width": 1.5 })];
      for (let i = -2; i <= 2; i += 1) {
        parts.push(el("path", { d: `M${i * s * 0.28},${-s * 0.45} q${s * 0.12},${s * 0.45} 0,${s * 0.9}`, fill: "none", stroke: "#fde1cf", "stroke-width": 1.6 }));
      }
      parts.push(el("rect", { x: -s * 0.8, y: s * 0.38, width: s * 1.6, height: s * 0.12, rx: 2, fill: "#7b6f6a" }));
      return parts;
    },
    potato(s, c) {
      return [
        el("ellipse", { rx: s, ry: s * 0.8, fill: c[0], stroke: c[1], "stroke-width": 1.5 }),
        el("circle", { cx: -s * 0.3, cy: -s * 0.2, r: 1.2, fill: c[1] }),
        el("circle", { cx: s * 0.35, cy: s * 0.15, r: 1, fill: c[1] })
      ];
    },
    cluster(s, c) {
      return [
        el("circle", { cx: -s * 0.4, r: s * 0.6, fill: c[0] }),
        el("circle", { cx: s * 0.4, cy: s * 0.2, r: s * 0.55, fill: c[1] }),
        el("circle", { cy: -s * 0.4, r: s * 0.5, fill: c[0] })
      ];
    }
  };

  // ---------- Dilime parça yerleştirme ----------
  // Bir dilimin içine, birbirinin üstüne fazla binmeden parçalar dağıtır
  function scatter(random, start, end, size, count, spacing, minRadius) {
    const points = [];
    const maxRadius = WELL_RADIUS - size * 0.6;
    let tries = 0;
    while (points.length < count && tries < count * 60) {
      tries += 1;
      const radius = Math.sqrt(random()) * maxRadius;
      if (radius < minRadius) continue;
      const pad = Math.min((size * 0.7) / radius, (end - start) / 2.2);
      const angle = start + pad + random() * (end - start - pad * 2);
      const [x, y] = polar(radius, angle);
      const relaxed = tries > count * 40; // yer kalmadıysa hafifçe üst üste binebilir
      const minDistance = size * spacing * (relaxed ? 0.55 : 1);
      if (points.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= minDistance ** 2)) {
        points.push({ x, y, angle });
      }
    }
    return points;
  }

  // Parça sayısı: sayılabilenlerde gerçek adet, diğerlerinde gram ÷ bir parçanın ağırlığı.
  // Dilime sığmayacak kadar çoksa dilimin alabileceği kadar çizilir.
  function itemCount(art, info, start, end) {
    if (info.birim === "adet" && info.besin === "yumurta") return Math.round(info.miktar * 2); // ikiye kesilmiş
    if (info.birim === "adet" || info.birim === "dilim") return Math.max(1, Math.round(info.miktar));
    const area = 0.5 * (end - start) * WELL_RADIUS * WELL_RADIUS;
    const fits = Math.max(2, Math.round((area / (Math.PI * art.size * art.size)) * 0.55));
    const byWeight = art.piece ? Math.max(1, Math.round(info.gram / art.piece)) : fits;
    return Math.min(byWeight, fits, 48);
  }

  function drawFood(group, info, start, end, random) {
    const art = ART[info.besin] || { kind: "berry", size: 8, colors: ["#bbb", "#999"] };
    const colors = art.colors || [];

    if (art.kind === "drizzle") return; // sos ve yağlar ayrıca çizilir

    // Dilimin zemini: dolgu türlerinde tam renk, diğerlerinde hafif renk
    const fillKinds = ["grain", "blob", "leaf"];
    const baseColor = art.base || colors[0];
    group.append(el("path", {
      d: wedgePath(start, end, WELL_RADIUS),
      class: "food-area",
      fill: baseColor,
      "fill-opacity": fillKinds.includes(art.kind) ? 1 : 0.16
    }));

    if (art.kind === "blob") {
      // Yoğurt ve sos: dilim içinde kaşıkla bırakılmış kıvrımlar
      for (let i = 0; i < 4; i += 1) {
        const middle = start + ((i + 0.5) / 4) * (end - start);
        const [x, y] = polar(WELL_RADIUS * (0.35 + random() * 0.45), middle);
        group.append(el("path", {
          d: `M${(x - 10).toFixed(1)},${y.toFixed(1)} q5,-6 10,0 t10,0`,
          fill: "none",
          stroke: "#ffffff",
          "stroke-width": 2,
          opacity: 0.5,
          "stroke-linecap": "round"
        }));
      }
      return;
    }

    if (art.kind === "grain") {
      const area = 0.5 * (end - start) * WELL_RADIUS * WELL_RADIUS;
      const count = Math.min(320, Math.round(area / 40));
      for (let i = 0; i < count; i += 1) {
        const radius = Math.sqrt(random()) * (WELL_RADIUS - 3);
        if (radius < 6) continue;
        const angle = start + random() * (end - start);
        const [x, y] = polar(radius, angle);
        const color = art.tint && random() < 0.08 ? art.tint : colors[random() < 0.5 ? 0 : 1];
        group.append(el("ellipse", {
          rx: art.size, ry: art.size * 0.55, fill: color,
          transform: transform(x, y, random() * 180)
        }));
      }
      return;
    }

    const count = itemCount(art, info, start, end);
    const spacing = art.kind === "leaf" ? 0.9 : art.kind === "strip" || art.kind === "noodle" ? 0.7 : 1.5;
    const points = scatter(random, start, end, art.size, count, spacing, Math.min(art.size * 0.9, 30));
    const draw = DRAW[art.kind] || DRAW.berry;
    points.forEach((point) => {
      const rotation = ["egg", "slab", "grilled", "salmon", "bread"].includes(art.kind)
        ? (point.angle * 180) / Math.PI + 90 + (random() - 0.5) * 30
        : random() * 360;
      group.append(el("g", { transform: transform(point.x, point.y, rotation) }, draw(art.size, colors, art)));
    });
  }

  function drawDrizzle(group, info, index) {
    const art = ART[info.besin];
    const offset = index * 22 - 30;
    const d = `M-70,${offset} q17.5,-20 35,0 t35,0 t35,0 t35,0`;
    group.append(el("path", { d, fill: "none", stroke: "transparent", "stroke-width": 14, class: "food-area" }));
    group.append(el("path", { d, fill: "none", stroke: art.colors[0], "stroke-width": 3.5, opacity: 0.85, "stroke-linecap": "round" }));
  }

  // ---------- İpucu (tooltip) ----------
  function formatNumber(value) {
    return (Math.round(value * 10) / 10).toLocaleString("tr-TR");
  }

  function fillTooltip(tooltip, info) {
    const title = document.createElement("strong");
    title.textContent = info.ad;
    const amount = document.createElement("span");
    amount.textContent = `${Math.round(info.gram)} g · ${Math.round(info.kalori)} kcal`;
    const macros = document.createElement("span");
    macros.className = "tip-macros";
    macros.textContent = `P ${formatNumber(info.protein)} g · K ${formatNumber(info.karbonhidrat)} g · Y ${formatNumber(info.yag)} g · Lif ${formatNumber(info.lif)} g`;
    tooltip.replaceChildren(title, amount, macros);
  }

  // Tabağı ve kenarındaki listeyi aynı besin üzerinde vurgular
  function setActive(stage, foodId) {
    const svg = stage.querySelector("svg");
    svg.classList.toggle("is-hovering", Boolean(foodId));
    svg.querySelectorAll(".food").forEach((group) => {
      group.classList.toggle("is-active", group.dataset.food === foodId);
    });
    stage.dispatchEvent(new CustomEvent("tabakla:besin", { detail: { food: foodId }, bubbles: true }));
  }

  function attachTooltip(stage, infoById) {
    const tooltip = document.createElement("div");
    tooltip.className = "plate-tip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.hidden = true;
    stage.append(tooltip);

    function show(group, clientX, clientY) {
      const info = infoById.get(group.dataset.food);
      if (!info) return;
      fillTooltip(tooltip, info);
      tooltip.hidden = false;
      const box = stage.getBoundingClientRect();
      let x = clientX - box.left;
      let y = clientY - box.top;
      if (clientX === undefined) {
        const groupBox = group.getBoundingClientRect();
        x = groupBox.left + groupBox.width / 2 - box.left;
        y = groupBox.top + groupBox.height / 2 - box.top;
      }
      tooltip.style.left = `${Math.min(Math.max(x, 70), box.width - 70)}px`;
      tooltip.style.top = `${y}px`;
      tooltip.classList.toggle("is-below", y < 70);
      setActive(stage, group.dataset.food);
    }

    function hide() {
      tooltip.hidden = true;
      setActive(stage, null);
    }

    // Farede üzerine gelince, dokunmatik ekranda dokununca gösterilir
    stage.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const group = event.target.closest(".food");
      if (group) show(group, event.clientX, event.clientY);
      else hide();
    });
    stage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      const group = event.target.closest(".food");
      if (group) show(group, event.clientX, event.clientY);
      else hide();
    });
    stage.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") hide();
    });
    stage.addEventListener("focusin", (event) => {
      const group = event.target.closest(".food");
      if (group) show(group);
    });
    stage.addEventListener("focusout", hide);

    // Dışarıdan (ör. besin listesinden) vurgulama
    stage.highlightFood = (foodId) => {
      const group = foodId ? stage.querySelector(`.food[data-food="${foodId}"]`) : null;
      if (group) show(group);
      else hide();
    };
  }

  // ---------- Ana fonksiyon ----------
  // components: tabağın bileşenleri (besin, miktar, birim)
  // options.label: erişilebilir ad, options.interactive: ipucu ve odaklanma
  function createPlateArt(components, options = {}) {
    plateCounter += 1;
    const clipId = `tabak-kesit-${plateCounter}`;
    const infos = components.map((component) => app.componentInfo(component)).filter(Boolean);
    const solids = infos.filter((info) => (ART[info.besin] || {}).kind !== "drizzle");
    const drizzles = infos.filter((info) => (ART[info.besin] || {}).kind === "drizzle");

    // Dilim açıları: gramaja göre, küçük besinler de görünsün diye en az %7
    solids.sort((a, b) => TYPE_ORDER.indexOf(a.tur) - TYPE_ORDER.indexOf(b.tur) || b.gram - a.gram);
    const totalGrams = solids.reduce((sum, info) => sum + info.gram, 0) || 1;
    solids.forEach((info) => {
      info.share = info.gram / totalGrams;
    });
    const weights = solids.map((info) => Math.max(info.share, 0.07));
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0);

    const label = options.label || "Tabak";
    const names = infos.map((info) => info.ad.toLocaleLowerCase("tr")).join(", ");
    const svg = el("svg", {
      viewBox: "-200 -200 400 400",
      class: "plate-art",
      role: "img",
      "aria-label": `${label}: ${names}`
    });

    // Tabak: gölge, kenar ve iç çukur
    svg.append(
      el("defs", {}, [el("clipPath", { id: clipId }, [el("circle", { r: WELL_RADIUS })])]),
      el("ellipse", { cy: 8, rx: 192, ry: 190, fill: "#000000", opacity: 0.08 }),
      el("circle", { r: 190, fill: "#fdfcf8", stroke: "#e4ded0", "stroke-width": 2 }),
      el("circle", { r: 168, fill: "none", stroke: "#efeadf", "stroke-width": 1.5 }),
      el("circle", { r: WELL_RADIUS + 4, fill: "#f6f3ec", stroke: "#e9e3d6", "stroke-width": 3 })
    );

    const foods = el("g", { "clip-path": `url(#${clipId})` });
    let angle = Math.PI / 2; // alttan başla, sebzeler sol yarıya gelsin
    solids.forEach((info, index) => {
      const sweep = (weights[index] / weightSum) * Math.PI * 2;
      const group = el("g", { class: "food", "data-food": info.besin });
      if (options.interactive !== false) {
        group.setAttribute("tabindex", "0");
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", `${info.ad}: ${Math.round(info.gram)} gram, ${Math.round(info.kalori)} kalori`);
      }
      drawFood(group, info, angle, angle + sweep, seededRandom(`${info.besin}-${index}-${solids.length}`));
      foods.append(group);
      angle += sweep;
    });
    drizzles.forEach((info, index) => {
      const group = el("g", { class: "food", "data-food": info.besin });
      if (options.interactive !== false) {
        group.setAttribute("tabindex", "0");
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", `${info.ad}: ${Math.round(info.gram)} gram, ${Math.round(info.kalori)} kalori`);
      }
      drawDrizzle(group, info, index);
      foods.append(group);
    });
    svg.append(foods);
    // Çukurun iç gölgesi, besinleri tabağa oturtur
    svg.append(el("circle", { r: WELL_RADIUS, fill: "none", stroke: "#000000", "stroke-opacity": 0.06, "stroke-width": 4 }));

    const stage = document.createElement("div");
    stage.className = `plate-stage${options.className ? ` ${options.className}` : ""}`;
    stage.append(svg);
    if (options.interactive !== false) {
      attachTooltip(stage, new Map(infos.map((info) => [info.besin, info])));
    }
    return stage;
  }

  function foodColor(foodId) {
    const art = ART[foodId];
    return art ? art.base || art.colors[0] : "#cccccc";
  }

  Object.assign(app, { createPlateArt, foodColor });
})(window.Tabakla);
