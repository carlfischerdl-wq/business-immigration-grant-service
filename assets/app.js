// ============================================================
// Einstellungen – hier echte Daten eintragen
// ============================================================
const CONFIG = {
  phone: "+49 (0)30 311 69 06 60",
  email: "info@innolabor.de",
  address: "Thaerstraße 27a · 10249 Berlin",
  // Versand-Skript des Kontaktformulars (Ordner kontakt/, braucht PHP).
  formEndpoint: "kontakt/senden.php",
};

const C = window.COUNTRIES;
const I = window.I18N;
const HTML_KEYS = new Set(["f_privacy"]);
// Länder in Europa (für die Karte: Europa-Ausschnitt bei Auswahl)
const inEurope = (c) => ["pl", "se", "bg", "uk"].includes(c);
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
  // Auf der Karte dorthin zoomen, wo das gewählte Land liegt
  if (c !== country) window.TeamMap.focus(c);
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
  // Gesprochene Sprachen in der Seitensprache, z. B. „English · German“
  const speaks = (c) => C[c].speaks.map((l) => T.langnames[l]).join(" · ");

  for (const el of $$("[data-i]")) {
    const k = el.dataset.i;
    let v = T[k];
    if (v == null) continue;
    v = String(v).replace("{from}", T.from[country]).replace("{for}", T.forc[country]);
    if (HTML_KEYS.has(k)) el.innerHTML = v; else el.textContent = v;
  }
  for (const el of $$("[data-i-aria]")) el.setAttribute("aria-label", T[el.dataset.iAria]);
  for (const el of $$("[data-href]")) if (T[el.dataset.href]) el.href = T[el.dataset.href];
  // Meta-Beschreibung in der Seitensprache (für Suchmaschinen)
  const md = document.querySelector('meta[name="description"]');
  if (md && T.meta_desc) md.content = T.meta_desc;
  // „KfW" bleibt auch in Großbuchstaben-Labels korrekt geschrieben
  for (const el of $$(".tag, .eyebrow")) {
    const t = el.textContent;
    if (!t.includes("KfW")) continue;
    el.textContent = "";
    t.split("KfW").forEach((part, i) => {
      if (i) { const k = document.createElement("span"); k.className = "nc"; k.textContent = "KfW"; el.append(k); }
      el.append(part);
    });
  }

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
      case "langs": el.textContent = `${T.lang_label}: ${speaks(country)}`; break;
    }
  }

  // Länderauswahl oben
  const sel = $("#country");
  sel.innerHTML = Object.keys(C).map((c) => `<option value="${c}"${c === country ? " selected" : ""}>${C[c].flag} ${T.names[c]}</option>`).join("");

  // Sprachumschalter oben rechts
  $("#lang").innerHTML = C[country].langs
    .map((l) => `<button type="button" data-lang="${l}" class="${l === lang ? "on" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`)
    .join("");

  // Team-Karte (assets/map.js)
  const face = (c) => C[c].photo ? `<img src="${C[c].photo}" alt="" width="48" height="48">` : `<span>${initials(C[c].contact)}</span>`;
  window.TeamMap.update({ T, C, country, face });

  // Länderliste neben der Karte
  $("#countries").innerHTML = Object.keys(C).map((c) => `
    <button type="button" class="ctry${c === country ? " on" : ""}" data-country="${c}">
      <span class="mini">${face(c)}</span>
      <span class="txt"><b>${C[c].flag} ${T.names[c]}</b><span class="who">${C[c].contact}</span><small>${speaks(c)}</small></span>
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
for (const id of ["#countries", "#marks"]) $(id).addEventListener("click", (e) => {
  const b = e.target.closest("[data-country]");
  if (b) setState(b.dataset.country, store.get("lang:" + b.dataset.country));
});
window.TeamMap.init($("#map"));

for (const s of ["#f-origin", "#f-topic", "#f-volume"]) $(s).addEventListener("change", (e) => { e.target.dataset.touched = "1"; });

const burger = $("#burger");
burger.addEventListener("click", () => {
  const open = $("#nav").classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
$$("#nav a").forEach((a) => a.addEventListener("click", () => { $("#nav").classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

// Kopfzeile: Logo schrumpft stufenlos mit dem Scrollweg (0–140 px)
const header = $(".header");
let headerTick = 0;
const setHeader = () => {
  headerTick = 0;
  header.style.setProperty("--p", Math.min(1, Math.max(0, scrollY / 140)).toFixed(3));
  header.classList.toggle("scrolled", scrollY > 8);
};
addEventListener("scroll", () => { if (!headerTick) headerTick = requestAnimationFrame(setHeader); }, { passive: true });
addEventListener("load", setHeader);
addEventListener("resize", setHeader);
setHeader();

// Sanftes Einblenden beim Scrollen
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".rv").forEach((el) => io.observe(el));
} else $$(".rv").forEach((el) => el.classList.add("in"));

// ---------- Handy: Kontaktleiste unten ----------
// Sichtbar, sobald der Kopfbereich weggescrollt ist – aber nicht über Kontakt und Footer.
if ("IntersectionObserver" in window) {
  const bar = $("#mbar"), seen = new Map();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target, e.isIntersecting));
    const show = ![...seen.values()].some(Boolean);
    bar.classList.toggle("show", show);
    bar.setAttribute("aria-hidden", !show);
    bar.inert = !show;
  });
  [".hero", "#kontakt", "footer"].forEach((s) => io.observe($(s)));
}

// ---------- Kontaktformular ----------
// GitHub Pages und lokale Dateien können kein PHP: dort öffnet sich weiter das Mail-Programm.
const viaMailApp = location.protocol === "file:" || location.hostname.endsWith("github.io");

// Unsichtbares Captcha: Der Browser löst eine kleine Rechenaufgabe vom Server.
// Startet, sobald jemand ins Formular klickt, und ist meist vor dem Absenden fertig.
const captcha = {
  job: null, at: 0,
  start() {
    if (!this.job || Date.now() - this.at > 60 * 60e3) {
      this.at = Date.now();
      this.job = this.solve();
      this.job.catch(() => {}); // Fehler zeigt sich erst beim Absenden
    }
    return this.job;
  },
  reset() { this.job = null; },
  async solve() {
    const r = await fetch(CONFIG.formEndpoint, { cache: "no-store" });
    const c = await r.json();
    if (!r.ok || !c.ok) throw new Error(c.code || r.status);
    const got = Date.now();
    const enc = new TextEncoder();
    const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
    for (let from = 0; from <= c.max; from += 500) {
      const nums = Array.from({ length: Math.min(500, c.max - from + 1) }, (_, i) => from + i);
      const sums = await Promise.all(nums.map((n) => crypto.subtle.digest("SHA-256", enc.encode(`${c.salt}:${n}`))));
      const hit = sums.findIndex((x) => hex(x) === c.challenge);
      if (hit >= 0) return { pow: { salt: c.salt, challenge: c.challenge, signature: c.signature, number: from + hit }, ready: got + (c.wait + 1) * 1000 };
    }
    throw new Error("captcha");
  },
};

async function sendForm(data) {
  for (let attempt = 1; ; attempt++) {
    const { pow, ready } = await captcha.start();
    // Der Server lehnt zu schnelle Absender ab, notfalls kurz warten
    if (ready > Date.now()) await new Promise((res) => setTimeout(res, ready - Date.now()));
    captcha.reset(); // jede Aufgabe gilt nur einmal
    const r = await fetch(CONFIG.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, pow }),
    });
    const res = await r.json();
    if (r.ok && res.ok === true) return;
    if (res.code === "captcha" && attempt === 1) continue; // z. B. abgelaufen: einmal neu versuchen
    throw new Error(res.code || r.status);
  }
}

if (!viaMailApp) $("#form").addEventListener("focusin", () => captcha.start());

let sending = false;
$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (sending) return;
  const f = e.target;
  const err = $("#formErr");
  err.hidden = true;
  let ok = true;
  for (const el of $$("input[required], textarea[required]", f)) {
    const bad = el.type === "checkbox" ? !el.checked : el.type === "email" ? !/^\S+@\S+\.\S+$/.test(el.value.trim()) : !el.value.trim();
    (el.type === "checkbox" ? $("#privacyRow") : el.closest(".field")).classList.toggle("bad", bad);
    if (bad) ok = false;
  }
  if (!ok) { err.textContent = I[lang].err_req; err.hidden = false; return; }

  // Auswahlfelder immer auf Deutsch übermitteln, egal in welcher Sprache die Seite steht
  const D = I.de;
  const pick = (sel, list) => sel.value ? list[+sel.value.slice(1)] : "";
  const data = {
    firstName: f.firstName.value.trim(),
    lastName: f.lastName.value.trim(),
    email: f.email.value.trim(),
    phone: f.phone.value.trim(),
    company: f.company.value.trim(),
    country: f.country.value === "other" ? D.other_country : D.names[f.country.value] || "",
    topic: pick(f.topic, D.topics),
    volume: pick(f.volume, D.volumes),
    site: `${country.toUpperCase()} / ${lang.toUpperCase()}`,
    message: f.message.value.trim(),
    privacy: f.privacy.checked,
    website: f.website.value,
  };

  if (viaMailApp) {
    const rows = { Name: `${data.firstName} ${data.lastName}`, "E-Mail": data.email, Telefon: data.phone, Firma: data.company, Land: data.country, Thema: data.topic, Investition: data.volume, Seite: data.site, Nachricht: data.message };
    const body = Object.entries(rows).map(([k, v]) => `${k}: ${v || "–"}`).join("\n");
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`BIGS-Anfrage (${data.site}): ${rows.Name}`)}&body=${encodeURIComponent(body)}`;
    return;
  }

  const btn = $("button[type=submit]", f), label = $("[data-i=f_submit]", btn);
  sending = btn.disabled = true;
  label.textContent = I[lang].f_sending;
  try {
    await sendForm(data);
    $("#formBody").hidden = true;
    $("#formDone").hidden = false;
    $("#formDone").focus();
  } catch (ex) {
    // Eingaben bleiben stehen, dazu die E-Mail-Adresse als Ausweg
    captcha.reset();
    const mail = document.createElement("a");
    mail.href = "mailto:" + CONFIG.email;
    mail.textContent = CONFIG.email;
    err.replaceChildren((ex.message === "limit" ? I[lang].err_limit : I[lang].err_send) + " ", mail);
    err.hidden = false;
  } finally {
    sending = btn.disabled = false;
    label.textContent = I[lang].f_submit;
  }
});
$("#form").addEventListener("input", (e) => {
  const fld = e.target.closest(".field, .check");
  if (fld) fld.classList.remove("bad");
});

$("#year").textContent = new Date().getFullYear();
render();
