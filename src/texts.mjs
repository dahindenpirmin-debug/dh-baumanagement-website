// Zentrale Stammdaten und Seitentexte (DE/EN). Texte hier ändern – der Build erzeugt alle Seiten neu.
export const SITE = {
  name: 'DH Baumanagement AG',
  domain: 'https://www.dh-baumanagement.ch',
  street: 'Dorfstrasse 3', zip: '6022', city: 'Grosswangen', region: 'LU', country: 'CH',
  phone: '041 982 01 45', phoneIntl: '+41419820145',
  email: 'info@dh-baumanagement.ch',
  uid: 'CHE-274.853.539',
  linkedin: 'https://www.linkedin.com/company/dh-baumanagement-ag/',
  geo: { lat: 47.1339, lng: 8.0497 },
  // Titelbild der Startseite: Foto eines eigenen Projekts (Pfad unter src/images/projekte/). Leer = allgemeines Titelbild.
  heroProjekt: 'wohnueberbauung-drei-eichen-zumikon/02.jpg',
  // Repository für den Admin-Bereich (/admin/)
  repo: 'dahindenpirmin-debug/dh-baumanagement-website', branch: 'main',
  // Bilder der bisherigen Wix-Seite. Sobald lokale Dateien in src/images/ liegen (logo.png, hero.jpg, martin-dahinden.jpg), werden diese verwendet.
  remote: {
    logo: 'https://static.wixstatic.com/media/f8c5a9_49629bb0d4174019885ce4015c9bfa68~mv2.png',
    hero: 'https://static.wixstatic.com/media/f8c5a9_236d3343538a49ef9e26e5594f7bfc53~mv2_d_2000_1500_s_2.jpg',
    portrait: 'https://static.wixstatic.com/media/f3bfb9_162adafceb344da7b41ccc5b4a1d886d~mv2.jpg',
  },
};

// Projektkategorien – neue Kategorie = neue Zeile hier, danach in der CSV verwenden.
export const CATS = {
  wohnen: { de: 'Ein- und Mehrfamilienhäuser', en: 'Single- and multi-family homes' },
  gewerbe: { de: 'Industrie- und Gewerbebauten', en: 'Industrial and commercial buildings' },
};
// Team. Reihenfolge = Anzeige. `bild` (optional) liegt unter src/images/team/ oder src/images/; ohne Bild erscheinen die Initialen.
// Nur Angaben aufnehmen, die der Benutzer genannt hat (keine erfundenen Lebensläufe).
export const TEAM = [
  { name: 'Martin Dahinden', rolle: { de: 'Inhaber und Projektleiter', en: 'Owner and project manager' }, bild: 'martin-dahinden.jpg' },
  { name: 'Manuel Unternährer', rolle: { de: 'Junior Bauleiter', en: 'Junior site manager' } },
  { name: 'Pirmin Dahinden', rolle: { de: 'Finanzen und Administration', en: 'Finance and administration' }, bild: 'pirmin-dahinden.jpg' },
];

// Vordefinierte Dienstleistungen für Referenzen. Im Admin-Bereich als Auswahl (Häkchen); die englische
// Bezeichnung wird automatisch zugeordnet. Neue Leistung = neue Zeile [Deutsch, Englisch] in der passenden Gruppe.
// Bestehende Bezeichnungen nicht umbenennen, ohne die Projekte anzupassen.
export const LEISTUNGEN = [
  { gruppe: 'Leitung und Vertretung', items: [['Gesamtdienstleistung', 'Full service'], ['Gesamtprojektleitung', 'Overall project management'], ['Projektleitung', 'Project management'], ['Bauherrenvertretung', 'Owner’s representation'], ['Baumanagement', 'Construction management'], ['Bauleitung', 'Site management']] },
  { gruppe: 'Planung und Bewilligung', items: [['Planung', 'Design'], ['Planungskoordination', 'Design coordination'], ['Fachplaner-Koordination', 'Specialist coordination'], ['Baueingabe', 'Permit application'], ['Terminplanung', 'Scheduling']] },
  { gruppe: 'Kosten und Vergabe', items: [['Kostenplanung', 'Cost planning'], ['Kostenkontrolle', 'Cost control'], ['Devisierung', 'Tender documents'], ['Ausschreibung', 'Tendering'], ['Vergaben', 'Contract award'], ['Werkverträge', 'Works contracts']] },
  { gruppe: 'Abschluss und Betrieb', items: [['Abnahme', 'Acceptance'], ['Mängelmanagement', 'Defects management'], ['Schlussabrechnung', 'Final account'], ['Nachbetreuung', 'Aftercare']] },
  { gruppe: 'Beratung und Entwicklung', items: [['Machbarkeitsstudie', 'Feasibility study'], ['Zustandsanalyse', 'Condition survey'], ['Bewertung', 'Valuation'], ['Arealentwicklung', 'Site development'], ['Vermarktung', 'Marketing']] },
];

