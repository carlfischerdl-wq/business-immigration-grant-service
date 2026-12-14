// ============================================================
// Einstellungen – hier echte Daten eintragen
// ============================================================
const CONFIG = {
  phone: "+49 (0)30 311 69 06 60",
  email: "info@innolabor.de",
  address: "Thaerstraße 27a · 10249 Berlin",
  // Formular-Ziel (z. B. Formspree: "https://formspree.io/f/xxxxxxx").
  // Leer = Formular öffnet das E-Mail-Programm mit der fertigen Nachricht.
  formEndpoint: "",
};

const C = window.COUNTRIES;
const I = window.I18N;
const HTML_KEYS = new Set(["f_privacy"]);
// Pin-Positionen auf der Team-Landkarte (in % von Breite/Höhe des Bildes)
// Europa-Karte (Startansicht)
const PINS = { se: [58.2, 28.5], pl: [65.8, 62.9], bg: [80.5, 93.2], uk: [30.4, 55.2] };
const HQ = [55.7, 63.2];
// Weltkarte (assets/team/world-map.svg, Equal-Earth-Projektion)
const WORLD_PINS = { us: [26.0, 25.7], ca: [26.6, 9.8], au: [83.6, 72.5], nz: [93.6, 90.5] };
const WORLD_DOTS = { pl: [54.4, 15.2], se: [53.3, 9.0], bg: [56.1, 21.5], uk: [49.6, 14.6] };
const WORLD_HQ = [53.0, 14.9];
const inEurope = (c) => c in PINS;
let mapView = "eu";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem("gis:" + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("gis:" + k, v); } catch {} },
};

// ---------- Land & Sprache bestimmen ----------
function guessCountry() {
  const l = (navigator.language || "en").toLowerCase();
  if (l.startsWith("pl")) return "pl";
  if (l.startsWith("sv")) return "se";
  if (l.startsWith("bg")) return "bg";
  if (l === "en-gb") return "uk";
  if (l.endsWith("-ca")) return "ca";
  if (l === "en-au") return "au";
  if (l === "en-nz" || l.startsWith("mi")) return "nz";
  return "us";
}
const params = new URLSearchParams(location.search);
let country = C[params.get("land")] ? params.get("land") : (C[store.get("land")] ? store.get("land") : guessCountry());
let lang = params.get("lang");
if (!C[country].langs.includes(lang)) lang = store.get("lang:" + country);
if (!C[country].langs.includes(lang)) lang = C[country].langs[0];

function setState(c, l) {
  // Auf der Karte dorthin wechseln, wo das gewählte Land liegt
  if (c !== country) mapView = inEurope(c) ? "eu" : "world";
  country = c;
  lang = C[c].langs.includes(l) ? l : C[c].langs[0];
  store.set("land", country);
  store.set("lang:" + country, lang);
  const url = new URL(location.href);
  url.searchParams.set("land", country);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  render();
}

