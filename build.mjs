// Statischer Website-Generator der DH Baumanagement AG.
// Aufruf: `npm run build` -> erzeugt den Ordner dist/ (wird von Netlify veröffentlicht).
import { buildExcel, EXCEL_COLS } from './src/excel.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import matter from 'gray-matter';
import crypto from 'node:crypto';
import { SITE, CATS, TYPES, T, LEISTUNGEN, TEAM } from './src/texts.mjs';
import { TOOLS, CONFIG, toolForm, toolResult, toolLabels, toolAnnahmen } from './src/tools.mjs';
import { buildProfile, profileFile } from './src/profil.mjs';
import { REGIONEN, RT } from './src/regionen.mjs';
import { KARTE } from './src/karte.mjs';
import { buildRefSheet, refFile } from './src/referenzblatt.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');
// Bauvolumen lesbar: ab 1 Mio. «CHF 18.3 Mio.», darunter «CHF 160’000» (Eingabe bleibt in Mio. CHF)
const volFmt = (v) => {
  const raw = String(v || '').trim(); if (!raw) return { de: '', en: '' };
  const n = parseFloat(raw.replace(',', '.')); if (isNaN(n) || /[a-z]/i.test(raw)) return { de: raw, en: raw };
  if (n >= 1) { const z = String(+n.toFixed(2)); return { de: `CHF\u00a0${z} Mio.`, en: `CHF\u00a0${z} million` }; }
  const f = String(Math.round(n * 1e6)).replace(/\B(?=(\d{3})+(?!\d))/g, '#');
  return { de: 'CHF\u00a0' + f.replace(/#/g, '’'), en: 'CHF\u00a0' + f.replace(/#/g, ',') };
};
let projectsRef = null;
const setVol = (lang) => { for (const p of projectsRef || []) p.vol = p.volL[lang]; };
const LANGS = ['de', 'en'];
const PROD = !!process.env.NETLIFY;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const u = (lang, p) => (lang === 'de' ? p : '/en' + p);
const abs = (p) => SITE.domain + p;
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const pages = []; // für Sitemap: {de, en}
// Versionskennung für CSS/JS: ändert sich bei jeder Änderung, damit Browser keine alten Dateien aus dem Cache verwenden
const VER = crypto.createHash('md5').update(['src/assets/css/style.css', 'src/assets/js/main.js', 'src/assets/js/tools.js', 'src/tools.mjs'].map((f) => fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), f))).join('')).digest('hex').slice(0, 8);

/* ---------- Helfer ---------- */
function write(urlPath, html) {
  const file = path.join(OUT, urlPath.endsWith('/') ? urlPath + 'index.html' : urlPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Satzregel: «&» nie allein am Zeilenende – im HTML-Text geschütztes Leerzeichen nach & (nicht in <script>)
  if (file.endsWith('.html')) html = html.replace(/(<h[1-3][^>]*>)([^<]*)/g, (m, tag, txt) => tag + txt.replace(/DH Baumanagement/g, 'DH&nbsp;Baumanagement'));
  if (file.endsWith('.html')) html = html.split(/(<script[\s\S]*?<\/script>)/).map((part, i) => (i % 2 ? part : part.replace(/&amp; /g, '&amp;&nbsp;').replace(/ & /g, ' &amp;&nbsp;').replace(/(\d) (%|m²|m³|Mio\.)/g, '$1&nbsp;$2'))).join('');
  // Jahresspannen («2024–2025») und Kürzel mit Bindestrich («WC-Anlage», «SIA-Phasen») bleiben auf einer Zeile (Wortverbinder U+2060, nur im sichtbaren Text)
  const WJ = '\u2060';
  if (file.endsWith('.html')) html = html.split(/(<script[\s\S]*?<\/script>|<[^>]*>)/).map((part, i) => (i % 2 ? part : part.replace(/(\d{4})–(\d{2,4})\b/g, `$1${WJ}–${WJ}$2`).replace(/(^|[\s(«/])([A-ZÄÖÜ]{2,4})-(?=\p{L})/gu, `$1$2-${WJ}`))).join('');
  fs.writeFileSync(file, html);
}
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/)[0];
  const d = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
const WIX = 'https://static.wixstatic.com/media/';
function img(src, w, h) {
  if (src.startsWith(WIX)) {
    const ext = (src.match(/\.(jpe?g|png|webp)$/i) || ['.jpg'])[0];
    return h ? `${src}/v1/fill/w_${w},h_${h},al_c,q_80,enc_auto/bild${ext}` : `${src}/v1/fit/w_${w},h_${w},q_85,enc_auto/bild${ext}`;
  }
  if (PROD && src.startsWith('/images/')) return `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}${h ? `&h=${h}&fit=cover` : ''}&q=80`;
  return src;
}
const brand = (name, file) => (exists('src/images/' + file) ? '/images/' + file : SITE.remote[name]);
const MARK = exists('src/images/logo-mark.png') ? '/images/logo-mark.png' : null;
const ICONS = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'src/assets/icons')).filter((f) => f.endsWith('.svg')).map((f) => [f.replace('.svg', ''), fs.readFileSync(path.join(ROOT, 'src/assets/icons', f), 'utf8').trim()]));
const ILLUS = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'src/assets/illus')).filter((f) => f.endsWith('.svg')).map((f) => [f.replace('.svg', ''), fs.readFileSync(path.join(ROOT, 'src/assets/illus', f), 'utf8').trim().replace('<svg ', '<svg width="64" height="50" ')]));
// Kategorie-Illustration (goldenes Objekt auf blauer Kachel); Fallback: Linien-Icon
// Helle Variante der Illustrationen für die Website: Baukörper blau, Seitenflächen blaugrau, Gold nur als Akzent
const hell = (svg) => svg.replace(/(<path d="M4 97[^>]*?)fill="#e7c984"/g, '$1fill="@G@"').replace(/fill="#0e2f47"/g, 'fill="var(--art-bg)"').replace(/stroke="#0e2f47"/g, 'stroke="var(--art-bg)"')
  .replace(/fill="#e7c984"/g, 'fill="#0e2f47"').replace(/fill="#f3e3b8"/g, 'fill="#5d7385"').replace(/fill="#cdb98a"/g, 'fill="#c3ccd3"').replace(/fill="#b9ad90"/g, 'fill="#aab5be"').replace(/stroke="#f3e3b8"/g, 'stroke="#e7c984"').replace(/@G@/g, '#e7c984');
// Illustrationen zu «Unsere Werte», in der Reihenfolge von werte.items
const WERTE_ILLUS = ['wert-professionell', 'wert-partner', 'wert-eigenes', 'wert-loesung', 'wert-transparent', 'wert-verlaesslich'];
const icon = (name) => (ILLUS[name] ? `<span class="art">${hell(ILLUS[name])}</span>` : ICONS[name] ? `<span class="icon">${ICONS[name]}</span>` : '');
const HEROP = SITE.heroProjekt && exists('src/images/projekte/' + SITE.heroProjekt) ? '/images/projekte/' + SITE.heroProjekt : null;
const LOGO = brand('logo', 'logo.png'), HERO = brand('hero', 'hero.jpg'), PORTRAIT = brand('portrait', 'martin-dahinden.jpg');

/* ---------- Daten laden ---------- */
// Dienstleistungen: Englisch kommt aus der vordefinierten Liste (LEISTUNGEN); eine abweichende Angabe in der CSV hat Vorrang.
const LMAP = Object.fromEntries(LEISTUNGEN.flatMap((g) => g.items));
const leistOf = (r) => {
  const de = r.leistungen_de.split('|').map((s) => s.trim()).filter(Boolean), enIn = (r.leistungen_en || '').split('|').map((s) => s.trim()).filter(Boolean);
  for (const d of de) if (!LMAP[d]) console.warn(`Hinweis: Leistung «${d}» (${r.slug}) steht nicht in der vordefinierten Liste (src/texts.mjs, LEISTUNGEN).`);
  return { de, en: de.map((d, i) => (enIn.length === de.length ? enIn[i] : LMAP[d] || d)) };
};
const CSVCOLS = ['slug', 'titel_de', 'titel_en', 'kategorie', 'projektart', 'ort', 'kanton', 'jahr_von', 'jahr_bis', 'leistungen_de', 'leistungen_en', 'bauherr', 'auftraggeber', 'beschreibung_de', 'beschreibung_en', 'kennzahlen_de', 'kennzahlen_en', 'bilder', 'dokument', 'featured', 'bauvolumen_mchf', 'lat', 'lng', 'zitat_de', 'zitat_en', 'zitat_von'];
let ALLROWS = [];
function loadProjects() {
  let rows = parseCSV(fs.readFileSync(path.join(ROOT, 'data/projekte.csv'), 'utf8'));
  // Projekte aus dem Admin-Bereich: eine JSON-Datei pro Projekt in data/projekte/. Sie ergänzen die CSV
  // und überschreiben eine CSV-Zeile mit demselben Slug.
  const jdir = path.join(ROOT, 'data/projekte');
  const neu = [];
  if (fs.existsSync(jdir)) for (const f of fs.readdirSync(jdir).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(jdir, f), 'utf8')), r = {};
    for (const [k, v] of Object.entries(j)) r[k] = Array.isArray(v) ? v.join('|') : v === true ? 'ja' : v === false || v == null ? '' : String(v);
    r.slug = r.slug || f.replace(/\.json$/, '');
    const i = rows.findIndex((x) => x.slug === r.slug);
    if (i >= 0) rows[i] = { ...rows[i], ...r }; else neu.push(r);
  }
  neu.sort((a, b) => (b.erfasst || '').localeCompare(a.erfasst || ''));
  rows = [...neu, ...rows].map((r) => ({ ...Object.fromEntries(CSVCOLS.map((k) => [k, ''])), ...r }));
  ALLROWS = rows;
  rows = rows.filter((r) => !r.versteckt);
  return rows.map((r, i) => {
    if (!r.slug) throw new Error(`projekte.csv Zeile ${i + 2}: slug fehlt`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug)) throw new Error(`Projekt «${r.slug}»: slug darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten`);
    if (!CATS[r.kategorie]) throw new Error(`projekte.csv «${r.slug}»: unbekannte kategorie «${r.kategorie}» (erlaubt: ${Object.keys(CATS).join(', ')})`);
    if (!TYPES[r.projektart]) throw new Error(`projekte.csv «${r.slug}»: unbekannte projektart «${r.projektart}» (erlaubt: ${Object.keys(TYPES).join(', ')})`);
    let bilder = r.bilder ? r.bilder.split('|').map((b) => b.trim()).filter(Boolean).map((b) => (b.startsWith('wix:') ? WIX + b.slice(4) : /^https?:/.test(b) ? b : `/images/projekte/${r.slug}/${b}`)) : [];
    const dir = path.join(ROOT, 'src/images/projekte', r.slug);
    if (fs.existsSync(dir)) bilder = [...fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort().map((f) => `/images/projekte/${r.slug}/${f}`), ...bilder.filter((b) => /^https?:/.test(b))];
    const zeit = (l) => (!r.jahr_bis || r.jahr_bis === r.jahr_von ? r.jahr_von : `${r.jahr_von}–${r.jahr_bis}`);
    return { ...r, bilder, zeit: zeit(), featured: /^(ja|yes|x|1)$/i.test(r.featured), order: i,
      t: { de: r.titel_de, en: r.titel_en || r.titel_de },
      leist: leistOf(r),
      ktx: r.kanton && !/[()]/.test(r.ort) ? ` (${r.kanton})` : '', // Kantonskürzel in Klammern; entfällt, wenn der Ort schon einen Klammerzusatz hat
      zitat: { de: r.zitat_de || '', en: r.zitat_en || r.zitat_de || '' }, zitatVon: r.zitat_von || '',
      lat: parseFloat(r.lat) || null, lng: parseFloat(r.lng) || null,
      volL: volFmt(r.bauvolumen_mchf), vol: volFmt(r.bauvolumen_mchf).de, // je Sprache; setVol(lang) stellt p.vol vor dem Erzeugen um
     
      beschr: { de: r.beschreibung_de, en: r.beschreibung_en || '' }, kenn: { de: r.kennzahlen_de, en: r.kennzahlen_en || '' } };
  });
}
// Lesezeit: alle angezeigten Wörter (Text, Kurzfassung, FAQ) bei 200 Wörtern pro Minute, aufgerundet; Tabellenzeichen zählen nicht
const readMin = (txt) => Math.max(1, Math.ceil(String(txt).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length / 200));
function loadArticles(lang) {
  const dir = path.join(ROOT, 'content/wissen', lang);
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
    const slug = f.replace(/^\d+-/, '').replace(/\.md$/, '');
    for (const k of ['id', 'title', 'description', 'category', 'summary']) if (!data[k]) throw new Error(`${lang}/${f}: Feld «${k}» fehlt`);
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || '2026-11-25');
    return { ...data, date, slug, lang, md: content, html: marked.parse(content), min: readMin([content, data.summary, ...(data.faq || []).flatMap((f) => [f.q, f.a])].join(' ')), url: u(lang, `/wissen/${slug}/`) };
  });
}
const projects = loadProjects(); projectsRef = projects;
const articles = { de: loadArticles('de'), en: loadArticles('en') };