export const TYPES = {
  neubau: { de: 'Neubau', en: 'New build' },
  umbau: { de: 'Umbau & Erweiterung', en: 'Conversion & extension' },
  sanierung: { de: 'Sanierung & Modernisierung', en: 'Refurbishment & modernisation' },
  arealentwicklung: { de: 'Arealentwicklung', en: 'Site development' },
};

export const T = {
  de: {
    nav: { home: 'Home', leistungen: 'Leistungen', projekte: 'Projekte', wissen: 'Wissen', tools: 'Rechner', ueber: 'Über uns', kontakt: 'Kontakt' },
    werte: { h: 'Unsere Werte', lead: 'Was uns wichtig ist und woran Sie uns messen können.', items: [
      ['Wir sind professionell', 'Saubere Planung, klare Abläufe und fundiertes Fachwissen: Wir arbeiten strukturiert, dokumentieren nachvollziehbar und stehen für die Qualität unserer Arbeit ein.'],
      ['Wir sind Partner unserer Kunden', 'Wir vertreten Ihre Interessen gegenüber Planern, Unternehmern und Behörden und begegnen Ihnen auf Augenhöhe. Wir bleiben bewusst überschaubar, damit wir Sie und Ihr Projekt persönlich kennen.'],
      ['Wir bauen, als wäre es unser eigenes Projekt', 'Mit Ihrem Geld, Ihrer Zeit und Ihrer Liegenschaft gehen wir so sorgfältig um wie mit unseren eigenen. Das heisst auch: hinschauen, nachfragen und Verantwortung übernehmen.'],
      ['Wir passen uns an und suchen nach Lösungen', 'Jeder Kunde und jedes Projekt ist anders. Wir richten uns nach Ihren Abläufen und suchen die technisch und wirtschaftlich beste Lösung, statt Probleme weiterzureichen.'],
      ['Wir sind ehrlich und transparent', 'Wir informieren offen über Kosten, Termine und Risiken, auch wenn es unbequem ist. So können Sie rechtzeitig entscheiden.'],
      ['Wir halten, was wir versprechen', 'Verlässlichkeit ist die Basis jeder Zusammenarbeit. Zusagen zu Terminen und Kosten nehmen wir ernst und stehen dafür ein.'],
    ] },
    ueber: { title: 'Über uns: Team und Werte der DH Baumanagement AG', desc: 'Team und Werte der DH Baumanagement AG in Grosswangen: Martin Dahinden, Inhaber und Projektleiter, Manuel Unternährer, Junior Bauleiter, und Pirmin Dahinden, Finanzen und Administration.', h1: 'Über uns', lead: 'Wir sind ein kleines Team. Bei uns sprechen Sie direkt mit den Leuten, die Ihr Bauvorhaben führen.', teamH: 'Unser Team', teamP: 'Die DH Baumanagement AG wurde 2020 gegründet. Unsere Mitarbeiter bringen über 15 Jahre Erfahrung im Bau mit. Wir bleiben bewusst klein. So kennen wir jedes Projekt im Detail, und Sie haben einen festen Ansprechpartner.', link: 'Unser Team kennenlernen' },
    skip: 'Zum Inhalt springen', menu: 'Menü',
    home: {
      title: 'Baumanagement Zürich & Zentralschweiz',
      desc: 'Projektleitung, Baumanagement und Bauherrenvertretung für Wohn-, Gewerbe- und Industriebauten in Zürich, der Zentralschweiz und der ganzen Deutschschweiz.',
      h1: 'Baumanagement und Bauherrenvertretung für Gewerbe, Industrie und hochwertigen Wohnbau',
      lead: 'Wir begleiten Ihr Bauvorhaben von der ersten Idee bis zur Übergabe, ob Neubau, Umbau oder Modernisierung. Sie haben einen festen Ansprechpartner, der Kosten und Termine für Sie im Auge behält.',
      cta1: 'Projekt besprechen', cta2: 'Referenzen ansehen',
      facts: [['15+', 'Jahre Erfahrung unserer Mitarbeiter'], ['2', 'Schwerpunkte: Gewerbe und Industrie, hochwertiger Wohnbau'], ['1', 'Ansprechpartner von der Idee bis zur Übergabe']],
      servicesH: 'Unsere Kompetenz: Gesamtdienstleistung',
      projectsH: 'Ausgewählte Projekte', projectsNow: 'Aktuelle Projekte', projectsAll: 'Alle Projekte',
      aboutH: 'Über uns', quote: '«Ihr Projekt ist meine Leidenschaft – Bauen ist meine Passion.»',
      about: 'Martin Dahinden, Inhaber und Projektleiter, hat das Bauen von Grund auf gelernt: Lehre als Zimmermann EFZ ab 2008, Zimmermann bei der Strüby Holzbau AG, Abschluss als dipl. Techniker HF Hochbau 2017 und fünf Jahre als Bau- und Projektleiter bei der Strüby Konzept AG bis 2020. Im selben Jahr gründete er die DH Baumanagement AG. Von 2020 bis 2025 war er zudem im Mandat als Schätzungsexperte für die Gebäudeversicherung Luzern tätig.',
      claim: '… weil auch bei uns nur durch gutes Zusammenspiel Erfolg erzielt wird …',
      knowH: 'Wissen für Bauherrschaften', knowAll: 'Alle Beiträge',
      toolsH: 'Online-Rechner', toolsLead: 'In zwei Minuten zu ersten Zahlen, die wir anschliessend gerne mit Ihnen besprechen.',
    },
    strengths: [
      ['Ein Ansprechpartner', 'Über die ganze Lebensdauer Ihrer Liegenschaft haben Sie bei uns eine Ansprechperson. Wir koordinieren Planer, Behörden und Unternehmer, steuern in Ihrem Auftrag Kosten, Termine und Qualität und informieren Sie regelmässig und offen über den Stand.'],
      ['Erfahren', 'Wir bieten nur an, was wir wirklich können. Wir kommen aus dem Handwerk und kennen Entwicklung, Planung und Ausführung aus eigener Praxis. Unsere Mitarbeiter haben über 15 Jahre Erfahrung im Bau.'],
      ['Klare Werte', 'Wir behandeln Ihr Projekt, als wäre es unser eigenes. Was wir zusagen, halten wir ein.', '/ueber-uns/#werte'],
    ],
    services: [
      { id: 'beratung', k: 'Zustand, Potenzial und Kostenrahmen klären, bevor geplant wird.', icon: 'beratung', t: 'Beratung & Bewertung', p: 'Bevor Geld in Pläne fliesst, klären wir, was sich lohnt. Wir prüfen Zustand, Potenzial und Wert der Liegenschaft und erstellen einen belastbaren Kostenrahmen.', li: ['Zustandsanalyse und Massnahmenplanung', 'Machbarkeitsstudien und Variantenvergleich', 'Grobkostenschätzung und Investitionsrechnung', 'Technische Due Diligence beim Kauf', 'Liegenschaftsbewertung'] },
      { id: 'entwicklung', k: 'Projektleitung und Baumanagement durch alle SIA-Phasen.', icon: 'realisierung', t: 'Entwicklung & Realisierung', p: 'Wir führen Ihr Projekt als Gesamtprojektleitung oder im Baumanagement durch alle SIA-Phasen, ob Einfamilienhaus, Produktionsgebäude oder mehrjähriges Arealprojekt.', li: ['Gesamtprojektleitung und Bauherrenvertretung', 'Planungskoordination und Bewilligungsverfahren', 'Kostenplanung, Ausschreibung und Vergabe', 'Bauleitung, Termin- und Qualitätskontrolle', 'Abnahme, Mängelmanagement und Schlussabrechnung'] },
      { id: 'nachbetreuung', k: 'Garantiezeit begleiten und den Wert der Liegenschaft erhalten.', icon: 'nachbetreuung', t: 'Nachbetreuung', p: 'Nach der Schlüsselübergabe sind wir weiter für Sie da. Wir begleiten die Garantiezeit und helfen mit, den Wert der Liegenschaft zu erhalten.', li: ['Garantie- und Mängelmanagement', 'Unterhalts- und Erneuerungsplanung', 'Begleitung von Mieterausbauten', 'Beratung bei Schäden und Versicherungsfällen'] },
      { id: 'vermarktung', k: 'Positionierung, Unterlagen und Übergabe an Käufer oder Mieter.', icon: 'vermarktung', t: 'Vermarktung & Verkauf', p: 'Auf Wunsch übernehmen wir auch die Vermarktung, von der Positionierung und den Unterlagen bis zur Übergabe an Käufer oder Mieter.', li: ['Positionierung und Preisfindung', 'Verkaufs- und Vermietungsunterlagen', 'Käufer- und Mieterbetreuung', 'Koordination von Käuferwünschen im Bau'] },
    ],
    rolle: { h: 'So arbeiten wir mit Bauherrschaft, Architekten und Unternehmern', p: ['Wir arbeiten in der Regel als Treuhänder der Bauherrschaft: Die Werkverträge mit den Unternehmern werden im Namen und auf Rechnung der Bauherrschaft abgeschlossen. Wir treten nicht als General- oder Totalunternehmer auf.', 'Mit Architektur- und Planungsbüros arbeiten wir partnerschaftlich zusammen. Baumanagement heisst bei uns: Kostenplanung, Ausschreibung und Vergabe, Bauleitung, Abnahme und Schlussabrechnung.'], l1: 'Was macht ein Baumanagement?', l2: 'Bauherrenvertretung: wann sie sich lohnt', diskret: 'Auf Wunsch behandeln wir Ihr Projekt vertraulich und veröffentlichen keine Bilder.' },
    segments: {
      h: 'Für wen wir bauen',
      items: [
        ['Gewerbe & Industrie', 'Produktions-, Lager- und Bürogebäude, Umbauten im laufenden Betrieb und Sanierungen mit engen Zeitfenstern. Bei grösseren Arealen begleiten wir mehrjährige Entwicklungen in Etappen, vom Bestand über den Masterplan bis zur Umsetzung. Wir wissen, dass ein Betrieb auch während des Baus laufen muss, und planen Logistik und Sicherheit danach.', '/projekte/?kategorie=gewerbe', 'gewerbe', 'Produktions-, Lager- und Bürogebäude bis zur Arealentwicklung in Etappen.'],
        ['Hochwertiger Wohnbau', 'Villen und Wohnhäuser mit hohen Ansprüchen an Architektur, Material und Ausführung. Wo viele Spezialisten an anspruchsvollen Details arbeiten, sorgen wir dafür, dass Qualität, Kosten und Termine stimmen.', '/projekte/?kategorie=wohnen&kanton=zh', 'wohnbau', 'Villen und Wohnhäuser mit hohen Ansprüchen an Architektur und Ausführung.'],
        ['Mehrfamilienhäuser', 'Miet- und Eigentumswohnungen für private Bauherrschaften, Investoren und Genossenschaften. Wir begleiten das Projekt vom Vorprojekt bis zur Übergabe an die Bewohner.', '/projekte/?kategorie=wohnen', 'areal', 'Miet- und Eigentumswohnungen für Private, Investoren und Genossenschaften.'],
        ['Umbau & Sanierung', 'Aufstockungen, Modernisierungen und Instandsetzungen. Wir nehmen den Bestand sorgfältig auf, rechnen mit realistischen Reserven und planen die Abläufe so, dass das Gebäude bewohnt oder in Betrieb bleiben kann.', '/projekte/?art=sanierung,umbau', 'umbau', 'Aufstockung, Modernisierung und Instandsetzung im Bestand.'],
      ],
    },
    leistungen: { title: 'Leistungen: Baumanagement, Projektleitung, Bauherrenvertretung', desc: 'Beratung & Bewertung, Entwicklung & Realisierung, Nachbetreuung, Vermarktung & Verkauf: die Gesamtdienstleistung der DH Baumanagement AG für Wohn-, Gewerbe- und Industriebauten.', h1: 'Unsere Kompetenz: Gesamtdienstleistung', lead: 'Wir begleiten Sie durch alle Phasen Ihrer Immobilie, von der ersten Abklärung über Planung und Bau bis zur Nachbetreuung und Vermarktung. Dabei sind wir unabhängig und vertreten Ihre Interessen.', whatH: 'Was die DH Baumanagement AG ausmacht' },
    projekte: { title: 'Projekte & Referenzen', desc: 'Referenzprojekte der DH Baumanagement AG: Ein- und Mehrfamilienhäuser, Industrie- und Gewerbebauten, Sanierungen und Arealentwicklungen in der Zentralschweiz und darüber hinaus.', h1: 'Projekte & Referenzen', lead: 'Unsere Referenzen auf der Karte und in der Liste. Sie können nach Kategorie, Projektart, Kanton und Jahr filtern und zwischen Kacheln und Tabelle wechseln.', all: 'Alle', grid: 'Kacheln', table: 'Tabelle', th: ['Projekt', 'Kategorie', 'Art', 'Ort', 'Zeitraum', 'Leistungen'], ongoing: 'laufend', facts: { cat: 'Kategorie', type: 'Projektart', loc: 'Standort', time: 'Zeitraum', serv: 'Unsere Leistungen', client: 'Bauherrschaft', doc: 'Projektdokumentation (PDF)' }, auto: (p) => `${p.typ} in ${p.ort}${p.kanton ? ' (' + p.kanton + ')' : ''}, ${p.zeit}. Die DH Baumanagement AG verantwortete bei diesem Projekt: ${p.leist}.`, more: 'Weitere Projekte', back: 'Alle Projekte' },
    wissen: { title: 'Wissen: Baumanagement, Projektleitung, Gewerbebau, Arealentwicklung', desc: 'Praxiswissen für Bauherrschaften: Baukosten, SIA-Phasen, Vergabemodelle, Gewerbe- und Industriebau, Arealentwicklung, Sanierung, Abnahme und Mängel.', h1: 'Wissen für Bauherrschaften', lead: 'Beiträge aus der Praxis zu Projektleitung, Baumanagement, Kosten, Terminen und Verträgen, für kleine wie für grosse Bauvorhaben.', min: 'Min. Lesezeit', brief: 'Kurz gesagt', faq: 'Häufige Fragen', related: 'Weiterlesen', updated: 'Aktualisiert', by: 'Fachliche Verantwortung: Martin Dahinden, dipl. Techniker HF Hochbau, DH Baumanagement AG', disclaimer: 'Dieser Beitrag dient der allgemeinen Information und ersetzt keine Beratung im Einzelfall. Normen, Gesetze und Richtwerte können sich ändern.' },
    tools: { title: 'Online-Rechner für Bauherrschaften', desc: 'Kostenlose Rechner: Baukosten grob schätzen, Potenzial eines Areals berechnen, Projektdauer planen. Richtwerte für die Schweiz.', h1: 'Online-Rechner', lead: 'Drei Rechner für eine erste Einschätzung. Die Resultate sind Richtwerte. Für verlässliche Zahlen schauen wir Ihr Vorhaben gerne persönlich an.', open: 'Rechner öffnen', discuss: 'Resultat unverbindlich besprechen', note: 'Richtwerte ohne Gewähr. Massgebend sind Standort, Baugrund, Ausbaustandard, Marktlage und Vorschriften im Einzelfall.' },
    kontakt: { title: 'Kontakt', desc: 'Treten Sie mit der DH Baumanagement AG in Kontakt: Dorfstrasse 3, 6022 Grosswangen, Telefon 041 982 01 45. Antwort innerhalb eines Arbeitstages.', h1: 'Sprechen wir über Ihr Bauvorhaben', lead: 'Beschreiben Sie uns kurz Ihr Vorhaben, ein paar Stichworte genügen. Das erste Gespräch ist kostenlos. Wir melden uns innerhalb eines Arbeitstages bei Ihnen.', f: { name: 'Name', firma: 'Firma (optional)', email: 'E-Mail', tel: 'Telefon (für Rückruf)', pflicht: '* Pflichtfeld', waehlen: 'Bitte wählen', hint: 'Was, wo, bis wann? Pläne und Unterlagen können Sie uns danach per E-Mail senden.', art: 'Art des Vorhabens', arts: ['Neubau Gewerbe / Industrie', 'Umbau / Sanierung Gewerbe', 'Arealentwicklung', 'Neubau Wohnen', 'Umbau / Sanierung Wohnen', 'Beratung / Bewertung', 'Unternehmer / Lieferant', 'Anderes'], msg: 'Ihre Nachricht', send: 'Anfrage senden', privacy: 'Mit dem Absenden stimmen Sie der Bearbeitung Ihrer Angaben zur Beantwortung der Anfrage zu.' }, findH: 'Hier finden Sie uns', thanksH: 'Vielen Dank für Ihre Nachricht!', thanks: 'Ihre Nachricht ist bei uns eingegangen. Wir melden uns innerhalb eines Arbeitstages per E-Mail oder Telefon bei Ihnen.', eilt: 'Eilt es? Rufen Sie uns an:', weiter: 'In der Zwischenzeit', refs: 'Referenzen ansehen', profil: 'Unternehmensprofil (PDF)', rechner: 'Baukosten grob schätzen' },
    profil: { h: 'Unternehmensdokumentation herunterladen', p: 'Unser Profil mit Leistungen und Ansprechpartner als PDF, wahlweise mit Referenzliste oder als Portfolio mit allen Projekten und Bildern.', b: 'Unternehmensprofil (PDF)', b1: 'Mit Referenzliste (PDF)', b2: 'Portfolio mit Bildern (PDF)', vol: 'Bauvolumen' },
    cta: { h: 'Haben Sie ein Bauvorhaben?', p: 'Ein erstes Gespräch kostet nichts und klärt oft schon die wichtigsten Fragen zu Kosten, Terminen und Vorgehen.', b: 'Projekt besprechen' },
    footer: { legal: 'Impressum & Datenschutz', rights: 'Alle Rechte vorbehalten.' },
    legal: { title: 'Impressum & Datenschutz', h1: 'Impressum & Datenschutz' },
    nf: { h: 'Seite nicht gefunden', p: 'Die gewünschte Seite existiert nicht (mehr).', b: 'Zur Startseite' },
    crumbHome: 'Home',
  },
  en: {
    nav: { home: 'Home', leistungen: 'Services', projekte: 'Projects', wissen: 'Insights', tools: 'Calculators', ueber: 'About', kontakt: 'Contact' },
    werte: { h: 'Our values', lead: 'What matters to us and what you can measure us by.', items: [
      ['We are professional', 'Careful planning, clear processes and sound expertise: we work in a structured way, document transparently and stand behind the quality of our work.'],
      ['We are a partner to our clients', 'We represent your interests towards designers, contractors and authorities and meet you as equals. We deliberately stay a manageable size so that we know you and your project personally.'],
      ['We build as if the project were our own', 'We treat your money, your time and your property as carefully as our own. That also means looking closely, asking questions and taking responsibility.'],
      ['We adapt and look for solutions', 'Every client and every project is different. We work around your processes and look for the best technical and economic solution instead of passing problems on.'],
      ['We are honest and transparent', 'We report openly on cost, schedule and risk, even when it is uncomfortable. That allows you to decide in good time.'],
      ['We keep our promises', 'Reliability is the basis of any collaboration. We take commitments on schedule and cost seriously and stand by them.'],
    ] },
    ueber: { title: 'About us: team and values of DH Baumanagement AG', desc: 'Team and values of DH Baumanagement AG in Grosswangen: Martin Dahinden, owner and project manager, Manuel Unternährer, junior site manager, and Pirmin Dahinden, finance and administration.', h1: 'About us', lead: 'We are a small team. You speak directly to the people who run your project.', teamH: 'Our team', teamP: 'DH Baumanagement AG was founded in 2020. Our team brings more than 15 years of construction experience. We deliberately stay small, so we know every project in detail and you always deal with the same person.', link: 'Meet our team' },
    skip: 'Skip to content', menu: 'Menu',
    home: {
      title: 'Construction management Zurich & Lucerne',
      desc: 'DH Baumanagement AG, Grosswangen (Lucerne): project management, construction management and owner’s representation for residential, commercial and industrial buildings and long-term site developments.',
      h1: 'Construction management for commercial, industrial and high-end residential projects',
      lead: 'We see your project through from the first idea to handover, whether it is a new build, a conversion or a modernisation. You have one contact who keeps an eye on cost and schedule for you.',
      cta1: 'Discuss your project', cta2: 'View references',
      facts: [['15+', 'years of experience in our team'], ['2', 'focus areas: commercial and industrial, high-end residential'], ['1', 'point of contact from idea to handover']],
      servicesH: 'Our expertise: full-service delivery',
      projectsH: 'Selected projects', projectsNow: 'Current projects', projectsAll: 'All projects',
      aboutH: 'About us', quote: '“Your project is my passion – building is my calling.”',
      about: 'Martin Dahinden, owner and project manager, learned construction from the ground up: carpentry apprenticeship from 2008, carpenter at Strüby Holzbau AG, federal diploma as building technician (dipl. Techniker HF Hochbau) in 2017 and five years as site and project manager at Strüby Konzept AG until 2020. In the same year he founded DH Baumanagement AG. From 2020 to 2025 he also served as a mandated valuation expert for the building insurance of the Canton of Lucerne.',
      claim: '… because here, too, success only comes from great teamwork …',
      knowH: 'Insights for building owners', knowAll: 'All articles',
      toolsH: 'Online calculators', toolsLead: 'First figures in two minutes, which we are happy to discuss with you afterwards.',
    },
    strengths: [
      ['One point of contact', 'Throughout the life of your property you deal with one person. We coordinate designers, authorities and contractors, manage cost, schedule and quality on your behalf and keep you informed regularly and openly.'],
      ['Experienced', 'We only offer what we know well. Our roots are in the trades, and we know development, design and delivery from our own practice. Our team has more than 15 years of construction experience.'],
      ['Clear values', 'We treat your project as if it were our own, and we keep our promises.', '/ueber-uns/#werte'],
    ],
    services: [
      { id: 'beratung', k: 'Clarify condition, potential and budget before design starts.', icon: 'beratung', t: 'Consulting & valuation', p: 'Before money goes into drawings, we work out what is worth doing. We assess the condition, potential and value of the property and set a robust cost framework.', li: ['Condition surveys and action planning', 'Feasibility studies and option appraisal', 'Rough cost estimates and investment appraisal', 'Technical due diligence for acquisitions', 'Property valuation'] },
      { id: 'entwicklung', k: 'Project and construction management through all SIA phases.', icon: 'realisierung', t: 'Development & delivery', p: 'We lead your project as overall project manager or construction manager through all SIA phases, whether it is a family home, a production building or a multi-year site programme.', li: ['Overall project management and owner’s representation', 'Design coordination and permitting', 'Cost planning, tendering and award', 'Site management, schedule and quality control', 'Acceptance, defects management and final account'] },
      { id: 'nachbetreuung', k: 'Manage the warranty period and preserve the property’s value.', icon: 'nachbetreuung', t: 'Aftercare', p: 'We stay involved after the keys are handed over. We manage the warranty period and help preserve the value of your property.', li: ['Warranty and defects management', 'Maintenance and renewal planning', 'Support for tenant fit-outs', 'Advice on damage and insurance claims'] },
      { id: 'vermarktung', k: 'Positioning, documentation and handover to buyers or tenants.', icon: 'vermarktung', t: 'Marketing & sales', p: 'On request we also handle marketing, from positioning and sales documents to handover to buyers or tenants.', li: ['Positioning and pricing', 'Sales and letting documentation', 'Buyer and tenant support', 'Coordination of buyer options during construction'] },
    ],
    rolle: { h: 'How we work with owners, architects and contractors', p: ['As a rule we act as the owner’s trustee: contracts with the trade contractors are concluded in the name and for the account of the owner. We do not act as general or total contractor.', 'We work in partnership with architects and design firms. For us, construction management means cost planning, tendering and award, site management, acceptance and final account.'], l1: 'What does construction management do?', l2: 'Owner’s representative: when it pays off', diskret: 'On request we treat your project as confidential and publish no images.' },
    segments: {
      h: 'Who we build for',
      items: [
        ['Commercial & industrial', 'Production, storage and office buildings, conversions during live operations and refurbishments within tight shutdown windows. On larger sites we run multi-year, phased developments, from the existing site via the master plan to delivery. We know that a business has to keep running during construction, and we plan logistics and safety accordingly.', '/projekte/?kategorie=gewerbe', 'gewerbe', 'Production, storage and office buildings through to phased site development.'],
        ['High-end residential', 'Villas and homes with high standards of architecture, materials and workmanship. Where many specialists work on demanding details, we make sure that quality, cost and schedule are right.', '/projekte/?kategorie=wohnen&kanton=zh', 'wohnbau', 'Villas and homes with high standards of architecture and workmanship.'],
        ['Apartment buildings', 'Rental and owner-occupied apartments for private owners, investors and cooperatives, from concept design to handover to the residents.', '/projekte/?kategorie=wohnen', 'areal', 'Rental and owner-occupied apartments for owners, investors and cooperatives.'],
        ['Conversion & refurbishment', 'Additional storeys, modernisation and repairs. We survey the existing building carefully, allow realistic contingencies and plan the sequence so that the building can stay occupied or in operation.', '/projekte/?art=sanierung,umbau', 'umbau', 'Extra storeys, modernisation and repairs to existing buildings.'],
      ],
    },
    leistungen: { title: 'Services: construction management, project management, owner’s representation', desc: 'Consulting & valuation, development & delivery, aftercare, marketing & sales: the full-service offering of DH Baumanagement AG for residential, commercial and industrial buildings.', h1: 'Our expertise: full-service delivery', lead: 'We support you through every stage of your property, from the first assessment through design and construction to aftercare and marketing. We are independent and represent your interests.', whatH: 'What defines DH Baumanagement AG' },
    projekte: { title: 'Projects & references', desc: 'Reference projects by DH Baumanagement AG: single- and multi-family homes, industrial and commercial buildings, refurbishments and site developments in Central Switzerland and beyond.', h1: 'Projects & references', lead: 'Our references on the map and as a list. You can filter by category, project type, canton and year and switch between cards and table.', all: 'All', grid: 'Cards', table: 'Table', th: ['Project', 'Category', 'Type', 'Location', 'Period', 'Services'], ongoing: 'ongoing', facts: { cat: 'Category', type: 'Project type', loc: 'Location', time: 'Period', serv: 'Our services', client: 'Client', doc: 'Project documentation (PDF, German)' }, auto: (p) => `${p.typ} in ${p.ort}${p.kanton ? ' (' + p.kanton + ')' : ''}, Switzerland, ${p.zeit}. DH Baumanagement AG was responsible for: ${p.leist}.`, more: 'More projects', back: 'All projects' },
    wissen: { title: 'Insights: construction management, commercial building, site development', desc: 'Practical knowledge for building owners in Switzerland: construction costs, SIA phases, procurement models, commercial and industrial building, site development, refurbishment, acceptance and defects.', h1: 'Insights for building owners', lead: 'Practical articles on project management, construction management, costs, schedules and contracts in Switzerland, for small and large projects alike.', min: 'min read', brief: 'In brief', faq: 'Frequently asked questions', related: 'Read on', updated: 'Updated', by: 'Technical responsibility: Martin Dahinden, dipl. Techniker HF Hochbau, DH Baumanagement AG', disclaimer: 'This article provides general information and does not replace advice on your specific case. Standards, laws and benchmark figures may change.' },
    tools: { title: 'Online calculators for building owners', desc: 'Free calculators: rough construction cost estimate, site potential, project duration. Benchmark values for Switzerland.', h1: 'Online calculators', lead: 'Three calculators for a first assessment. The results are benchmarks. For reliable figures we are glad to look at your project in person.', open: 'Open calculator', discuss: 'Discuss the result with us', note: 'Benchmark values without guarantee. Location, ground conditions, fit-out standard, market situation and regulations in the individual case are decisive.' },
    kontakt: { title: 'Contact', desc: 'Get in touch with DH Baumanagement AG: Dorfstrasse 3, 6022 Grosswangen, Switzerland, phone +41 41 982 01 45. Reply within one working day.', h1: 'Let’s talk about your project', lead: 'Tell us briefly about your project; a few key points are enough. The first conversation is free of charge, and we will get back to you within one working day.', f: { name: 'Name', firma: 'Company (optional)', email: 'Email', tel: 'Phone (for a call back)', pflicht: '* Required field', waehlen: 'Please select', hint: 'What, where, by when? You can send plans and documents by email afterwards.', art: 'Type of project', arts: ['New commercial / industrial building', 'Conversion / refurbishment, commercial', 'Site development', 'New residential building', 'Conversion / refurbishment, residential', 'Consulting / valuation', 'Contractor / supplier', 'Other'], msg: 'Your message', send: 'Send enquiry', privacy: 'By submitting you agree that we process your details to answer your enquiry.' }, findH: 'Where to find us', thanksH: 'Thank you for your message!', thanks: 'We have received your message. We will get back to you by email or phone within one working day.', eilt: 'Is it urgent? Call us:', weiter: 'In the meantime', refs: 'View references', profil: 'Company profile (PDF)', rechner: 'Estimate construction cost' },
    profil: { h: 'Download our company documentation', p: 'Our profile with services and contact details as a PDF, either with a reference list or as a portfolio with all projects and images.', b: 'Company profile (PDF)', b1: 'With reference list (PDF)', b2: 'Portfolio with images (PDF)', vol: 'Construction volume' },
    cta: { h: 'Planning a construction project?', p: 'A first conversation costs nothing and often answers the key questions on cost, schedule and approach.', b: 'Discuss your project' },
    footer: { legal: 'Legal notice & privacy', rights: 'All rights reserved.' },
    legal: { title: 'Legal notice & privacy', h1: 'Legal notice & privacy' },
    nf: { h: 'Page not found', p: 'The page you are looking for does not exist (any more).', b: 'Back to home' },
    crumbHome: 'Home',
  },
};
