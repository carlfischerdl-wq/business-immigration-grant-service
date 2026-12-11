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
  return "us";
}
const params = new URLSearchParams(location.search);
let country = C[params.get("land")] ? params.get("land") : (C[store.get("land")] ? store.get("land") : guessCountry());
let lang = params.get("lang");
if (!C[country].langs.includes(lang)) lang = store.get("lang:" + country);
if (!C[country].langs.includes(lang)) lang = C[country].langs[0];

function setState(c, l) {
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
      case "langs": el.textContent = `${T.lang_label}: ${C[country].endonyms}`; break;
    }
  }

  // Länderauswahl oben
  const sel = $("#country");
  sel.innerHTML = Object.keys(C).map((c) => `<option value="${c}"${c === country ? " selected" : ""}>${C[c].flag} ${T.names[c]}</option>`).join("");

  // Sprachumschalter oben rechts
  $("#lang").innerHTML = C[country].langs
    .map((l) => `<button type="button" data-lang="${l}" class="${l === lang ? "on" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`)
    .join("");

  // Länderkacheln
  $("#countries").innerHTML = Object.keys(C).map((c) => `
    <button type="button" class="ctry${c === country ? " on" : ""}" data-country="${c}">
      <span class="ctry-top"><span class="flag">${C[c].flag}</span>${C[c].photo ? `<img class="mini" src="${C[c].photo}" alt="" width="40" height="40">` : `<span class="mini">${initials(C[c].contact)}</span>`}</span>
      <span><b>${T.names[c]}</b><br><span class="who">${C[c].contact}</span><br><small>${C[c].endonyms}</small></span>
    </button>`).join("");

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
$("#countries").addEventListener("click", (e) => {
  const b = e.target.closest("[data-country]");
  if (!b) return;
  setState(b.dataset.country, store.get("lang:" + b.dataset.country));
  document.getElementById("top").scrollIntoView({ behavior: "smooth" });
});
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