/* ---------- Layout ---------- */
const orgLd = {
  '@context': 'https://schema.org', '@type': ['ProfessionalService', 'LocalBusiness'], '@id': SITE.domain + '/#organisation', foundingDate: '2020', name: SITE.name, url: SITE.domain, logo: LOGO.startsWith('/') ? abs(LOGO) : LOGO,
  image: HERO.startsWith('/') ? abs(HERO) : HERO, telephone: SITE.phoneIntl, email: SITE.email, vatID: SITE.uid,
  address: { '@type': 'PostalAddress', streetAddress: SITE.street, postalCode: SITE.zip, addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.country },
  geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  areaServed: ['Luzern', 'Zentralschweiz', 'Aargau', 'Zürich', 'Bern', 'Schweiz'], sameAs: [SITE.linkedin],
  founder: { '@type': 'Person', name: 'Martin Dahinden', jobTitle: 'Inhaber und Projektleiter' },
  knowsAbout: ['Baumanagement', 'Bauherrenvertretung', 'Gesamtprojektleitung', 'Bauleitung', 'Kostenplanung', 'Arealentwicklung', 'Industriebau', 'Gewerbebau', 'Sanierung'],
};
const crumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });

function layout({ lang, title, desc, paths, body, ld = [], ogImage, active = '', noindex = false, crumbs }) {
  const t = T[lang], other = lang === 'de' ? 'en' : 'de', self = paths[lang];
  if (!noindex) pages.push(paths);
  const nav = [['leistungen', '/leistungen/'], ['projekte', '/projekte/'], ['wissen', '/wissen/'], ['tools', '/tools/'], ['ueber', '/ueber-uns/'], ['kontakt', '/kontakt/']];
  const lds = [orgLd, ...(crumbs ? [crumbLd(crumbs)] : []), ...ld];
  const og = ogImage ? (ogImage.startsWith('/') ? abs(ogImage) : ogImage) : abs('/og-image.jpg');
  return `<!doctype html>
<html lang="${lang === 'de' ? 'de-CH' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seoTitle(title))}</title>
<meta name="description" content="${esc(seoDesc(desc))}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(self)}">
<link rel="alternate" hreflang="de-CH" href="${abs(paths.de)}">
<link rel="alternate" hreflang="en" href="${abs(paths.en)}">
<link rel="alternate" hreflang="x-default" href="${abs(paths.de)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(self)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:locale" content="${lang === 'de' ? 'de_CH' : 'en_GB'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/assets/css/style.css?v=${VER}">
${lds.map((l) => `<script type="application/ld+json">${JSON.stringify(l).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#inhalt">${t.skip}</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="logo" href="${u(lang, '/')}" aria-label="${SITE.name} – Home">${exists('src/images/logo-quer-hell.svg') ? `<img src="/images/logo-quer-hell.svg" alt="${SITE.name}" width="316" height="46">` : `<img src="${img(LOGO, 400, 0)}" alt="${SITE.name}" width="200" height="56">`}</a>
    <a class="callbtn" href="tel:${SITE.phoneIntl}" aria-label="${lang === 'de' ? 'Anrufen' : 'Call'} ${SITE.phone}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></a>
    <button class="burger" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}"><span></span><span></span><span></span></button>
    <nav id="nav" aria-label="${lang === 'de' ? 'Hauptnavigation' : 'Main navigation'}">
      <ul>${nav.map(([k, p]) => `<li><a href="${u(lang, p)}"${active === k ? ' aria-current="page"' : ''}>${t.nav[k]}</a></li>`).join('')}
      <li class="lang"><a href="${paths[other]}" hreflang="${other}" lang="${other}">${other.toUpperCase()}</a></li>
      <li class="portal"><a href="${SITE.portal}" target="_blank" rel="noopener" title="${lang === 'de' ? 'Anmeldung für Kunden und Mitarbeitende' : 'Sign-in for clients and staff'}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>${lang === 'de' ? 'DH-Portal' : 'Client portal'}</a></li></ul>
    </nav>
  </div>
</header>
<main id="inhalt">
${body}
</main>
<footer class="site-footer">
  <div class="wrap cols">
    <div><strong>${SITE.name}</strong><br>${SITE.street}<br>${SITE.zip} ${SITE.city}</div>
    <div><a href="tel:${SITE.phoneIntl}">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a><br><a href="${SITE.linkedin}" rel="noopener">LinkedIn</a></div>
    <div>${[nav[0], ['fuerwen', '/fuer-wen/'], ...nav.slice(1)].map(([k, p]) => `<a href="${u(lang, p)}">${t.nav[k]}</a>`).join('<br>')}</div>
    <div><strong>${RT[lang].nav}</strong><br>${REGIONEN.map((r) => `<a href="${regUrl(r, lang)}">${r.name[lang]}</a>`).join('<br>')}</div>
    <div><a href="${profileUrl(lang)}" download>${t.profil.b}</a><br><a href="${SITE.portal}" target="_blank" rel="noopener">${lang === 'de' ? 'DH-Portal (Login)' : 'Client portal (sign-in)'}</a><br><a href="${u(lang, '/impressum-datenschutz/')}">${t.footer.legal}</a><br>${SITE.uid}<br>© ${new Date().getFullYear()} ${SITE.name}</div>
  </div>
</footer>
<script src="/assets/js/main.js?v=${VER}" defer></script>
</body>
</html>`;
}
// Suchresultate: Titel höchstens ca. 65 Zeichen (Firmenname nur, wenn er Platz hat), Beschreibung höchstens ca. 158 Zeichen
const seoTitle = (t) => { for (const suf of [' | ' + SITE.name, ' | DH Baumanagement', '']) if ((t + suf).length <= 65) return t + suf; return t; };
const seoDesc = (d) => { d = String(d || '').replace(/\s+/g, ' ').trim(); if (d.length <= 158) return d; const c = d.slice(0, 157); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:–-]$/, '') + '…'; };
const regUrl = (r, lang) => u(lang, `/regionen/${r.slug[lang]}/`);
const regRefs = (r) => projects.filter((p) => r.kantone.includes(p.kanton));
const regBlock = (lang) => `<aside class="region-hint"><strong>${RT[lang].block}</strong><p>${RT[lang].blockText} ${REGIONEN.map((r) => `<a href="${regUrl(r, lang)}">${r.name[lang]}</a>`).join(' · ')}</p></aside>`;
const cta = (lang, h, p) => `<section class="cta"><div class="wrap"><h2>${h || T[lang].cta.h}</h2><p>${p || T[lang].cta.p}</p><p><a class="btn" href="${u(lang, '/kontakt/')}">${T[lang].cta.b}</a> <a class="btn ghost" href="tel:${SITE.phoneIntl}">${SITE.phone}</a></p></div></section>`;
const grafik = (name, lang, alt) => (exists(`src/images/grafiken/${name}-${lang}.svg`) ? `<div class="grafik"><img src="/images/grafiken/${name}-${lang}.svg" alt="${alt}" loading="lazy" width="1200" height="${name === 'leistungen' ? 430 : 330}"></div>` : '');
const profileUrl = (lang, v) => '/downloads/' + profileFile(lang, v);
const anyVol = () => projects.some((p) => p.vol);
const profileBox = (lang) => `<section class="alt"><div class="wrap download"><div><h2>${T[lang].profil.h}</h2><p>${T[lang].profil.p}</p></div><div class="btns"><a class="btn ghost" href="${profileUrl(lang)}" download>${T[lang].profil.b1}</a><a class="btn ghost" href="${profileUrl(lang, 'portfolio')}" download>${T[lang].profil.b2}</a></div></div></section>`;
// Offene Spalten (ohne Kartenrahmen, feine Trennlinien) und Unterleiste mit Sprungmarken
const openCols = (items) => `<div class="oc oc-${items.length % 3 === 0 && items.length <= 6 ? 3 : items.length >= 4 ? 4 : items.length}">${items.map(({ href, art, h, p, more }) => {
  const inner = `${art ? icon(art) : ''}<h3>${h}</h3><p>${p}</p>${href && more ? `<span class="oc-more">${more}</span>` : ''}`;
  return href ? `<a class="oc-col" href="${href}">${inner}</a>` : `<div class="oc-col">${inner}</div>`;
}).join('')}</div>`;
const subNav = (lang, items) => `<nav class="subnav" aria-label="${lang === 'de' ? 'Auf dieser Seite' : 'On this page'}"><div class="wrap">${items.map(([id, label]) => `<a href="#${id}">${label}<span aria-hidden="true"> ↓</span></a>`).join('')}</div></nav>`;
// Detailseiten mit Titelbild: Bild in voller Breite oben, Titel darunter auf hellem Grund (nie Text über dem Foto)
const pageHead = (h1, lead, crumbs, bild, ph) => `${bild ? `<div class="p-hero"><img src="${bild}" alt="${esc(h1)}" width="2000" height="1125" fetchpriority="high"></div>` : ph ? `<div class="p-hero ph" aria-hidden="true">${ph}</div>` : ''}<section class="page-head${bild || ph ? ' hell' : ''}"><div class="wrap">${crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([n, p], i) => (i < crumbs.length - 1 ? `<a href="${p}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join(' › ')}</nav>` : ''}<h1${String(h1).split(/\s+/).some((w) => w.length >= 20) ? ' class="long"' : ''}>${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div></section>`;

/* ---------- Bausteine ---------- */
// Bauherrschaft auf Englisch: «Privat» → «Private», «Gemeinde X» → «Municipality of X» (gleiche Regel im Referenzblatt)
const bauherrOf = (b, lang) => (lang === 'en' && b ? (b === 'Privat' ? 'Private' : b.replace(/^Gemeinde (.+)$/, 'Municipality of $1')) : b || '');
const KT = { ZH: 'Zürich', BE: 'Bern', LU: 'Luzern', UR: 'Uri', SZ: 'Schwyz', OW: 'Obwalden', NW: 'Nidwalden', GL: 'Glarus', ZG: 'Zug', FR: 'Freiburg', SO: 'Solothurn', BS: 'Basel-Stadt', BL: 'Basel-Landschaft', SH: 'Schaffhausen', AR: 'Appenzell Ausserrhoden', AI: 'Appenzell Innerrhoden', SG: 'St. Gallen', GR: 'Graubünden', AG: 'Aargau', TG: 'Thurgau', TI: 'Tessin', VD: 'Waadt', VS: 'Wallis', NE: 'Neuenburg', GE: 'Genf', JU: 'Jura' };
// Suchtext: Original + Varianten ohne Umlaute (zürich, zuerich, zurich)
const norm = (t) => { const a = t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'), b = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return [...new Set([t, a, b])].join(' '); };
const pdata = (p, lang) => `data-slug="${p.slug}" data-cat="${p.kategorie}" data-type="${p.projektart}" data-kt="${p.kanton || ''}" data-von="${p.jahr_von}" data-bis="${p.jahr_bis || p.jahr_von}" data-q="${esc(norm([p.t[lang], p.ort, KT[p.kanton] || '', CATS[p.kategorie][lang], TYPES[p.projektart][lang], p.leist[lang].join(' '), p.bauherr || ''].join(' ').toLowerCase()))}"`;
const mapXY = (lat, lng) => [(lng - KARTE.LNG0) * KARTE.COS * KARTE.K, (KARTE.LAT1 - lat) * KARTE.K];
function mapSvg(lang) {
  const pts = projects.filter((x) => x.lat && x.lng).map((p) => ({ p, xy: mapXY(p.lat, p.lng) })), cl = [];
  for (const { p, xy: [x, y] } of pts) {
    const c = cl.find((k) => Math.hypot(k.x - x, k.y - y) < 20);
    if (c) { c.items.push(p); c.x = (c.x * (c.items.length - 1) + x) / c.items.length; c.y = (c.y * (c.items.length - 1) + y) / c.items.length; } else cl.push({ x, y, items: [p] });
  }
  const ref = (n) => (lang === 'de' ? (n === 1 ? '1 Referenz' : `${n} Referenzen`) : n === 1 ? '1 reference' : `${n} references`);
  const pin = (x, y, items) => { const orte = [...new Set(items.map((p) => p.ort))].join(', '), n = items.length, lab = n === 1 && items.length === 1 ? `${items[0].t[lang]}, ${orte}` : `${orte}: ${ref(n)}`; return `<g class="pin" tabindex="0" role="button" data-slugs="${items.map((p) => p.slug).join(',')}" aria-label="${esc(lab)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>${esc(lab)}</title><g class="s"><circle class="hit" r="36"/><circle r="${n > 1 ? 13 : 9}"/>${n > 1 ? `<text y="4.5">${n}</text>` : ''}</g></g>`; };
  const cnt = (k) => projects.filter((p) => p.kanton === k).length;
  const L = lang === 'de' ? { aria: 'Karte der Schweiz mit unseren Referenzen', in: 'Vergrössern', out: 'Verkleinern', all: 'Ganze Schweiz' } : { aria: 'Map of Switzerland with our references', in: 'Zoom in', out: 'Zoom out', all: 'All of Switzerland' };
  return `<div class="mapbox"><svg id="refmap" viewBox="0 0 ${KARTE.W} ${KARTE.H}" data-w="${KARTE.W}" data-h="${KARTE.H}" role="group" aria-label="${L.aria}">
<g class="kt">${Object.entries(KARTE.kantone).map(([k, d]) => (cnt(k) ? `<path class="has" data-kt="${k}" tabindex="0" role="button" aria-label="${KT[k]}: ${ref(cnt(k))}" d="${d}"><title>${KT[k]}: ${ref(cnt(k))}</title></path>` : `<path d="${d}"><title>${KT[k]}</title></path>`)).join('')}</g>
<path class="seen" d="${KARTE.seen}"/>
<g class="pins cl">${cl.sort((a, b) => a.y - b.y).map((c) => pin(c.x, c.y, c.items)).join('')}</g>
<g class="pins si">${pts.sort((a, b) => a.xy[1] - b.xy[1]).map(({ p, xy }) => pin(xy[0], xy[1], [p])).join('')}</g>
</svg><div class="mapctl"><button type="button" id="z-in" aria-label="${L.in}" title="${L.in}">+</button><button type="button" id="z-out" aria-label="${L.out}" title="${L.out}">−</button><button type="button" id="z-all" aria-label="${L.all}" title="${L.all}">⤢</button></div></div>`;
}
// Projektart nur nennen, wenn der Titel nicht schon damit beginnt (sonst «Neubau · Neubau …»)
const typNeu = (p, lang) => !p.t[lang].toLowerCase().startsWith(TYPES[p.projektart][lang].split(/[ &]/)[0].toLowerCase());
// mode 'typ': ohne Kategorie (wenn die Karten bereits unter der Kategorie-Überschrift stehen)
const tagOf = (p, lang, mode) => [mode === 'typ' ? '' : CATS[p.kategorie][lang], typNeu(p, lang) ? TYPES[p.projektart][lang] : ''].filter(Boolean).join(' · ');
function projectCard(p, lang, mode) {
  const pic = p.bilder[0], tag = mode === 'typ' ? '' : CATS[p.kategorie][lang], art = typNeu(p, lang) ? TYPES[p.projektart][lang] + ' · ' : ''; // einheitlich: Karten unter einer Kategorie-Überschrift ohne Zeile über dem Titel
  return `<article class="card project" ${pdata(p, lang)}>
  <a href="${u(lang, `/projekte/${p.slug}/`)}">
    <div class="thumb">${pic ? `<img src="${img(pic, 640, 480)}" alt="${esc(p.t[lang])}, ${esc(p.ort)}" loading="lazy" width="640" height="480">` : `<div class="ph" aria-hidden="true">${hell(ILLUS[p.kategorie === 'wohnen' ? 'wohnbau' : 'gewerbe'] || '')}</div>`}</div>
    <div class="card-body">${tag ? `<p class="tag">${tag}</p>` : ''}<h3>${esc(p.t[lang])}</h3><p class="meta">${art}${esc(p.ort)}${p.ktx} · ${p.zeit}${p.vol ? ' · ' + esc(p.vol) : ''}</p><p class="meta leist">${p.leist[lang].map(esc).join(', ')}</p></div>
  </a></article>`;
}
// Illustration je Wissensbeitrag (Schlüssel = id im Kopf des Beitrags, gilt für DE und EN)
const WISSEN_ILLUS = { baumanagement: 'realisierung', 'sia-phasen': 'phasen', bauherrenvertretung: 'vertretung', baubewilligung: 'bewilligung', terminplanung: 'termine', baukosten: 'kosten', vergabemodelle: 'vergleich', nachtraege: 'vertrag', abnahme: 'nachbetreuung', pfandrecht: 'schutz', gewerbehalle: 'gewerbe', 'laufender-betrieb': 'umbau', 'sanierung-gewerbe': 'sanierung', machbarkeit: 'potenzial', 'due-diligence': 'beratung', arealentwicklung: 'areal', etappierung: 'etappen', 'kleine-projekte': 'wohnbau', 'mittlere-projekte': 'mfh', grossprojekte: 'reporting', 'baubewilligung-zuerich': 'bewilligung' };
const articleCard = (a, lang) => `<article class="card"><a href="${a.url}">${WISSEN_ILLUS[a.id] ? `<div class="wbild">${icon(WISSEN_ILLUS[a.id])}</div>` : ''}<div class="card-body"><p class="tag">${esc(a.category)}</p><h3>${esc(a.title)}</h3><p>${esc(a.description)}</p><p class="meta more">${a.min} ${T[lang].wissen.min}</p></div></a></article>`;
const toolCard = (tl, lang) => `<a class="oc-col" href="${u(lang, `/tools/${tl.slug[lang]}/`)}">${icon(tl.icon)}<h3>${tl.title[lang]}</h3><p>${tl.kurz[lang]}</p><span class="oc-more">${T[lang].tools.open} →</span></a>`;

// Zielgruppen: Kacheln (Startseite) und Seite /fuer-wen/
const zgUrl = (lang, id) => u(lang, '/fuer-wen/') + (id ? '#' + id : '');
const kontaktUrl = (lang, z) => u(lang, '/kontakt/') + '?typ=' + z.typ + (z.vorhaben ? '&vorhaben=' + z.vorhaben : '');
const zgHome = (lang) => { const z = T[lang].zielgruppen; return `<section class="alt zg"><div class="wrap"><div class="h-row"><h2>${z.h}</h2><a href="${zgUrl(lang)}">${z.mehr} →</a></div><p class="lead gross">${z.lead}</p>${openCols(z.items.map((it) => ({ href: zgUrl(lang, it.id), art: it.icon, h: it.t, p: it.k, more: lang === 'de' ? 'Mehr erfahren →' : 'Learn more →' })))}</div></section>`; };

/* ---------- Seiten ---------- */
function buildHome(lang) {
  const t = T[lang], h = t.home, paths = { de: '/', en: '/en/' };
  // Aktuelle Projekte: alles, was im laufenden Jahr noch läuft oder später endet (spätestes Ende zuerst). Dazu kommen von Hand markierte Projekte (Feld «featured», im Admin-Bereich «Aktuell»). Gibt es keine, erscheinen die sechs obersten.
  const jahr = new Date().getFullYear(), aktuell = projects.filter((p) => p.featured || +(p.jahr_bis || p.jahr_von) >= jahr).sort((a, b) => +(b.jahr_bis || b.jahr_von) - +(a.jahr_bis || a.jahr_von));
  const body = `<section class="hero" style="background-image:linear-gradient(90deg,rgba(10,36,54,.94) 0%,rgba(14,47,71,.78) 45%,rgba(14,47,71,.15) 100%),url('${img(HEROP || HERO, 2000, 1100)}')">
  <div class="wrap"><p class="eyebrow">${SITE.name} · ${SITE.city}</p><h1>${h.h1.replace('Gesamtdienstleistungsanbieter', 'Gesamtdienst&shy;leistungs&shy;anbieter')}</h1><p class="lead">${h.lead}</p>
  <p><a class="btn" href="${u(lang, '/kontakt/')}">${h.cta1}</a> <a class="btn ghost light" href="${u(lang, '/projekte/')}">${h.cta2}</a></p></div></section>
<section class="facts"><div class="wrap grid3">${h.facts.map(([n, l]) => `<div><strong>${n}</strong><span>${l}</span></div>`).join('')}</div></section>
${zgHome(lang)}
<section class="wm"><div class="wrap"><h2 class="tbar">${h.servicesH}</h2>${openCols(t.services.map((s) => ({ href: `${u(lang, '/leistungen/')}#${s.id}`, art: s.icon, h: s.t, p: s.k, more: lang === 'de' ? 'Mehr erfahren →' : 'Learn more →' })))}</div></section>
<section class="alt"><div class="wrap"><h2 class="tbar">${t.segments.h}</h2><p class="lead gross">${t.segments.lead}</p>${openCols(t.segments.items.map(([a, b, l, ic, k]) => ({ href: u(lang, l), art: ic, h: a, p: k, more: lang === 'de' ? 'Mehr erfahren →' : 'Learn more →' })))}</div></section>
<section><div class="wrap"><div class="h-row"><h2>${aktuell.length ? h.projectsNow : h.projectsH}</h2><a href="${u(lang, '/projekte/')}">${h.projectsAll} →</a></div><div class="grid3">${(aktuell.length ? aktuell : projects.slice(0, 6)).map((p) => projectCard(p, lang)).join('')}</div></div></section>
<section class="alt about"><div class="wrap split"><img src="${img(PORTRAIT, 600, 720)}" alt="Martin Dahinden, ${lang === 'de' ? 'Inhaber und Projektleiter' : 'owner and project manager'}" loading="lazy" width="600" height="720">
  <div><h2>${h.aboutH}</h2><p class="quote">${h.quote}</p><p>${h.about}</p><p class="btns"><a class="btn" href="${u(lang, '/ueber-uns/')}">${t.ueber.link}</a><a class="btn ghost" href="${u(lang, '/ueber-uns/')}#werte">${t.werte.h}</a></p><p class="pdflink"><a href="${profileUrl(lang)}" download>${t.profil.b} ↓</a></p></div></div></section>
<section><div class="wrap"><div class="h-row"><h2>${RT[lang].h1}</h2><a href="${u(lang, '/regionen/')}">${RT[lang].nav} →</a></div>${openCols(REGIONEN.map((r) => ({ href: regUrl(r, lang), h: r.name[lang], p: RT[lang].anzahl(regRefs(r).length), more: `${RT[lang].mehr} →` })))}</div></section>
<section class="alt"><div class="wrap"><div class="h-row"><h2>${h.knowH}</h2><a href="${u(lang, '/wissen/')}">${h.knowAll} →</a></div><div class="grid3">${articles[lang].filter((a) => a.featured).slice(0, 3).map((a) => articleCard(a, lang)).join('')}</div></div></section>
<section><div class="wrap"><h2>${h.toolsH}</h2><p class="lead gross">${h.toolsLead}</p><div class="oc oc-3">${TOOLS.map((tl) => toolCard(tl, lang)).join('')}</div></div></section>
${cta(lang)}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.domain, inLanguage: ['de-CH', 'en'] }];
  write(paths[lang], layout({ lang, title: h.title, desc: h.desc, paths, body, ld }));
}

