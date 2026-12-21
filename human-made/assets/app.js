const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const D = window.INHALTE;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const person = (nr) => D.team[nr - 1];

// Foto oder Initialen, z. B. "Dr. Pablo Berger" → "PB"
const initialen = (name) => name.split(/\s+/).filter((w) => !w.endsWith(".")).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const foto = (src, name) => src
  ? `<img src="${esc(src)}" alt="${esc(name)}">`
  : `<span class="initialen" aria-hidden="true">${esc(initialen(name))}</span>`;

const tel = (nr) => nr && "tel:" + nr.replace("(0)", "").replace(/[^\d+]/g, "");
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;

// ---------- Team ----------
const zeile = (titel, wert) => wert ? `<dt>${titel}</dt><dd>${esc(wert)}</dd>` : "";
$("#teamliste").insertAdjacentHTML("afterbegin", D.team.map((p) => `
  <article class="person">
    <div class="bild">${foto(p.foto, p.name)}</div>
    <div class="name"><h3>${esc(p.name)}</h3><p>${esc(p.rolle)}</p></div>
    <dl>
      ${zeile("Spricht auch", p.sprachen)}
      ${zeile("Erfahren in", p.erfahrung)}
      ${zeile("Förderprogramme", p.programme)}
      ${zeile("Im Team seit", p.seit)}
    </dl>
    <div class="direkt">
      ${p.phone ? `<a href="${tel(p.phone)}">${ico("i-tel")}<span>${esc(p.phone)}</span></a>` : ""}
      ${p.email ? `<a href="mailto:${esc(p.email)}">${ico("i-mail")}<span>${esc(p.email)}</span></a>` : ""}
      ${p.linkedin ? `<a href="${esc(p.linkedin)}" target="_blank" rel="noopener">${ico("i-in")}<span>LinkedIn<span class="sr">-Profil von ${esc(p.name)}</span></span></a>` : ""}
    </div>
  </article>`).join(""));

// ---------- Referenzen: drei zufällige pro Aufruf ----------
function ziehe(liste, anzahl) {
  const topf = [...liste], wahl = [];
  while (topf.length && wahl.length < anzahl) {
    const [r] = topf.splice(Math.floor(Math.random() * topf.length), 1);
    if (!r.gruppe || !wahl.some((w) => w.gruppe === r.gruppe)) wahl.push(r);
  }
  return wahl;
}
$("#referenzliste").innerHTML = ziehe(D.referenzen, 3).map((r) => `
  <article class="referenz">
    <div class="logo-feld"><img src="${esc(r.logo)}" alt="Logo ${esc(r.firma)}"></div>
    <div class="text">
      <h3>${esc(r.firma)}</h3>
      <p>${esc(r.satz)}</p>
      <ul class="fakten">${r.erfolge.map((e) => `<li><b>${esc(e.summe)}</b>${esc(e.projekt)}${e.detail ? `<small>${esc(e.detail)}</small>` : ""}</li>`).join("")}</ul>
    </div>
  </article>`).join("");

// ---------- Leitsätze ----------
$("#leitsaetze").innerHTML = D.leitsaetze.map((l) => `<li><h3>${esc(l.satz)}</h3><p>${esc(l.text)}</p></li>`).join("");

// ---------- Namen und Fotos an festen Stellen ----------
for (const el of $$("[data-person]")) {
  const p = person(D[el.dataset.person].person);
  el.textContent = p[el.dataset.feld];
}
$("#heroFoto").insertAdjacentHTML("afterbegin", foto(D.hero.foto || person(D.hero.person).foto, person(D.hero.person).name));
$("#kontaktFoto").innerHTML = foto(person(D.kontakt.person).foto, person(D.kontakt.person).name);

// ---------- Menü (Handy) ----------
const nav = $("#nav"), knopf = $("#menue");
const menue = (auf) => { nav.classList.toggle("auf", auf); knopf.setAttribute("aria-expanded", auf); };
knopf.addEventListener("click", () => menue(!nav.classList.contains("auf")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) menue(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("auf")) { menue(false); knopf.focus(); } });

$("#jahr").textContent = new Date().getFullYear();