// ---------- Rendern ----------
function render() {
  // Länderspezifische Texte (countries.js) überschreiben die allgemeinen
  const T = { ...I[lang], ...((window.COUNTRY_COPY[country] || {})[lang] || {}) };
  document.documentElement.lang = lang;

  for (const el of $$("[data-i]")) {
    const k = el.dataset.i;
    let v = T[k];
    if (v == null) continue;
    v = String(v).replace("{from}", T.from[country]).replace("{for}", T.forc[country]);
    if (HTML_KEYS.has(k)) el.innerHTML = v; else el.textContent = v;
  }
  for (const el of $$("[data-i-aria]")) el.setAttribute("aria-label", T[el.dataset.iAria]);

  // Länderabhängige Inhalte
  const tel = CONFIG.phone.replace("(0)", "").replace(/[^\d+]/g, "");
  for (const el of $$("[data-c]")) {
    switch (el.dataset.c) {
      case "flag": el.textContent = C[country].flag; break;
      case "initials": {
        const ph = C[country].photo;
        el.classList.toggle("has-photo", !!ph);
        el.innerHTML = ph ? `<img src="${ph}" alt="${C[country].contact}" width="128" height="128">` : initials(C[country].contact);
        break;
      }
      case "person": el.textContent = C[country].contact; break;
      case "phone": el.textContent = CONFIG.phone; break;
      case "email": el.textContent = CONFIG.email; break;
      case "address": el.textContent = CONFIG.address; break;
      case "tel": el.textContent = CONFIG.phone; el.href = "tel:" + tel; break;
      case "telLink": el.href = "tel:" + tel; break;
      case "mailLink": el.href = "mailto:" + CONFIG.email; break;
      case "langs": el.textContent = `${T.lang_label}: ${C[country].speaks}`; break;
    }
  }

  // Länderauswahl oben
  const sel = $("#country");
  sel.innerHTML = Object.keys(C).map((c) => `<option value="${c}"${c === country ? " selected" : ""}>${C[c].flag} ${T.names[c]}</option>`).join("");

  // Sprachumschalter oben rechts
  $("#lang").innerHTML = C[country].langs
    .map((l) => `<button type="button" data-lang="${l}" class="${l === lang ? "on" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`)
    .join("");

  // Team-Landkarte: Europa (Start) und Weltkarte, Pins + Bögen zum Hauptsitz Berlin
  const face = (c) => C[c].photo ? `<img src="${C[c].photo}" alt="" width="48" height="48">` : `<span>${initials(C[c].contact)}</span>`;
  const pin = (c, [x, y]) => `<button type="button" class="pin${c === country ? " on" : ""}${x > 70 ? " flip" : ""}" style="left:${x}%;top:${y}%" data-country="${c}" aria-label="${T.names[c]}: ${C[c].contact}">
      <span class="face">${face(c)}<i>${C[c].flag}</i></span>
      <span class="lbl"><b>${T.names[c]}</b><span>${C[c].contact}</span></span>
    </button>`;
  // Bogen zwischen zwei Punkten (in % der Karte); h = Höhe der Karte im SVG (Breite 1000)
  const arc = (c, [x, y], [hx, hy], h, lift) => {
    const X1 = x * 10, Y1 = y * h / 100, X2 = hx * 10, Y2 = hy * h / 100;
    const d = Math.hypot(X2 - X1, Y2 - Y1);
    return `<path class="${c === country ? "on" : ""}" d="M${X1},${Y1} Q${(X1 + X2) / 2},${Math.min(Y1, Y2) - d * lift} ${X2},${Y2}" vector-effect="non-scaling-stroke"/>`;
  };
  $("#pins").innerHTML = Object.keys(PINS).map((c) => pin(c, PINS[c])).join("");
  $("#arcs").innerHTML = Object.keys(PINS).map((c) => arc(c, PINS[c], HQ, 852.5, 0.28)).join("");
  $("#pinsWorld").innerHTML =
    Object.keys(WORLD_DOTS).map((c) => `<button type="button" class="dot${c === country ? " on" : ""}" style="left:${WORLD_DOTS[c][0]}%;top:${WORLD_DOTS[c][1]}%" data-country="${c}" aria-label="${T.names[c]}: ${C[c].contact}"></button>`).join("") +
    Object.keys(WORLD_PINS).map((c) => pin(c, WORLD_PINS[c])).join("");
  $("#arcsWorld").innerHTML = Object.keys(WORLD_PINS).map((c) => arc(c, WORLD_PINS[c], WORLD_HQ, 445.7, 0.22)).join("");
  $("#hqWorld").style.cssText = `left:${WORLD_HQ[0]}%;top:${WORLD_HQ[1]}%`;
  $("#moreFlags").textContent = Object.keys(WORLD_PINS).map((c) => C[c].flag).join(" ");
  showView(mapView);

  // Länderliste neben der Karte
  $("#countries").innerHTML = Object.keys(C).map((c) => `
    <button type="button" class="ctry${c === country ? " on" : ""}" data-country="${c}">
      <span class="mini">${face(c)}</span>
      <span class="txt"><b>${C[c].flag} ${T.names[c]}</b><span class="who">${C[c].contact}</span><small>${C[c].speaks}</small></span>
      <span class="go">→</span>
    </button>`).join("") + [["fr", "🇫🇷"], ["no", "🇳🇴"]].map(([c, f]) => `
    <div class="ctry soon" aria-disabled="true">
      <span class="mini">${f}</span>
      <span class="txt"><b>${T.soon_names[c]}</b><small>${T.map_l3}</small></span>
    </div>`).join("");

  // Formular-Auswahlfelder (Eingaben bleiben beim Sprachwechsel erhalten)
  fillSelect($("#f-origin"), [...Object.keys(C).map((c) => [c, T.names[c]]), ["other", T.other_country]], T.choose, country);
  fillSelect($("#f-topic"), T.topics.map((t, i) => ["t" + i, t]), T.choose);
  fillSelect($("#f-volume"), T.volumes.map((t, i) => ["v" + i, t]), T.choose);

  // Erfolgsgeschichten (nur sichtbar, wenn es welche gibt)
  const stories = (window.STORIES[country] || []).filter((st) => st[lang]);
  $("#erfolge").hidden = !stories.length;
  $("#stories").innerHTML = stories.map((st) => `
    <article class="card story">
      ${st.figure ? `<div class="fig">${esc(st.figure)}</div>` : ""}
      <h3>${esc(st[lang].title)}</h3>
      <p>${esc(st[lang].text)}</p>
      <div class="tag">${esc(st.company || "")}</div>
    </article>`).join("");

  $("#formErr").hidden = true;
}