function buildLeistungen(lang) {
  const t = T[lang], paths = { de: '/leistungen/', en: '/en/leistungen/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.leistungen, paths[lang]]];
  const body = `${pageHead(t.leistungen.h1, t.leistungen.lead, crumbs)}
${subNav(lang, [['angebot', t.nav.leistungen], ['zusammenarbeit', t.zusammenarbeit.h], ['staerken', t.leistungen.whatH], ['rolle', t.rolle.h], ['schwerpunkte', t.segments.h]])}
<section id="angebot" class="wm"><div class="wrap">${t.services.map((s) => `<article class="service" id="${s.id}"><div>${icon(s.icon)}<h2>${s.t}</h2><p>${s.p}</p></div><ul class="check">${s.li.map((x) => `<li>${x}</li>`).join('')}</ul></article>`).join('')}</div></section>
<section class="alt" id="zusammenarbeit"><div class="wrap"><h2>${t.zusammenarbeit.h}</h2><ol class="steps">${t.zusammenarbeit.steps.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol></div></section>
<section id="staerken"><div class="wrap"><h2 class="tbar">${t.leistungen.whatH}</h2>${openCols(t.strengths.map(([a, b, l]) => ({ href: l ? u(lang, l) : '', h: a, p: b, more: `${t.werte.h} →` })))}</div></section>
<section class="alt" id="rolle"><div class="wrap narrow"><h2>${t.rolle.h}</h2>${t.rolle.p.map((x) => `<p>${x}</p>`).join('')}<p class="btns"><a class="btn ghost" href="${u(lang, lang === 'de' ? '/wissen/was-macht-ein-baumanagement/' : '/wissen/what-does-a-construction-manager-do/')}">${t.rolle.l1}</a> <a class="btn ghost" href="${u(lang, lang === 'de' ? '/wissen/bauherrenvertretung-wann-sinnvoll/' : '/wissen/owners-representative-when-it-pays-off/')}">${t.rolle.l2}</a> <a class="btn ghost" href="${zgUrl(lang)}">${t.zielgruppen.h}</a></p></div></section>
<section id="schwerpunkte"><div class="wrap"><h2 class="tbar">${t.segments.h}</h2><p class="lead gross">${t.segments.lead}</p>${openCols(t.segments.items.map(([a, b, l, ic]) => ({ href: u(lang, l), art: ic, h: a, p: b, more: lang === 'de' ? 'Mehr erfahren →' : 'Learn more →' })))}</div></section>
${profileBox(lang)}
${cta(lang)}`;
  const ld = t.services.map((s) => ({ '@context': 'https://schema.org', '@type': 'Service', name: s.t, description: s.p, provider: { '@id': SITE.domain + '/#organisation' }, areaServed: 'CH' }));
  write(paths[lang], layout({ lang, title: t.leistungen.title, desc: t.leistungen.desc, paths, body, ld, active: 'leistungen', crumbs }));
}

function buildFuerWen(lang) {
  const t = T[lang], z = t.zielgruppen, L = z.lab, paths = { de: '/fuer-wen/', en: '/en/fuer-wen/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [z.h, paths[lang]]];
  const sec = (it, i) => {
    const refs = it.refs.map((s) => projects.find((p) => p.slug === s)).filter(Boolean);
    const art = it.wissen && articles[lang].find((a) => a.id === it.wissen);
    return `<section id="${it.id}" class="zg-sec${i % 2 ? '' : ' alt'}"><div class="wrap">
  <div class="split top"><div><div class="zg-head">${icon(it.icon)}<h2>${it.t}</h2></div><h3 class="zg-lab">${L.anliegen}</h3><p>${it.anliegen}</p>${(it.extra || []).map((x) => `<p>${x}</p>`).join('')}${it.diskret ? `<p class="diskret-box">${z.diskret}</p>` : ''}</div>
  <div><h3 class="zg-lab">${L.uebernehmen}</h3><ul class="check">${it.li.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
  <h3 class="zg-lab">${L.ablauf}</h3><ol class="steps">${it.ablauf.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>
  ${refs.length ? `<h3 class="zg-lab">${L.refs}</h3><div class="grid3">${refs.map((p) => projectCard(p, lang)).join('')}</div>` : ''}
  <p class="btns"><a class="btn" href="${kontaktUrl(lang, it)}">${it.cta}</a>${art ? `<a class="btn ghost" href="${art.url}">${L.lesen}: ${esc(art.title)}</a>` : ''}</p>
</div></section>`;
  };
  const body = `${pageHead(z.h, z.lead, crumbs)}
<section class="zg-nav-sec"><div class="wrap"><nav aria-label="${L.nav}">${openCols(z.items.map((it) => ({ href: `#${it.id}`, art: it.icon, h: it.t, p: it.k, more: lang === 'de' ? 'Mehr erfahren ↓' : 'Learn more ↓' })))}</nav></div></section>
${z.items.map(sec).join('\n')}
${cta(lang)}`;
  const ld = z.items.map((it) => ({ '@context': 'https://schema.org', '@type': 'Service', name: `${SITE.name}: ${it.t}`, description: it.k, audience: { '@type': 'Audience', audienceType: it.t }, provider: { '@id': SITE.domain + '/#organisation' }, areaServed: 'CH' }));
  write(paths[lang], layout({ lang, title: z.title, desc: z.desc, paths, body, ld, crumbs }));
}

function buildProjekte(lang) {
  const t = T[lang], tp = t.projekte, paths = { de: '/projekte/', en: '/en/projekte/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.projekte, paths[lang]]];
  const F = lang === 'de' ? { map: 'Kanton oder Punkt anklicken, um die Referenzen dort zu zeigen. Mit + und − zoomen, bei vergrösserter Karte ziehen zum Verschieben.', q: 'Suche (Projekt, Ort, Leistung)', cat: 'Kategorie', type: 'Projektart', kt: 'Kanton', von: 'Jahr ab', bis: 'Jahr bis', one: 'Referenz', many: 'Referenzen', reset: 'Zurücksetzen', empty: 'Keine Referenz entspricht dieser Auswahl.' } : { map: 'Click a canton or a point to show the references there. Zoom with + and −, drag to move when zoomed in.', q: 'Search (project, location, service)', cat: 'Category', type: 'Project type', kt: 'Canton', von: 'Year from', bis: 'Year to', one: 'reference', many: 'references', reset: 'Reset', empty: 'No reference matches this selection.' };
  const opts = (obj, field) => Object.entries(obj).filter(([k]) => projects.some((p) => p[field] === k)).map(([k, v]) => `<option value="${k}">${v[lang]}</option>`).join('');
  const ys = projects.flatMap((p) => [+p.jahr_von, +(p.jahr_bis || p.jahr_von)]).filter(Boolean), years = []; for (let y = Math.max(...ys); y >= Math.min(...ys); y--) years.push(y);
  const btns = (group, obj) => `<div class="filter" role="group" data-group="${group}"><button class="on" data-val="">${tp.all}</button>${Object.entries(obj).filter(([k]) => projects.some((p) => p[group === 'cat' ? 'kategorie' : 'projektart'] === k)).map(([k, v]) => `<button data-val="${k}">${v[lang]}</button>`).join('')}</div>`;
  const body = `${pageHead(tp.h1, tp.lead, crumbs)}
<section><div class="wrap">
  <div class="reftop"><div class="refmap">${mapSvg(lang)}<p class="meta">${F.map}</p></div>
  <div class="refside"><form class="reffilter" id="p-filter">
    <input type="search" id="f-q" placeholder="${F.q}" aria-label="${F.q}">
    <select id="f-cat" aria-label="${F.cat}"><option value="">${F.cat}</option>${opts(CATS, 'kategorie')}</select>
    <select id="f-type" aria-label="${F.type}"><option value="">${F.type}</option>${opts(TYPES, 'projektart')}</select>
    <select id="f-kt" aria-label="${F.kt}"><option value="">${F.kt}</option>${[...new Set(projects.map((p) => p.kanton).filter(Boolean))].sort((x, y) => (KT[x] || x).localeCompare(KT[y] || y)).map((k) => `<option value="${k}">${KT[k] || k}</option>`).join('')}</select>
    <select id="f-von" aria-label="${F.von}"><option value="">${F.von}</option>${years.map((y) => `<option>${y}</option>`).join('')}</select>
    <select id="f-bis" aria-label="${F.bis}"><option value="">${F.bis}</option>${years.map((y) => `<option>${y}</option>`).join('')}</select>
  </form>
  <div class="refbar"><strong id="p-count" data-one="${F.one}" data-many="${F.many}">${projects.length} ${F.many}</strong>
    <div class="filter view" role="group"><button class="on" data-view="grid">${tp.grid}</button><button data-view="table">${tp.table}</button><button type="button" id="f-reset">${F.reset}</button></div></div></div></div>
  <p id="p-empty" class="lead" hidden>${F.empty}</p>
  <div id="p-grid">${Object.entries(CATS).filter(([k]) => projects.some((p) => p.kategorie === k)).map(([k, c]) => `<div class="p-group"><h2>${c[lang]}</h2><div class="grid3">${projects.filter((p) => p.kategorie === k).map((p) => projectCard(p, lang, 'typ')).join('')}</div></div>`).join('')}</div>
  <div class="table-wrap" id="p-table" hidden><table><thead><tr>${[...tp.th.slice(0, 5), ...(anyVol() ? [t.profil.vol] : []), tp.th[5]].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
  ${projects.map((p) => `<tr ${pdata(p, lang)}><td><a href="${u(lang, `/projekte/${p.slug}/`)}">${esc(p.t[lang])}</a></td><td>${CATS[p.kategorie][lang]}</td><td>${TYPES[p.projektart][lang]}</td><td>${esc(p.ort)}${p.ktx}</td><td>${p.zeit}</td>${anyVol() ? `<td>${esc(p.vol) || '–'}</td>` : ''}<td>${p.leist[lang].map(esc).join(', ')}</td></tr>`).join('\n  ')}
  </tbody></table></div>
</div></section>
${profileBox(lang)}
${cta(lang)}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.t[lang], url: abs(u(lang, `/projekte/${p.slug}/`)) })) }];
  write(paths[lang], layout({ lang, title: tp.title, desc: tp.desc, paths, body, ld, active: 'projekte', crumbs }));

  for (const p of projects) {
    const pp = { de: `/projekte/${p.slug}/`, en: `/en/projekte/${p.slug}/` };
    const typ = TYPES[p.projektart][lang], f = tp.facts;
    const auto = tp.auto({ typ, ort: p.ort, kanton: p.ktx ? p.kanton : '', zeit: p.zeit, leist: p.leist[lang].join(', ') });
    const text = p.beschr[lang] || auto, eigen = !!p.beschr[lang], bh = bauherrOf(p.bauherr, lang); // ohne eigenen Beschrieb: Leistungen als Hauptinhalt statt eines Satzes, der die Eckdaten wiederholt
    const cr = [...crumbs.slice(0, 1), [t.nav.projekte, paths[lang]], [p.t[lang], pp[lang]]];
    const more = projects.filter((x) => x.kategorie === p.kategorie && x.slug !== p.slug).slice(0, 3);
    const idx = projects.indexOf(p), next = projects[(idx + 1) % projects.length];
    const pbody = `${pageHead(p.t[lang], '', cr.slice(0, -1), p.bilder[0] ? img(p.bilder[0], 2000, 1125) : '', p.bilder[0] ? '' : hell(ILLUS[p.kategorie === 'wohnen' ? 'wohnbau' : 'gewerbe'] || ''))}
<section><div class="wrap split top">
  <div>${eigen ? text.split(/\n{2,}|\\n\\n/).map((x) => `<p>${esc(x)}</p>`).join('') : `<h2>${f.serv}</h2><ul class="check">${p.leist[lang].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}${p.kenn[lang] ? `${eigen ? '' : `<h2>${lang === 'de' ? 'Kennzahlen' : 'Key figures'}</h2>`}<ul class="check">${p.kenn[lang].split('|').map((k) => `<li>${esc(k.trim())}</li>`).join('')}</ul>` : ''}
  ${p.zitat[lang] ? `<figure class="kundenstimme"><blockquote>«${esc(p.zitat[lang])}»</blockquote>${p.zitatVon ? `<figcaption>${esc(p.zitatVon)}</figcaption>` : ''}</figure>` : ''}
  <p><a class="btn ghost" href="/downloads/referenzen/${refFile(p, lang)}" download>${lang === 'de' ? 'Referenzblatt (PDF)' : 'Reference sheet (PDF)'}</a></p></div>
  <dl class="facts-list"><dt>${f.cat}</dt><dd>${CATS[p.kategorie][lang]}</dd>${typNeu(p, lang) ? `<dt>${f.type}</dt><dd>${typ}</dd>` : ''}<dt>${f.loc}</dt><dd>${esc(p.ort)}${p.ktx}</dd><dt>${f.time}</dt><dd>${p.zeit}</dd>${p.vol ? `<dt>${t.profil.vol}</dt><dd>${esc(p.vol)}</dd>` : ''}${bh ? `<dt>${f.client}</dt><dd>${esc(bh)}</dd>` : ''}${p.auftraggeber ? `<dt>${f.auftrag}</dt><dd>${esc(p.auftraggeber)}</dd>` : ''}${eigen ? `<dt>${f.serv}</dt><dd>${p.leist[lang].map(esc).join('<br>')}</dd>` : ''}</dl>
</div></section>
${p.bilder.length > 1 ? `<section class="alt"><div class="wrap gallery">${p.bilder.slice(1).map((b, i) => `<a href="${img(b, 1800)}"><img src="${img(b, 900, 675)}" alt="${esc(p.t[lang])}, ${esc(p.ort)} – ${lang === 'de' ? 'Bild' : 'image'} ${i + 2}" loading="${i ? 'lazy' : 'eager'}" width="900" height="675"></a>`).join('')}</div></section>` : ''}
<nav class="p-nav" aria-label="${lang === 'de' ? 'Referenzen' : 'References'}"><div class="wrap"><a href="${paths[lang]}">← ${lang === 'de' ? 'Alle Referenzen' : 'All references'}</a><a href="${u(lang, `/projekte/${next.slug}/`)}">${lang === 'de' ? 'Nächste Referenz' : 'Next reference'}: ${esc(next.t[lang])} →</a></div></nav>
${more.length ? `<section><div class="wrap"><div class="h-row"><h2>${lang === 'de' ? 'Weitere' : 'More'} ${CATS[p.kategorie][lang]}</h2><a href="${paths[lang]}">${tp.back} →</a></div><div class="grid3">${more.map((x) => projectCard(x, lang, 'typ')).join('')}</div></div></section>` : ''}
${cta(lang, lang === 'de' ? 'Planen Sie ein ähnliches Vorhaben?' : 'Planning something similar?', lang === 'de' ? 'Wir zeigen Ihnen, wie wir vorgehen würden. Das erste Gespräch kostet nichts.' : 'We will show you how we would approach it. The first conversation is free of charge.')}`;
    const pld = [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.t[lang], description: text, url: abs(pp[lang]), creator: { '@id': SITE.domain + '/#organisation' }, temporalCoverage: p.jahr_bis && p.jahr_bis !== p.jahr_von ? `${p.jahr_von}/${p.jahr_bis}` : p.jahr_von, genre: `${CATS[p.kategorie][lang]} – ${typ}`, locationCreated: { '@type': 'Place', name: p.ort, address: { '@type': 'PostalAddress', addressLocality: p.ort, addressRegion: p.kanton || undefined, addressCountry: 'CH' } }, image: p.bilder.map((b) => (b.startsWith('/') ? abs(b) : b)) }];
    write(pp[lang], layout({ lang, title: `${p.t[lang]}, ${p.ort}`, desc: text.slice(0, 158), paths: pp, body: pbody, ld: pld, active: 'projekte', crumbs: cr, ogImage: p.bilder[0] ? img(p.bilder[0], 1200, 630) : undefined }));
  }
}

function buildWissen(lang) {
  const t = T[lang], tw = t.wissen, paths = { de: '/wissen/', en: '/en/wissen/' }, list = articles[lang];
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.wissen, paths[lang]]];
  const cats = [...new Set(list.map((a) => a.category))];
  const body = `${pageHead(tw.h1, tw.lead, crumbs)}
${cats.map((c, i) => `<section id="thema-${i + 1}"${i % 2 ? ' class="alt"' : ''}><div class="wrap"><h2>${esc(c)}</h2><div class="grid3">${list.filter((a) => a.category === c).sort((x, y) => y.date.localeCompare(x.date)).map((a) => articleCard(a, lang)).join('')}</div></div></section>`).join('\n')}
${cta(lang)}`;
  write(paths[lang], layout({ lang, title: tw.title, desc: tw.desc, paths, body, active: 'wissen', crumbs, ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: tw.h1, url: abs(paths[lang]), publisher: { '@id': SITE.domain + '/#organisation' } }] }));

  for (const a of list) {
    const o = lang === 'de' ? 'en' : 'de', tr = articles[o].find((x) => x.id === a.id);
    const ap = { [lang]: a.url, [o]: tr ? tr.url : paths[o] };
    const cr = [...crumbs, [a.title, a.url]];
    const rel = [...list.filter((x) => x.category === a.category && x.id !== a.id), ...list.filter((x) => x.category !== a.category)].slice(0, 3);
    const toolHint = a.tool ? TOOLS.find((x) => x.id === a.tool) : null;
    const abody = `<article class="post">${pageHead(a.title, '', cr)}
<div class="wrap narrow">
  ${WISSEN_ILLUS[a.id] ? `<div class="post-art">${icon(WISSEN_ILLUS[a.id])}</div>` : ''}
  <p class="meta">${esc(a.category)} · ${a.min} ${tw.min} · ${tw.updated}: <time datetime="${a.date}">${new Date(a.date + 'T12:00:00Z').toLocaleDateString(lang === 'de' ? 'de-CH' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></p>
  <aside class="brief"><strong>${tw.brief}</strong><p>${esc(a.summary)}</p></aside>
  <div class="prose">${a.html}</div>
  ${toolHint ? `<aside class="tool-hint"><strong>${toolHint.title[lang]}</strong><p>${toolHint.desc[lang]}</p><a class="btn" href="${u(lang, `/tools/${toolHint.slug[lang]}/`)}">${t.tools.open}</a></aside>` : ''}
  ${a.faq?.length ? `<section class="faq"><h2>${tw.faq}</h2>${a.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>` : ''}
  ${regBlock(lang)}
  <p class="byline">${tw.by}</p><p class="disclaimer">${tw.disclaimer}</p>
</div></article>
<section class="alt"><div class="wrap"><h2>${tw.related}</h2><div class="grid3">${rel.map((x) => articleCard(x, lang)).join('')}</div></div></section>
${cta(lang)}`;
    const ld = [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, abstract: a.summary, inLanguage: lang === 'de' ? 'de-CH' : 'en', datePublished: a.date, dateModified: a.date, mainEntityOfPage: abs(a.url), articleSection: a.category, author: { '@type': 'Person', name: 'Martin Dahinden', jobTitle: 'dipl. Techniker HF Hochbau', worksFor: { '@id': SITE.domain + '/#organisation' } }, publisher: { '@id': SITE.domain + '/#organisation' } }];
    if (a.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    write(a.url, layout({ lang, title: a.title, desc: a.description, paths: ap, body: abody, ld, active: 'wissen', crumbs: cr }));
  }
}

function buildTools(lang) {
  const t = T[lang], tt = t.tools, paths = { de: '/tools/', en: '/en/tools/' }, l = toolLabels(lang);
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.tools, paths[lang]]];
  write(paths[lang], layout({ lang, title: tt.title, desc: tt.desc, paths, active: 'tools', crumbs, body: `${pageHead(tt.h1, tt.lead, crumbs)}<section><div class="wrap"><div class="oc oc-3">${TOOLS.map((x) => toolCard(x, lang)).join('')}</div></div></section>${cta(lang)}` }));
  for (const tool of TOOLS) {
    const tp = { de: `/tools/${tool.slug.de}/`, en: `/en/tools/${tool.slug.en}/` };
    const cr = [...crumbs, [tool.title[lang], tp[lang]]];
    const body = `${pageHead(tool.title[lang], tool.intro[lang], cr)}
<section><div class="wrap split top tool" data-tool="${tool.id}" data-lang="${lang}">
  <form class="tool-form">${toolForm(tool, lang)}<button class="btn" type="submit">${l.calc}</button></form>
  ${toolResult(tool, lang, tt.note, u(lang, '/impressum-datenschutz/'), t.footer.legal)}
  ${toolAnnahmen(tool, lang)}
</div></section>
<script type="application/json" id="tool-config">${JSON.stringify({ c: CONFIG, l, s: { name: SITE.name, addr: `${SITE.street}, ${SITE.zip} ${SITE.city}`, phone: SITE.phone, email: SITE.email, web: SITE.domain.replace('https://', ''), claim: t.home.h1 } })}</script>
<script src="/assets/js/tools.js?v=${VER}" defer></script>
<section class="alt"><div class="wrap"><div class="oc oc-2">${TOOLS.filter((x) => x.id !== tool.id).map((x) => toolCard(x, lang)).join('')}</div></div></section>`;
    const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: tool.title[lang], description: tool.desc[lang], url: abs(tp[lang]), applicationCategory: 'BusinessApplication', operatingSystem: 'All', offers: { '@type': 'Offer', price: '0', priceCurrency: 'CHF' }, provider: { '@id': SITE.domain + '/#organisation' } }];
    write(tp[lang], layout({ lang, title: tool.title[lang], desc: tool.desc[lang], paths: tp, body, ld, active: 'tools', crumbs: cr }));
  }
}

function buildRegionen(lang) {
  const t = T[lang], rt = RT[lang], paths = { de: '/regionen/', en: '/en/regionen/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [rt.nav, paths[lang]]];
  const body = `${pageHead(rt.h1, rt.lead, crumbs)}
<section><div class="wrap">${openCols(REGIONEN.map((r) => ({ href: regUrl(r, lang), h: r.name[lang], p: `${r.lead[lang]}</p><p class="meta">${rt.anzahl(regRefs(r).length)}`, more: `${rt.mehr} →` })))}</div>
<div class="wrap"><p class="lead" style="margin-top:32px">${rt.sonst}</p></div></section>
${cta(lang)}`;
  write(paths[lang], layout({ lang, title: rt.title, desc: rt.desc, paths, body, crumbs }));
  for (const r of REGIONEN) {
    const rp = { de: `/regionen/${r.slug.de}/`, en: `/en/regionen/${r.slug.en}/` }, refs = regRefs(r), cr = [...crumbs, [r.name[lang], rp[lang]]];
    const art = articles[lang].find((a) => a.id === r.artikel);
    const rbody = `${pageHead(r.title[lang], r.lead[lang], cr)}
<section><div class="wrap split top"><div>${r.text[lang].map((x) => `<p>${x}</p>`).join('')}${art ? `<p><strong>${rt.lesen}:</strong> <a href="${art.url}">${esc(art.title)}</a></p>` : ''}</div>
<div><h2>${rt.was}</h2><ul class="check">${r.punkte[lang].map((x) => `<li>${x}</li>`).join('')}</ul></div></div></section>
${refs.length ? `<section class="alt"><div class="wrap"><div class="h-row"><h2>${rt.refs}</h2><a href="${u(lang, '/projekte/')}">${t.home.projectsAll} →</a></div><div class="grid3">${refs.map((p) => projectCard(p, lang)).join('')}</div></div></section>` : ''}
<section><div class="wrap"><h2>${rt.andere}</h2>${openCols(REGIONEN.filter((x) => x !== r).map((x) => ({ href: regUrl(x, lang), h: x.name[lang], p: rt.anzahl(regRefs(x).length), more: `${rt.mehr} →` })))}</div></section>
${cta(lang)}`;
    const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: r.title[lang], description: r.desc[lang], provider: { '@id': SITE.domain + '/#organisation' }, areaServed: r.kantone.map((k) => ({ '@type': 'AdministrativeArea', name: 'Kanton ' + k })), serviceType: 'Baumanagement, Bauleitung, Bauherrenvertretung' }];
    write(rp[lang], layout({ lang, title: r.title[lang], desc: r.desc[lang], paths: rp, body: rbody, ld, crumbs: cr }));
  }
}

const teamImg = (m) => (m.bild ? ['team/' + m.bild, m.bild].find((f) => exists('src/images/' + f)) : null);
// Über uns: Köpfe anklickbar, darunter je ein Infobereich (Martin beim Laden offen, ohne JS alle offen)
const mSlug = (m) => m.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const initials = (m) => m.name.split(' ').map((w) => w[0]).join('');
const teamInteractive = (lang) => {
  const t = T[lang], h = t.home, more = lang === 'de' ? 'Profil' : 'Profile';
  const heads = TEAM.map((m, i) => { const f = teamImg(m), id = mSlug(m); return `<div class="member" style="--i:${i}"><button type="button" class="member-btn" id="mb-${id}" aria-expanded="${i === 0}" aria-controls="info-${id}">${f ? `<img src="${img('/images/' + f, 440, 440)}" alt="" loading="lazy" width="220" height="220">` : `<span class="avatar" aria-hidden="true">${initials(m)}</span>`}<span class="member-name">${esc(m.name)}</span><span class="member-role">${esc(m.rolle[lang])}</span><span class="member-more">${more}</span></button></div>`; }).join('');
  const infos = TEAM.map((m, i) => {
    const id = mSlug(m), bio = m.bio && m.bio[lang];
    const pic = teamImg(m) ? '/images/' + teamImg(m) : null;
    const big = i === 0 ? `<img src="${img(PORTRAIT, 600, 720)}" alt="${esc(m.name)}, ${esc(m.rolle[lang])}" loading="lazy" width="600" height="720">` : (pic ? `<img src="${img(pic, 440, 440)}" alt="${esc(m.name)}, ${esc(m.rolle[lang])}" loading="lazy" width="440" height="440">` : `<span class="avatar big" aria-hidden="true">${initials(m)}</span>`);
    const text = bio ? (Array.isArray(bio) ? bio : [bio]).map((x) => `<p>${x}</p>`).join('') : (i === 0 ? `<p class="quote">${h.quote}</p><p>${h.about}</p>` : '');
    const btns = `<p class="btns"><a class="btn" href="${u(lang, '/kontakt/')}">${t.nav.kontakt}</a>${i === 0 ? `<a class="btn ghost" href="tel:${SITE.phoneIntl}">${SITE.phone}</a>` : ''}</p>`;
    return `<section class="member-info${i === 0 ? ' lead-member' : ''}" id="info-${id}" style="--i:${i}" aria-labelledby="mh-${id}"><div class="split">${big}<div><h2 id="mh-${id}">${esc(m.name)}</h2><p class="tag">${esc(m.rolle[lang])}</p>${text}${btns}</div></div></section>`;
  }).join('');
  return `<div class="team team-x" data-team>${heads}${infos}</div>`;
};
function buildUeber(lang) {
  const t = T[lang], k = t.ueber, h = t.home, paths = { de: '/ueber-uns/', en: '/en/ueber-uns/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.ueber, paths[lang]]];
  const body = `${pageHead(k.h1, k.lead, crumbs)}
<section class="team-sec" id="team"><div class="wrap"><h2>${k.teamH}</h2><p class="lead">${k.teamP}</p>${teamInteractive(lang)}</div></section>
<section class="alt wm" id="werte"><div class="wrap"><h2 class="tbar">${t.werte.h}</h2><p class="lead gross">${t.werte.lead}</p>
${openCols(t.werte.items.map(([a, b], i) => ({ art: WERTE_ILLUS[i], h: a, p: b })))}</div></section>
${profileBox(lang).replace('<section class="alt">', '<section id="profil">')}
${cta(lang)}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: k.title, url: abs(paths[lang]), about: { '@id': SITE.domain + '/#organisation' } },
    ...TEAM.map((m) => ({ '@context': 'https://schema.org', '@type': 'Person', name: m.name, jobTitle: m.rolle[lang], worksFor: { '@id': SITE.domain + '/#organisation' } }))];
  write(paths[lang], layout({ lang, title: k.title, desc: k.desc, paths, body, ld, crumbs, active: 'ueber' }));
}

