// Team-Karte: eine zoombare Weltkarte (Equal-Earth-Projektion), Start auf Europa.
// Computer: Mausrad zoomt stufenlos (zur Mausposition), Ziehen verschiebt.
//           Ganz heraus- bzw. hineingezoomt scrollt die Seite normal weiter.
// Handy:    Umschalter Europa/Welt (und Zwei-Finger-Geste).
(() => {
  // Umrechnung lon/lat -> Kartenkoordinaten von assets/team/world-map.svg (siehe README)
  const GEO = { W: 1012, H: 443, X0: -2.7066299836960748, Y0: -1.3067131388872926, S: 184.73156767339816, PAD: 6 };
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  function proj(lon, lat) {
    const lam = lon * Math.PI / 180, th = Math.asin(M * Math.sin(lat * Math.PI / 180));
    const t2 = th * th, t6 = t2 * t2 * t2;
    const x = lam * Math.cos(th) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
    const y = -th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
    return [(x - GEO.X0) * GEO.S + GEO.PAD, (y - GEO.Y0) * GEO.S + GEO.PAD];
  }

  // Orte (lon, lat)
  const SPOTS = { pl: [19.5, 52], se: [16, 62.5], bg: [25.2, 42.7], uk: [-2, 53], us: [-95, 37], ca: [-112, 61], au: [134, -25], nz: [172.5, -41.5] };
  const EUROPE = new Set(["pl", "se", "bg", "uk"]);
  const HQ = proj(13.4, 52.5);
  const SOON = { fr: [2.5, 46.6], no: [8.6, 61.2] };
  // Ausschnitte
  const boxOf = (pts) => {
    const p = pts.map(([lo, la]) => proj(lo, la));
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const EU_BOX = boxOf([[-10, 50], [-6, 36], [30, 36], [32, 52], [24, 69], [5, 62]]);
  const WORLD_BOX = [0, 0, GEO.W, GEO.H];

  let el, stage, land, arcs, marks, more, cfg = null;
  let view = null;           // { cx, cy, k } – Mitte in Kartenkoordinaten, k = Zoom relativ zur Weltansicht
  let size = { w: 0, h: 0 }, sWorld = 1, kEurope = 4;
  let anim = 0;
  const touchOnly = matchMedia("(hover: none)").matches;

  const clampK = (k) => Math.min(kEurope * 1.8, Math.max(1, k));
  function fit([x0, y0, x1, y1], pad = 0.92) {
    const s = Math.min(size.w / (x1 - x0), size.h / (y1 - y0)) * pad;
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k: s / sWorld };
  }
  function clampView(v) {
    const k = clampK(v.k), s = k * sWorld;
    const halfW = size.w / 2 / s, halfH = size.h / 2 / s;
    const cx = GEO.W <= 2 * halfW ? GEO.W / 2 : Math.min(GEO.W - halfW, Math.max(halfW, v.cx));
    const cy = GEO.H <= 2 * halfH ? GEO.H / 2 : Math.min(GEO.H - halfH, Math.max(halfH, v.cy));
    return { cx, cy, k };
  }
  function measure() {
    const r = el.getBoundingClientRect();
    size = { w: r.width, h: r.height };
    sWorld = Math.min(size.w / GEO.W, size.h / GEO.H);
    kEurope = fit(EU_BOX).k;
  }

  // Bildschirmposition eines Kartenpunkts
  const toScreen = ([x, y]) => {
    const s = view.k * sWorld;
    return [size.w / 2 + (x - view.cx) * s, size.h / 2 + (y - view.cy) * s];
  };

  function draw() {
    if (!view || !cfg) return;
    const s = view.k * sWorld;
    land.setAttribute("transform", `translate(${size.w / 2 - view.cx * s} ${size.h / 2 - view.cy * s}) scale(${s})`);
    const detail = view.k >= kEurope * 0.68;  // Europa nah genug: Fotos statt Punkte
    const europeView = view.k >= kEurope * 0.7;
    el.classList.toggle("detail", detail);
    el.classList.toggle("close", view.k >= kEurope * 0.85);
    for (const b of el.querySelectorAll(".zoom [data-view]")) {
      const on = (b.dataset.view === "eu") === europeView;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    }
    more.hidden = !europeView;

    const [hx, hy] = toScreen(HQ);
    for (const m of marks.children) {
      const p = m.dataset.c ? SPOTS[m.dataset.c] : m.dataset.soon ? SOON[m.dataset.soon] : null;
      const [x, y] = p ? toScreen(proj(...p)) : [hx, hy];
      m.style.left = x + "px";
      m.style.top = y + "px";
      if (m.classList.contains("pin")) m.classList.toggle("flip", x > size.w * 0.66);
    }
    // Bögen vom Hauptsitz zu jedem Land
    arcs.setAttribute("viewBox", `0 0 ${size.w} ${size.h}`);
    arcs.innerHTML = Object.keys(SPOTS).filter((c) => detail || !EUROPE.has(c)).map((c) => {
      const [x, y] = toScreen(proj(...SPOTS[c]));
      const d = Math.hypot(hx - x, hy - y);
      const lift = EUROPE.has(c) ? 0.28 : 0.22;
      return `<path class="${c === cfg.country ? "on" : ""}" d="M${x},${y} Q${(x + hx) / 2},${Math.min(y, hy) - d * lift} ${hx},${hy}"/>`;
    }).join("");
  }

  function setView(v) { view = clampView(v); draw(); }

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function animateTo(target, ms = 900) {
    cancelAnimationFrame(anim);
    const from = view, to = clampView(target);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setView(to);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = ease(t);
      view = {
        cx: from.cx + (to.cx - from.cx) * e,
        cy: from.cy + (to.cy - from.cy) * e,
        k: Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e),
      };
      draw();
      if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  const showEurope = () => animateTo(fit(EU_BOX));
  const showWorld = () => animateTo(fit(WORLD_BOX, 0.98));

  // Mausrad: zur Mausposition zoomen; an den Grenzen scrollt die Seite weiter
  function onWheel(e) {
    const r = el.getBoundingClientRect();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    const k2 = clampK(view.k * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0022)));
    if (Math.abs(k2 - view.k) < 1e-6) return; // schon ganz drin/draußen: Seite scrollen lassen
    e.preventDefault();
    cancelAnimationFrame(anim);
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const s = view.k * sWorld, s2 = k2 * sWorld;
    const ux = view.cx + (px - size.w / 2) / s, uy = view.cy + (py - size.h / 2) / s;
    setView({ cx: ux - (px - size.w / 2) / s2, cy: uy - (py - size.h / 2) / s2, k: k2 });
  }

  // Ziehen mit der Maus verschiebt die Karte
  function onPointerDown(e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return;
    cancelAnimationFrame(anim);
    const start = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy };
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    const move = (ev) => {
      const s = view.k * sWorld;
      setView({ cx: start.cx - (ev.clientX - start.x) / s, cy: start.cy - (ev.clientY - start.y) / s, k: view.k });
    };
    const up = () => {
      el.classList.remove("dragging");
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  // Handy: Zwei-Finger-Geste wechselt zwischen Europa und Welt
  function bindPinch() {
    let d0 = 0;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    el.addEventListener("touchstart", (e) => { d0 = e.touches.length === 2 ? dist(e.touches) : 0; }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (!d0 || e.touches.length !== 2) return;
      e.preventDefault();
      const r = dist(e.touches) / d0;
      if (r < 0.8) { showWorld(); d0 = 0; }
      if (r > 1.25) { showEurope(); d0 = 0; }
    }, { passive: false });
    el.addEventListener("gesturestart", (e) => e.preventDefault());
    el.addEventListener("gesturechange", (e) => {
      e.preventDefault();
      if (e.scale < 0.8) showWorld();
      if (e.scale > 1.25) showEurope();
    });
  }

  async function loadLand() {
    const txt = await (await fetch("assets/team/world-map.svg")).text();
    const doc = new DOMParser().parseFromString(txt, "image/svg+xml");
    for (const n of doc.documentElement.children) land.appendChild(document.importNode(n, true));
    el.classList.add("ready");
  }

  window.TeamMap = {
    init(root) {
      el = root;
      stage = el.querySelector(".stage");
      land = el.querySelector("#land");
      arcs = el.querySelector("#arcs");
      marks = el.querySelector("#marks");
      more = el.querySelector("#toWorld");
      el.classList.toggle("touch", touchOnly);
      loadLand().catch(() => {});
      // Start: Europa (sobald die Karte eine Größe hat)
      new ResizeObserver(() => {
        measure();
        if (!size.w || !size.h) return;
        if (!view) view = fit(EU_BOX);
        setView(view);
      }).observe(el);
      if (!touchOnly) {
        el.addEventListener("wheel", onWheel, { passive: false });
        el.addEventListener("pointerdown", onPointerDown);
      } else bindPinch();
      el.querySelector(".zoom").addEventListener("click", (e) => {
        const b = e.target.closest("[data-view]");
        if (b) (b.dataset.view === "eu" ? showEurope : showWorld)();
      });
      more.addEventListener("click", showWorld);
    },
    // Marker neu aufbauen (bei Land-/Sprachwechsel)
    update(c) {
      cfg = c;
      const { T, C, country, face } = c;
      marks.innerHTML =
        `<div class="hq"><span>${T.map_hq}</span></div>` +
        Object.entries(SOON).map(([k]) => `<div class="soon-tag" data-soon="${k}">${k === "fr" ? "🇫🇷" : "🇳🇴"} ${T.map_l3}</div>`).join("") +
        Object.keys(SPOTS).filter((k) => C[k]).map((k) => `
          <button type="button" class="pin${EUROPE.has(k) ? " eu" : ""}${k === country ? " on" : ""}" data-c="${k}" data-country="${k}" aria-label="${T.names[k]}: ${C[k].contact}">
            <span class="face">${face(k)}<i>${C[k].flag}</i></span>
            <span class="lbl"><b>${T.names[k]}</b><span>${C[k].contact}</span></span>
          </button>`).join("");
      draw();
    },
    // Ausgewähltes Land ins Bild holen
    focus(country) {
      if (!view) return;
      const europeView = view.k >= kEurope * 0.7;
      if (EUROPE.has(country) && !europeView) showEurope();
      else if (!EUROPE.has(country) && europeView) showWorld();
    },
  };
})();