const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

// Initialen ohne Titel, z. B. "Dr. Pablo Berger" → "PB"
function initials(name) {
  return name.split(/\s+/).filter((w) => !w.endsWith(".")).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function fillSelect(sel, opts, placeholder, fallback) {
  const cur = sel.value || (sel.dataset.touched ? "" : fallback || "");
  sel.innerHTML = `<option value="">${placeholder}</option>` +
    opts.map(([v, t]) => `<option value="${v}"${v === cur ? " selected" : ""}>${t}</option>`).join("");
}

// ---------- Ereignisse ----------
$("#country").addEventListener("change", (e) => setState(e.target.value, store.get("lang:" + e.target.value)));
$("#lang").addEventListener("click", (e) => {
  const b = e.target.closest("[data-lang]");
  if (b) setState(country, b.dataset.lang);
});
for (const id of ["#countries", "#pins", "#pinsWorld"]) $(id).addEventListener("click", (e) => {
  const b = e.target.closest("[data-country]");
  if (b) setState(b.dataset.country, store.get("lang:" + b.dataset.country));
});
// ---------- Karte: Europa ↔ Welt ----------
function showView(v) {
  mapView = v;
  const map = $("#map");
  map.dataset.view = v;
  for (const b of $$(".zoom button", map)) {
    b.classList.toggle("on", b.dataset.view === v);
    b.setAttribute("aria-pressed", b.dataset.view === v);
  }
  // Nur die sichtbare Ansicht ist bedienbar
  for (const el of $$(".view", map)) el.inert = !el.classList.contains(v);
}
$(".zoom").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) showView(b.dataset.view); });
$("#toWorld").addEventListener("click", () => showView("world"));
$("#toEurope").addEventListener("click", () => showView("eu"));
// Herauszoomen per Trackpad/Strg+Mausrad und Zwei-Finger-Geste auf der Karte
{
  const map = $("#map");
  let acc = 0, t0 = 0;
  map.addEventListener("wheel", (e) => {
    if (!e.ctrlKey) return; // normales Scrollen nicht abfangen
    e.preventDefault();
    if (e.timeStamp - t0 > 400) acc = 0;
    t0 = e.timeStamp;
    acc += e.deltaY;
    if (acc > 40 && mapView === "eu") { showView("world"); acc = 0; }
    if (acc < -40 && mapView === "world") { showView("eu"); acc = 0; }
  }, { passive: false });
  let d0 = 0;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  map.addEventListener("touchstart", (e) => { d0 = e.touches.length === 2 ? dist(e.touches) : 0; }, { passive: true });
  map.addEventListener("touchmove", (e) => {
    if (!d0 || e.touches.length !== 2) return;
    e.preventDefault();
    const r = dist(e.touches) / d0;
    if (r < 0.8 && mapView === "eu") { showView("world"); d0 = 0; }
    if (r > 1.25 && mapView === "world") { showView("eu"); d0 = 0; }
  }, { passive: false });
  // Safari (iPhone/Mac) meldet Zwei-Finger-Zoom als eigene Geste
  map.addEventListener("gesturestart", (e) => e.preventDefault());
  map.addEventListener("gesturechange", (e) => {
    e.preventDefault();
    if (e.scale < 0.8 && mapView === "eu") showView("world");
    if (e.scale > 1.25 && mapView === "world") showView("eu");
  });
}

