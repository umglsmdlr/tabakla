// Sitede kullanılan küçük çizgi simgeleri (öğünler, kart bilgileri, etiketler).
// Simgeler innerHTML kullanılmadan createElementNS ile SVG olarak oluşturulur.
window.Tabakla = window.Tabakla || {};

(function setupIcons(app) {
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Her simge 24x24 alanda çizilmiş yollardan oluşur. Şekil türü: p = path, c = circle
  const ICONS = {
    // Öğünler
    hepsi: [["c", { cx: 12, cy: 12, r: 9 }], ["c", { cx: 12, cy: 12, r: 5 }]],
    kahvalti: [
      ["p", { d: "M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" }],
      ["p", { d: "M16 11h1.5a2.5 2.5 0 0 1 0 5H16" }],
      ["p", { d: "M8 3c-.6.8-.6 1.7 0 2.5S8.6 7.2 8 8M12 3c-.6.8-.6 1.7 0 2.5s.6 1.7 0 2.5" }]
    ],
    ogle: [
      ["c", { cx: 12, cy: 12, r: 4 }],
      ["p", { d: "M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" }]
    ],
    aksam: [["p", { d: "M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z" }]],
    ara: [
      ["p", { d: "M12 8c-1.6-1.3-5-1.4-6.3 1.4-1.4 3 .2 7.6 2.6 9.6 1.3 1.1 2.4.6 3.7.1 1.3.5 2.4 1 3.7-.1 2.4-2 4-6.6 2.6-9.6C17 6.6 13.6 6.7 12 8z" }],
      ["p", { d: "M12 8c0-2 1-3.5 3-4.5" }]
    ],
    tatli: [
      ["p", { d: "M5 12h14l-1.6 8.2a1 1 0 0 1-1 .8H7.6a1 1 0 0 1-1-.8z" }],
      ["p", { d: "M5 12a7 7 0 0 1 14 0" }],
      ["c", { cx: 12, cy: 4, r: 1.5 }]
    ],
    // Kart bilgileri
    kalori: [["p", { d: "M12 3c1 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.5 1.3-4 2.5-5 .2 1.7 1 2.7 2 3 0-3-.5-5.5.5-8.5z" }]],
    protein: [
      ["p", { d: "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11" }]
    ],
    sure: [["c", { cx: 12, cy: 12, r: 8.5 }], ["p", { d: "M12 7.5V12l3 2" }]],
    // Etiketler
    vegan: [["p", { d: "M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" }], ["p", { d: "M5 19c3-4 6-7 10-10" }]],
    vejetaryen: [["p", { d: "M12 21v-8" }], ["p", { d: "M12 13c0-4 2.5-7 7-7 0 4.5-3 7-7 7z" }], ["p", { d: "M12 15c0-3-2-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z" }]],
    glutensiz: [["p", { d: "M12 21V9" }], ["p", { d: "M12 9c-2-1-3-2.6-3-4.5 2 .5 3 2 3 4.5zM12 9c2-1 3-2.6 3-4.5-2 .5-3 2-3 4.5zM12 14c-2-1-3-2.6-3-4.5 2 .5 3 2 3 4.5zM12 14c2-1 3-2.6 3-4.5-2 .5-3 2-3 4.5z" }], ["p", { d: "M4 4l16 16" }]],
    "yuksek-protein": [["p", { d: "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11" }]],
  };

  // Simgeyi süs olarak oluşturur (ekran okuyucular yanındaki metni okur)
  function icon(name, className = "icon") {
    const shapes = ICONS[name];
    if (!shapes) return null;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    shapes.forEach(([type, attrs]) => {
      const shape = document.createElementNS(SVG_NS, type === "c" ? "circle" : "path");
      Object.entries(attrs).forEach(([key, value]) => shape.setAttribute(key, value));
      svg.append(shape);
    });
    return svg;
  }

  // data-ogun taşıyan düğmelerin başına öğün simgesini ekler (bir kez)
  function decorateMealButtons(root = document) {
    root.querySelectorAll("[data-ogun]").forEach((button) => {
      if (button.dataset.iconed || !(button.matches("button, a"))) return;
      const svg = icon(button.dataset.ogun || "hepsi");
      if (!svg) return;
      button.prepend(svg);
      button.dataset.iconed = "true";
    });
  }

  Object.assign(app, { icon, decorateMealButtons });

  // Sayfada hazır duran öğün düğmeleri (ana sayfa sekmeleri, "Hepsi" çipi)
  decorateMealButtons();
})(window.Tabakla);