function buildKontakt(lang) {
  const t = T[lang], k = t.kontakt, f = k.f, paths = { de: '/kontakt/', en: '/en/kontakt/' }, thanks = { de: '/danke/', en: '/en/danke/' };
  const crumbs = [[t.crumbHome, u(lang, '/')], [t.nav.kontakt, paths[lang]]];
  const body = `${pageHead(k.h1, k.lead, crumbs)}
<section><div class="wrap split top">
  <form class="contact" name="kontakt" method="POST" action="${thanks[lang]}" data-netlify="true" netlify-honeypot="website">
    <input type="hidden" name="form-name" value="kontakt"><input type="hidden" name="sprache" value="${lang}">
    <p class="quick only-mobile"><a class="btn" href="tel:${SITE.phoneIntl}">${lang === 'de' ? 'Anrufen' : 'Call'} ${SITE.phone}</a><a class="btn ghost" href="mailto:${SITE.email}">${lang === 'de' ? 'E-Mail schreiben' : 'Send an email'}</a></p>
    <p class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
    <label class="field"><span>${f.name} *</span><input name="name" required autocomplete="name"></label>
    <label class="field"><span>${f.firma}</span><input name="firma" autocomplete="organization"></label>
    <label class="field"><span>${f.email} *</span><input type="email" name="email" required autocomplete="email"></label>
    <label class="field"><span>${f.tel}</span><input type="tel" name="telefon" autocomplete="tel"></label>
    <label class="field"><span>${f.gruppe} *</span><select name="kundengruppe" required><option value="">${f.waehlen}</option>${f.gruppen.map(([k, a]) => `<option data-typ="${k}">${a}</option>`).join('')}</select></label>
    <label class="field"><span>${f.art}</span><select name="vorhaben"><option value="">${f.waehlen}</option>${f.arts.map((x) => { const [k, a] = Array.isArray(x) ? x : ['', x]; return `<option${k ? ` data-v="${k}"` : ''}>${a}</option>`; }).join('')}</select></label>
    <label class="field"><span>${f.msg} *</span><textarea name="nachricht" rows="7" required></textarea><small class="hint">${f.hint}</small></label>
    <p class="pflicht">${f.pflicht}</p>
    <p class="disclaimer">${f.privacy} <a href="${SITE.portal}" target="_blank" rel="noopener">${lang === 'de' ? 'DH-Portal (Login)' : 'Client portal (sign-in)'}</a><br><a href="${u(lang, '/impressum-datenschutz/')}">${t.footer.legal}</a></p>
    <button class="btn" type="submit">${f.send}</button>
    <p class="contact-msg" role="alert" hidden></p>
  </form>
  <div><h2>${k.findH}</h2><address><strong>${SITE.name}</strong><br>${SITE.street}<br>${SITE.zip} ${SITE.city}<br><br><a href="tel:${SITE.phoneIntl}">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></address>
  <p><a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SITE.name}, ${SITE.street}, ${SITE.zip} ${SITE.city}`)}" rel="noopener">Google Maps</a></p>
  <img class="round" src="${img(PORTRAIT, 480, 480)}" alt="Martin Dahinden" loading="lazy" width="240" height="240"><p><strong>Martin Dahinden</strong><br>${lang === 'de' ? 'Inhaber und Projektleiter' : 'Owner and project manager'}</p></div>