for (const s of ["#f-origin", "#f-topic", "#f-volume"]) $(s).addEventListener("change", (e) => { e.target.dataset.touched = "1"; });

const burger = $("#burger");
burger.addEventListener("click", () => {
  const open = $("#nav").classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
$$("#nav a").forEach((a) => a.addEventListener("click", () => { $("#nav").classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

addEventListener("scroll", () => $(".header").classList.toggle("scrolled", scrollY > 8), { passive: true });

// Sanftes Einblenden beim Scrollen
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".rv").forEach((el) => io.observe(el));
} else $$(".rv").forEach((el) => el.classList.add("in"));

// ---------- Kontaktformular ----------
$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const T = I[lang];
  const f = e.target;
  const err = $("#formErr");
  let ok = true;
  for (const el of $$("input[required], textarea[required]", f)) {
    const bad = el.type === "checkbox" ? !el.checked : el.type === "email" ? !/^\S+@\S+\.\S+$/.test(el.value.trim()) : !el.value.trim();
    (el.type === "checkbox" ? $("#privacyRow") : el.closest(".field")).classList.toggle("bad", bad);
    if (bad) ok = false;
  }
  if (!ok) { err.textContent = T.err_req; err.hidden = false; return; }
  if (f.website.value) return; // Spam-Schutz (verstecktes Feld)

  const label = (sel) => sel.value ? sel.options[sel.selectedIndex].text : "–";
  const data = {
    Name: `${f.firstName.value.trim()} ${f.lastName.value.trim()}`,
    Email: f.email.value.trim(),
    Phone: f.phone.value.trim() || "–",
    Company: f.company.value.trim() || "–",
    Country: label(f.country),
    Topic: label(f.topic),
    Volume: label(f.volume),
    Site: `${country.toUpperCase()} / ${lang.toUpperCase()}`,
    Message: f.message.value.trim(),
  };

  const btn = $("button[type=submit]", f);
  btn.disabled = true;
  try {
    if (CONFIG.formEndpoint) {
      const r = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _replyto: data.Email, _subject: `Anfrage ${data.Site}: ${data.Name}` }),
      });
      if (!r.ok) throw new Error(r.status);
    } else {
      const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n");
      location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Anfrage ${data.Site}: ${data.Name}`)}&body=${encodeURIComponent(body)}`;
    }
    $("#formBody").hidden = true;
    $("#formDone").hidden = false;
  } catch {
    err.textContent = T.err_send;
    err.hidden = false;
  } finally {
    btn.disabled = false;
  }
});
$("#form").addEventListener("input", (e) => {
  const fld = e.target.closest(".field, .check");
  if (fld) fld.classList.remove("bad");
});

$("#year").textContent = new Date().getFullYear();
render();
