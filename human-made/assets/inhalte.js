// ============================================================
// Inhalte der Seite „Human made"
// Einen Namen hier ersetzen, dann ändert er sich überall (Hero, Team, Kontakt).
// ============================================================
window.INHALTE = {
  // Fotos: Datei in assets/fotos/ ablegen und hier eintragen, z. B. "assets/fotos/name.jpg".
  // Leer = Initialen.
  // Leere Felder werden auf der Karte weggelassen. phone: bisher bei allen die Zentrale.
  team: [
    { name: "Stefan Wiesig", rolle: "Consultant", sprachen: "Deutsch, Englisch", erfahrung: "Luftfahrt, Energie", programme: "Startup-Förderung", seit: "", phone: "+49 (0)30 311 69 06 60", email: "wiesig@innolabor.de", linkedin: "https://www.linkedin.com/in/stefan-wiesig-751a6674/", foto: "assets/fotos/stefan-wiesig.jpg" },
    { name: "Dr. Pablo Berger", rolle: "Geschäftsführer & Consultant", sprachen: "Deutsch, Englisch", erfahrung: "Maschinenbau, Dienstleistungsmanagement, Innovationsfinanzierung", programme: "GRW, KfW, Landesbanken", seit: "", phone: "+49 (0)30 311 69 06 60", email: "berger@innolabor.de", linkedin: "https://www.linkedin.com/in/dr-pablo-berger-7b8513a4/", foto: "assets/fotos/pablo-berger.jpg" },
    { name: "Atanas Pavlov", rolle: "Consultant", sprachen: "Deutsch, Englisch, Schwedisch, Bulgarisch", erfahrung: "Maschinenbau, Medizin- und Produktionstechnik", programme: "Landesförderung, z. B. ProFIT Berlin, BayTOU, PROFI Hamburg", seit: "2009", phone: "+49 (0)30 311 69 06 60", email: "pavlov@innolabor.de", linkedin: "https://www.linkedin.com/in/atanas-pavlov-191150b4/", foto: "assets/fotos/atanas-pavlov.jpg" },
    { name: "Lutz L. Schuppener", rolle: "Consultant", sprachen: "Deutsch", erfahrung: "IT- und MedTech-Projekte, Qualitätsmanagement", programme: "ZIM, KMU-innovativ, Forschungszulage, Energieforschung", seit: "", phone: "+49 (0)30 311 69 06 60", email: "schuppener@innolabor.de", linkedin: "", foto: "assets/fotos/lutz-schuppener.jpg" },
    { name: "Dave Boddin", rolle: "Consultant", sprachen: "Deutsch", erfahrung: "IKT-Projekte, Softwareentwicklung", programme: "", seit: "", phone: "+49 (0)30 311 69 06 60", email: "boddin@innolabor.de", linkedin: "https://www.linkedin.com/in/dave-boddin-892215172/", foto: "assets/fotos/dave-boddin.jpg" },
    { name: "Gina Priebe", rolle: "Officemanagement & Finanzcontrolling", sprachen: "Deutsch", erfahrung: "", programme: "", seit: "2014", phone: "+49 (0)30 311 69 06 60", email: "priebe@innolabor.de", linkedin: "", foto: "assets/fotos/gina-priebe.jpg" },
    { name: "Natasza Kopka", rolle: "Ansprechperson für Polen", sprachen: "Deutsch, Englisch, Polnisch", erfahrung: "Unternehmen aus Polen", programme: "", seit: "", phone: "+49 (0)30 311 69 06 60", email: "kopka@innolabor.de", linkedin: "", foto: "" },
  ],

  // „person" ist die Nummer aus dem Team oben (1 bis 7)
  hero: { person: 1, foto: "" }, // foto: eigenes großes Bild, leer = Porträt aus dem Team
  kontakt: { person: 1 },

  // Die Seite zeigt bei jedem Aufruf drei zufällige Referenzen.
  // gruppe: Einträge mit gleicher Gruppe (dasselbe Projekt) erscheinen nie zusammen.
  referenzen: [
    { logo: "assets/logos/cycle.png", firma: "CYCLE", satz: "Bietet eigene E-Bikes, Vermietung und Flottenmanagement für Lieferdienste und andere Unternehmen in der Stadt.", erfolge: [
      { summe: "siebenstellig", projekt: "Mehrere Förderprojekte für nachhaltige Mobilität in der Stadt", detail: "" },
    ] },
    { logo: "assets/logos/saperatec.png", firma: "Saperatec GmbH", satz: "Trennt verklebte Schichten in PV-Modulen, Verpackungen und Verbundglas, damit die Rohstoffe wieder nutzbar werden.", erfolge: [
      { summe: "knapp 2 Mio. €", projekt: "Recycling flexibler Mehrschicht-Verpackungen", detail: "Horizon 2020, SME Instrument Phase 2" },
      { summe: "knapp 800.000 €", projekt: "Wiederverwendung von Folie aus alten Windschutzscheiben", detail: "EU-Programm FP7" },
    ] },
    { logo: "assets/logos/eew-protec.png", firma: "EEW-PROTEC GmbH", satz: "Entwickelt und baut CNC-Bearbeitungszentren, vor allem für den Leichtbau.", gruppe: "rowix", erfolge: [
      { summe: "ca. 2,2 Mio. €", projekt: "ASM: additive Fertigung großer Sandwich-Bauteile", detail: "Verbundprojekt, 10/2016 bis 09/2019" },
      { summe: "ca. 460.000 €", projekt: "RoWiX: Prüfsystem für Rotorblätter von Windrädern", detail: "Verbundprojekt, 11/2012 bis 10/2014" },
    ] },
    { logo: "assets/logos/hugo-rost.png", firma: "Hugo Rost & Co. GmbH", satz: "Fertigt Röntgenanlagen und Computertomographen für die Industrie.", gruppe: "rowix", erfolge: [
      { summe: "über 460.000 €", projekt: "RoWiX: Prüfsystem für Rotorblätter von Windrädern", detail: "KMU-innovativ, Verbundprojekt, 11/2012 bis 10/2014" },
    ] },
    { logo: "assets/logos/gmc-systems.png", firma: "GMC Systems mbH", satz: "Entwickelt Informations- und Kommunikationssysteme für den Gesundheitsmarkt.", erfolge: [
      { summe: "ca. 1,2 Mio. €", projekt: "OntoMedRisk: Software, die Risiken rund um Operationen erkennt", detail: "KMU-innovativ, Verbundprojekt, 09/2014 bis 08/2017" },
    ] },
    { logo: "assets/logos/3s-antriebe.png", firma: "3S Antriebe GmbH", satz: "Baut elektrische Antriebe für Armaturen in Wasser-, Gas- und Fernwärmenetzen.", erfolge: [
      { summe: "ca. 660.000 €", projekt: "3SmartX: intelligente Netzautomatisierung in der Wasserversorgung", detail: "KMU-innovativ, Verbundprojekt, 06/2016 bis 05/2018" },
    ] },
    { logo: "assets/logos/transaction.png", firma: "Transaction Software GmbH", satz: "Entwickelt seit 1987 Datenbanksysteme und intelligente Suchtechnologien.", erfolge: [
      { summe: "über 500.000 €", projekt: "Mehrere Innovationsprojekte", detail: "ZIM" },
    ] },
    { logo: "assets/logos/tewag.png", firma: "tewag GmbH", satz: "Erkundet und saniert Altlasten und plant Anlagen zur Nutzung von Erdwärme.", erfolge: [
      { summe: "über 450.000 €", projekt: "GeoSurf: Messgerät für das Erdwärme-Potenzial im Boden", detail: "ZIM, Verbundprojekt" },
    ] },
    { logo: "assets/logos/ferdinand-walther.png", firma: "Ferdinand Walther GmbH", satz: "Entwickelt und fertigt elektrische Komponenten, von der Trafostation bis zum Stecker fürs Elektroauto.", erfolge: [
      { summe: "118.580 €", projekt: "Intelligente Ladetechnik für E-Ladestationen", detail: "InnoTop Rheinland-Pfalz, 01/2014 bis 01/2015" },
      { summe: "90.630 €", projekt: "One Touch: neue Generation von Steckvorrichtungen", detail: "Bundeswirtschaftsministerium, 01/2016 bis 12/2017" },
    ] },
    { logo: "assets/logos/atlantichem.png", firma: "atlantiChem GmbH", satz: "Macht chemische Verfahren mit Mikroreaktoren sicherer und schonender.", erfolge: [
      { summe: "111.000 €", projekt: "Umweltfreundliches Bleichmittel für niedrige Waschtemperaturen", detail: "Deutsche Bundesstiftung Umwelt, Verbundprojekt, 07/2016 bis 07/2017" },
    ] },
    { logo: "assets/logos/admeritia.png", firma: "admeritia GmbH", satz: "Berät Unternehmen aus Energie und Industrie zur Informationssicherheit.", erfolge: [
      { summe: "siebenstellig", projekt: "Mehrere Einzel- und Verbundprojekte", detail: "Bundesforschungs- und Bundeswirtschaftsministerium" },
    ] },
    { logo: "assets/logos/sphaira.png", firma: "Sphaira Medical GmbH", satz: "Hat MOBY entwickelt, eine mobile Schutzkapsel für Besuche bei isolierten Patienten.", erfolge: [
      { summe: "sechsstellig", projekt: "Innovationsprojekt in der Medizintechnik", detail: "" },
    ] },
    { logo: "assets/logos/bryter.png", firma: "Bryter GmbH", satz: "Mit der Software lassen sich Prüfungen und Entscheidungen ohne Programmieren automatisieren.", erfolge: [
      { summe: "Öffentliche Förderung", projekt: "Spracherkennung und maschinelles Lernen", detail: "" },
    ] },
    { logo: "assets/logos/alcemy.png", firma: "alcemy GmbH", satz: "Sagt mit maschinellem Lernen die Druckfestigkeit von Zement und Beton voraus.", erfolge: [
      { summe: "Zuschuss von Bund und Land", projekt: "Digitalisierung und Innovation", detail: "" },
    ] },
    { logo: "assets/logos/loanlink.png", firma: "LoanLink GmbH", satz: "Vermittelt Bau- und Immobilienfinanzierungen digital.", erfolge: [
      { summe: "Zuschüsse von Bund und Land", projekt: "Digitalisierung und Innovation", detail: "" },
    ] },
    { logo: "assets/logos/datakom.jpg", firma: "DATAKOM GmbH", satz: "Liefert IT-Messtechnik und IT-Sicherheitssysteme.", erfolge: [
      { summe: "Zuschüsse vom Bund", projekt: "Mehrere Entwicklungsprojekte", detail: "" },
    ] },
  ],

  // „So arbeiten wir": Leitsätze
  leitsaetze: [
    { satz: "Wir sagen ehrlich, ob es passt.", text: "Ist Ihr Vorhaben nicht förderfähig, erfahren Sie das von uns. Auch wenn uns dadurch ein Auftrag entgeht." },
    { satz: "Sie zahlen erst bei Erfolg.", text: "Kein Vorschuss, keine Pauschale, keine versteckten Kosten. Das Risiko tragen wir mit." },
    { satz: "Wir versprechen nur, was wir halten.", text: "Sagen wir Ihnen einen Termin zu, dann gilt er." },
    { satz: "Sie wissen, wer verantwortlich ist.", text: "Zuständigkeiten sind klar verteilt und die Abläufe eingespielt." },
    { satz: "Wir verstehen, woran Sie arbeiten.", text: "Im Team treffen Volkswirtschaft, Naturwissenschaft, Ingenieurwesen und Informatik aufeinander." },
    { satz: "Wir kennen die richtigen Leute.", text: "In 18 Jahren ist ein Netzwerk aus Forschungseinrichtungen und Unternehmen gewachsen." },
  ],
};