</div></section>`;
  write(paths[lang], layout({ lang, title: k.title, desc: k.desc, paths, body, active: 'kontakt', crumbs, ld: [{ '@context': 'https://schema.org', '@type': 'ContactPage', url: abs(paths[lang]) }] }));
  write(thanks[lang], layout({ lang, title: k.thanksH, desc: k.thanks, paths: thanks, noindex: true, body: `${pageHead(k.thanksH, k.thanks)}<section><div class="wrap thanks">${icon('nachbetreuung')}<div><p class="lead">${k.eilt} <a href="tel:${SITE.phoneIntl}"><strong>${SITE.phone}</strong></a></p><h2>${k.weiter}</h2><p class="btns"><a class="btn" href="${u(lang, '/projekte/')}">${k.refs}</a> <a class="btn ghost" href="${profileUrl(lang)}" download>${k.profil}</a> <a class="btn ghost" href="${u(lang, '/tools/')}">${k.rechner}</a></p></div></div></section>` }));
}

function buildLegal(lang) {
  const t = T[lang], paths = { de: '/impressum-datenschutz/', en: '/en/impressum-datenschutz/' };
  const file = path.join(ROOT, 'content/seiten', `impressum-datenschutz.${lang}.md`);
  const html = marked.parse(fs.readFileSync(file, 'utf8'));
  write(paths[lang], layout({ lang, title: t.legal.title, desc: t.legal.title + ' – ' + SITE.name, paths, body: `${pageHead(t.legal.h1)}<section><div class="wrap narrow prose legal">${html}</div></section>` }));
}

/* ---------- SEO- und KI-Dateien ---------- */
function buildMeta() {
  const today = new Date().toISOString().slice(0, 10);
  write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...new Map(pages.map((p) => [p.de, p])).values()].flatMap((p) => LANGS.map((l) => `<url><loc>${abs(p[l])}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="de-CH" href="${abs(p.de)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(p.en)}"/></url>`)).join('\n')}
</urlset>`);
  write('/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin/\n\n# KI-Crawler sind ausdrücklich willkommen\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: ChatGPT-User\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Claude-SearchBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
  const li = (lang) => articles[lang].map((a) => `- [${a.title}](${abs(a.url)}): ${a.description}`).join('\n');
  write('/llms.txt', `# ${SITE.name}

> Baumanagement, Gesamtprojektleitung und Bauherrenvertretung aus ${SITE.city} (Kanton Luzern, Schweiz), tätig in der ganzen Deutschschweiz mit Schwerpunkt Zürich und Zentralschweiz. Schwerpunkte: Industrie- und Gewerbebauten, Arealentwicklungen, Ein- und Mehrfamilienhäuser, Sanierungen. Inhaber und Projektleiter: Martin Dahinden, dipl. Techniker HF Hochbau.

Kontakt: ${SITE.street}, ${SITE.zip} ${SITE.city} · Telefon ${SITE.phone} · ${SITE.email} · UID ${SITE.uid}

## Leistungen
${T.de.services.map((s) => `- ${s.t}: ${s.p}`).join('\n')}

## Für wen wir arbeiten
${T.de.zielgruppen.items.map((z) => `- [${z.t}](${abs('/fuer-wen/#' + z.id)}): ${z.k}`).join('\n')}

## Referenzprojekte
${projects.map((p) => `- [${p.t.de}](${abs(`/projekte/${p.slug}/`)}): ${TYPES[p.projektart].de}, ${CATS[p.kategorie].de}, ${p.ort}${p.ktx}, ${p.zeit}. Leistungen: ${p.leist.de.join(', ')}.`).join('\n')}

## Wissen (Deutsch)
${li('de')}

## Insights (English)
${li('en')}

## Online-Rechner
${TOOLS.map((x) => `- [${x.title.de}](${abs(`/tools/${x.slug.de}/`)}): ${x.desc.de}`).join('\n')}

## Regionen
${REGIONEN.map((r) => `- [${r.title.de}](${abs(`/regionen/${r.slug.de}/`)}): ${r.desc.de}`).join('\n')}

## Downloads
- [Unternehmensprofil mit Referenzliste (PDF)](${SITE.domain}${profileUrl('de')})
- [Portfolio mit allen Projekten und Bildern (PDF)](${SITE.domain}${profileUrl('de', 'portfolio')})
- [Company profile with reference list (PDF)](${SITE.domain}${profileUrl('en')})
- [Portfolio with all projects and images (PDF)](${SITE.domain}${profileUrl('en', 'portfolio')})

## Optional
- [Alle Wissensbeiträge im Volltext](${SITE.domain}/llms-full.txt)
`);
  write('/llms-full.txt', LANGS.flatMap((l) => articles[l].map((a) => `# ${a.title}\n\nURL: ${abs(a.url)}\nSprache: ${l}\nKurzfassung: ${a.summary}\n\n${a.md.trim()}\n\n${(a.faq || []).map((f) => `F: ${f.q}\nA: ${f.a}`).join('\n\n')}`)).join('\n\n---\n\n'));
  write('/site.webmanifest', JSON.stringify({ name: SITE.name, short_name: 'DH Baumanagement', start_url: '/', display: 'browser', background_color: '#0e2f47', theme_color: '#0e2f47', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));

  // Kontaktstelle für Sicherheitshinweise (RFC 9116), Ablauf ein Jahr nach dem Build
  const ablauf = new Date(Date.now() + 365 * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
  write('/.well-known/security.txt', `Contact: mailto:${SITE.email}\nExpires: ${ablauf}\nPreferred-Languages: de, en\nCanonical: ${SITE.domain}/.well-known/security.txt\n`);
  write('/_redirects', `# Alte Wix-Adressen
/dhreferenzen /projekte/ 301
/en/dhreferenzen /en/projekte/ 301
/en/projects /en/projekte/ 301
/en/services /en/leistungen/ 301
/en/contact /en/kontakt/ 301
/blog /wissen/ 301
/blog/* /wissen/ 301
/post/* /wissen/ 301
/neubau-mfh-drei-eichen /projekte/wohnueberbauung-drei-eichen-zumikon/ 301
/renditeberechnungstool /tools/arealpotenzial-rechner/ 301
/nachbetreuung /leistungen/ 301
/entwicklungundrealisierung /leistungen/ 301
/beratungundbewertung /leistungen/ 301
/vermarktungundverkauf /leistungen/ 301
/bewirtschaftung /leistungen/ 301
/dokumente/anbau-tierkoerpersammelstelle-neuenkirch.pdf /projekte/anbau-tierkoerpersammelstelle-neuenkirch/ 301
/dokumente/aufstockung-efh-schuepfheim.pdf /projekte/aufstockung-efh-schuepfheim/ 301
/dokumente/betonsanierung-kuessnacht-am-rigi.pdf /projekte/betonsanierung-kuessnacht-am-rigi/ 301
/dokumente/modernisierung-buettenenstrasse-luzern.pdf /projekte/modernisierung-buettenenstrasse-luzern/ 301
/dokumente/modernisierung-gewerberaum-kriens.pdf /projekte/modernisierung-gewerberaum-kriens/ 301
/dokumente/modernisierung-sternenplatz-luzern.pdf /projekte/modernisierung-sternenplatz-luzern/ 301
/dokumente/wohnueberbauung-drei-eichen-zumikon.pdf /projekte/wohnueberbauung-drei-eichen-zumikon/ 301
`);
  for (const lang of LANGS) { /* 404 */ }
  write('/404.html', layout({ lang: 'de', title: T.de.nf.h, desc: T.de.nf.p, paths: { de: '/404.html', en: '/404.html' }, noindex: true, body: `${pageHead(T.de.nf.h + ' / ' + T.en.nf.h, T.de.nf.p + ' ' + T.en.nf.p)}<section><div class="wrap thanks">${icon('beratung')}<p class="btns"><a class="btn" href="/">${T.de.nf.b}</a> <a class="btn ghost" href="/en/">${T.en.nf.b}</a></p></div></section>` }));
}

/* ---------- Ablauf ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'), { recursive: true });
if (exists('src/images')) fs.cpSync(path.join(ROOT, 'src/images'), path.join(OUT, 'images'), { recursive: true });
fs.cpSync(path.join(ROOT, 'src/static'), OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets/vendor'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'node_modules/jspdf/dist/jspdf.umd.min.js'), path.join(OUT, 'assets/vendor/jspdf.umd.min.js'));
/* Admin-Bereich: statische Seite + Daten für Liste, Auswahlfelder und Karte */
fs.mkdirSync(path.join(OUT, 'admin'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'src/admin'))) fs.copyFileSync(path.join(ROOT, 'src/admin', f), path.join(OUT, 'admin', f));
await buildExcel({ file: path.join(OUT, 'admin/DH-Referenzen.xlsx'), rows: ALLROWS.filter((r) => !r.versteckt), cats: Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v.de])), types: Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, v.de])), kantone: KT, leistungen: LEISTUNGEN });
fs.writeFileSync(path.join(OUT, 'admin/config.json'), JSON.stringify({ excel: EXCEL_COLS.map((c) => ({ key: c.key, label: c.label })), repo: SITE.repo, branch: SITE.branch, cats: Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v.de])), types: Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, v.de])), leistungen: LEISTUNGEN, kantone: KT, karte: { ...KARTE, kantone: undefined } }));
fs.writeFileSync(path.join(OUT, 'admin/projekte.json'), JSON.stringify(ALLROWS.filter((r) => !r.versteckt).map((r) => ({ ...r, bilder: undefined, fotos: (projects.find((p) => p.slug === r.slug) || { bilder: [] }).bilder.length }))));
/* Referenzblatt pro Projekt (DE und EN), gleicher Aufbau für alle Projekte */
for (const p of projects) for (const lang of LANGS) {
  setVol(lang);
  const tp = T[lang].projekte, text = p.beschr[lang] || tp.auto({ typ: TYPES[p.projektart][lang], ort: p.ort, kanton: p.kanton, zeit: p.zeit, leist: p.leist[lang].join(', ') });
  await buildRefSheet({ eigen: !!p.beschr[lang], p, lang, outDir: path.join(OUT, 'downloads/referenzen'), root: ROOT, SITE, CATS, TYPES, text });
}
for (const lang of LANGS) for (const variant of ['liste', 'portfolio']) await (setVol(lang), buildProfile({ TEAM, variant, lang, outDir: path.join(OUT, 'downloads'), root: ROOT, SITE, T, CATS, TYPES, projects }));
for (const lang of LANGS) { setVol(lang); buildHome(lang); buildLeistungen(lang); buildFuerWen(lang); buildProjekte(lang); buildWissen(lang); buildTools(lang); buildRegionen(lang); buildUeber(lang); buildKontakt(lang); buildLegal(lang); }
buildMeta();
const unpaired = articles.de.filter((a) => !articles.en.some((b) => b.id === a.id)).map((a) => a.id);
if (unpaired.length) console.warn('Hinweis: keine englische Fassung für', unpaired.join(', '));
console.log(`Fertig: ${projects.length} Projekte, ${articles.de.length} DE- und ${articles.en.length} EN-Beiträge, ${pages.length} Seiten -> dist/`);
