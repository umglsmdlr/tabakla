// Sitede kullanılan küçük, iki tonlu çizgi simgeleri (öğünler, kart bilgileri, etiketler).
// Simgeler innerHTML kullanılmadan createElementNS ile SVG olarak oluşturulur.
window.Tabakla = window.Tabakla || {};

(function setupIcons(app) {
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Her simge 24x24 alanda çizilir. Şekil türü: p = path, c = circle.
  // "dolgu: true" olan şekiller, çizgi renginin açık bir tonuyla içten boyanır.
  const ICONS = {
    // Öğünler
    hepsi: [
      ["c", { cx: 12, cy: 12, r: 8.5 }, true],
      ["c", { cx: 12, cy: 12, r: 4.5 }]
    ],
    kahvalti: [
      ["p", { d: "M5 11h11v3.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5z" }, true],
      ["p", { d: "M16 12.5h1.2a2.2 2.2 0 0 1 0 4.4h-1.6" }],
      ["p", { d: "M3.5 21.5h14" }],
      ["p", { d: "M9 4.5c-.7.9.7 1.6 0 2.5M12.5 4.5c-.7.9.7 1.6 0 2.5" }]
    ],
    ogle: [
      ["c", { cx: 12, cy: 12, r: 3.8 }, true],
      ["p", { d: "M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" }]
    ],
    aksam: [
      ["p", { d: "M18.5 14.6A7.5 7.5 0 1 1 9.4 5.5a6 6 0 0 0 9.1 9.1z" }, true],
      ["p", { d: "M17.5 3.5v3M16 5h3" }]
    ],
    ara: [
      ["p", { d: "M12 8.2c-1.5-1.2-4.6-1.3-5.8 1.3-1.3 2.8.2 7 2.4 8.9 1.2 1 2.2.6 3.4.1 1.2.5 2.2.9 3.4-.1 2.2-1.9 3.7-6.1 2.4-8.9-1.2-2.6-4.3-2.5-5.8-1.3z" }, true],
      ["p", { d: "M12 8.2V6" }],
      ["p", { d: "M12 6.2c.4-1.6 1.7-2.5 3.4-2.5-.3 1.6-1.6 2.6-3.4 2.5z" }, true]
    ],
    tatli: [
      ["p", { d: "M6.5 13h11l-1.3 6.2a1 1 0 0 1-1 .8H8.8a1 1 0 0 1-1-.8z" }, true],
      ["p", { d: "M10.2 13l.4 7M13.8 13l-.4 7" }],
      ["p", { d: "M6.2 13a2 2 0 0 1 .3-3.6A3.6 3.6 0 0 1 12 6.4a3.6 3.6 0 0 1 5.5 3 2 2 0 0 1 .3 3.6" }],
      ["c", { cx: 12, cy: 4.6, r: 1.1 }, true]
    ],
    // Tüm tabaklar: çatal, tabak ve bıçak
    tumu: [
      ["c", { cx: 12, cy: 12, r: 6 }, true],
      ["c", { cx: 12, cy: 12, r: 3.2 }],
      ["p", { d: "M2.6 4.5v3.2a.9.9 0 0 0 1.8 0V4.5M3.5 4.5v3.4M3.5 8.6v10.9" }],
      ["p", { d: "M20.5 19.5V4.5c-1.2.7-1.9 2.4-1.9 4.3v3h1.9" }]
    ],
    // Kart bilgileri
    kalori: [
      ["p", { d: "M12 3c.9 3.2 5 5.2 5 10.2a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.4-4.9.2 1.6.9 2.6 1.9 2.9 0-2.9-.4-5.2.7-8.2z" }, true],
      ["p", { d: "M12 18.2a1.9 1.9 0 0 1-1.9-1.9c0-1.2.9-1.9 1.9-3 1 1.1 1.9 1.8 1.9 3a1.9 1.9 0 0 1-1.9 1.9z" }]
    ],
    protein: [
      ["p", { d: "M7 8.5v7M17 8.5v7M4.5 10.5v3M19.5 10.5v3M7 12h10" }]
    ],
    sure: [
      ["c", { cx: 12, cy: 12.5, r: 8 }, true],
      ["p", { d: "M12 8.5v4l2.6 1.6M10 2.5h4" }]
    ],
    // Etiketler
    vegan: [
      ["p", { d: "M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" }, true],
      ["p", { d: "M5 19c3-4 6-7 10-10" }]
    ],
    vejetaryen: [
      ["p", { d: "M12 21v-8" }],
      ["p", { d: "M12 13c0-4 2.5-7 7-7 0 4.5-3 7-7 7z" }, true],
      ["p", { d: "M12 15.5c0-3-2-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z" }, true]
    ],
    glutensiz: [
      ["p", { d: "M12 21V9" }],
      ["p", { d: "M12 9c-2-1-3-2.6-3-4.5 2 .5 3 2 3 4.5zM12 9c2-1 3-2.6 3-4.5-2 .5-3 2-3 4.5zM12 14c-2-1-3-2.6-3-4.5 2 .5 3 2 3 4.5zM12 14c2-1 3-2.6 3-4.5-2 .5-3 2-3 4.5z" }, true],
      ["p", { d: "M4 4l16 16" }]
    ],
    "yuksek-protein": [
      ["p", { d: "M7 8.5v7M17 8.5v7M4.5 10.5v3M19.5 10.5v3M7 12h10" }]
    ]
  };

  // Simgeyi süs olarak oluşturur (ekran okuyucular yanındaki metni okur).
  // Boyut ve renk SVG'nin kendisinde de verilir; stil dosyası geç yüklense bile
  // simge yazı boyutunda ve çizgi olarak görünür.
  function icon(name, className = "icon") {
    const shapes = ICONS[name];
    if (!shapes) return null;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "1em");
    svg.setAttribute("height", "1em");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    shapes.forEach(([type, attrs, tinted]) => {
      const shape = document.createElementNS(SVG_NS, type === "c" ? "circle" : "path");
      Object.entries(attrs).forEach(([key, value]) => shape.setAttribute(key, value));
      if (tinted) {
        shape.setAttribute("fill", "currentColor");
        shape.setAttribute("fill-opacity", "0.16");
      }
      svg.append(shape);
    });
    return svg;
  }

  // data-ogun taşıyan düğmelerin başına öğün simgesini ekler (bir kez)
  function decorateMealButtons(root = document) {
    root.querySelectorAll("[data-ogun]").forEach((button) => {
      if (button.dataset.iconed || !button.matches("button, a")) return;
      const svg = icon(button.dataset.ogun || "hepsi");
      if (!svg) return;
      button.prepend(svg);
      button.dataset.iconed = "true";
    });
  }

  // data-icon="tumu" gibi işaretlenmiş bağlantılara simge ekler
  function decorateIconLinks(root = document) {
    root.querySelectorAll("[data-icon]").forEach((element) => {
      if (element.dataset.iconed) return;
      const svg = icon(element.dataset.icon);
      if (!svg) return;
      element.prepend(svg);
      element.dataset.iconed = "true";
    });
  }

  Object.assign(app, { icon, decorateMealButtons });

  // Sayfada hazır duran öğeler (ana sayfa sekmeleri, "Hepsi" çipi, bağlantılar)
  decorateMealButtons();
  decorateIconLinks();
})(window.Tabakla);
