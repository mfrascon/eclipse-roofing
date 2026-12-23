// Eclipse Roofing — static site generator (Stitch design → Tailwind).
//   npm run build   → compiles Tailwind and writes the site to ./public
// Edit CONFIG / SERVICES / PROJECTS / REVIEWS below. Brand colors live in tailwind.config.js.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ───────────────────────────── CONFIG (replace placeholders) ─────────────────────────────
const CONFIG = {
  name: 'Eclipse Roofing',
  legalName: 'Eclipse Roofing LLC',          // PLACEHOLDER — confirm legal entity name
  phone: '(505) 550-6229',                   // PLACEHOLDER
  email: 'estimates@example.com',            // PLACEHOLDER
  street: '123 Main Street',                 // PLACEHOLDER
  city: 'Los Lunas',
  state: 'NM',
  zip: '87031',
  license: 'NM Lic #402621',
  hours: ['Monday – Friday', '24/7 emergency response'], // add exact office hours if the client has them
  serviceAreas: ['Sandia Heights', 'Taos', 'Grants', 'Los Lunas', 'Statewide across New Mexico'],
  siteUrl: 'https://www.example.com',        // PLACEHOLDER — used for canonical URLs & sitemap
  formEndpoint: '',                          // e.g. 'https://formspree.io/f/XXXX'. Empty = opens visitor's email app.
};
const tel = CONFIG.phone.replace(/\D/g, '');
const areasShort = 'Sandia Heights, Taos, Grants and across New Mexico';

// Photos: drop files into assets/images/ using these names (jpg, ideally <300 KB, 1600px wide for hero).
// Missing files render a clean placeholder, so the site works before you have photos.
const IMG = {
  hero: "assets/images/hero.jpg",
  metal: "assets/images/project-1.jpg",
  tpo: "assets/images/project-2.jpg",
  tile: "assets/images/project-3.jpg",
  adobe: "assets/images/project-4.jpg",
  shingle: "assets/images/project-5.jpg",
  p6: "assets/images/project-6.jpg",
  parallax: "assets/images/parallax.jpg", // fixed-background band (falls back to hero.jpg, then a gradient)
};
const hasImg = (src) => fs.existsSync(path.join(__dirname, src));
// Fixed-background ("parallax") band: dark scrim over a photo that stays put while the page scrolls.
// Desktop only (md+): iOS/Android ignore background-attachment: fixed, so phones get a normal scrolling background.
const parallaxSrc = [IMG.parallax, IMG.hero].find(hasImg);
const parallaxStyle = `background-image:linear-gradient(rgba(24,28,33,.60),rgba(24,28,33,.72))${parallaxSrc ? `,url('${parallaxSrc}')` : ",linear-gradient(135deg,#2D3136,#7C030D)"}`;
const photo = (src, alt, cls, extra = "") => hasImg(src) ? `<img src="${src}" alt="${alt}" ${extra} class="${cls}">` : "";

const SHOW_PROJECTS = true; // set to true to bring back the Projects page, nav links and home section

// SAMPLE projects — replace with real jobs. category: 'residential' | 'commercial'
const PROJECTS = [
  { category: "residential", img: IMG.metal, alt: "Close-up of standing-seam metal roof panels", title: "Standing-seam metal roof", location: "New Mexico", work: "Metal roofing", blurb: "Metal roof panels installed with clean, straight seams.", notes: "Standing-seam metal roof installation. Add the town, roof size and materials for this job.", tag: "Residential" },
  { category: "commercial", img: IMG.tpo, alt: "White flat roof with mountains in the background", title: "Flat roof system", location: "New Mexico", work: "Flat roof", blurb: "A white flat-roof surface built for New Mexico sun.", notes: "Flat roof system with the Sandia foothills behind. Add the town, roof size and materials for this job.", tag: "Commercial" },
  { category: "residential", img: IMG.tile, alt: "Roofer installing shingles with a nail gun", title: "Shingle & underlayment install", location: "New Mexico", work: "Shingle roofing", blurb: "Underlayment and shingles fastened by our crew.", notes: "Shingle and underlayment installation. Add the town, roof size and materials for this job.", tag: "Residential" },
  { category: "commercial", img: IMG.adobe, alt: "Roofer fitting membrane along a parapet wall", title: "Parapet & membrane flashing", location: "New Mexico", work: "Flashing & membrane", blurb: "Membrane carried up and sealed along the parapet.", notes: "Membrane flashing along a parapet wall. Add the town, roof size and materials for this job.", tag: "Commercial" },
  { category: "residential", img: IMG.shingle, alt: "Stucco parapet cap being repaired", title: "Stucco parapet repair", location: "New Mexico", work: "Parapet repair", blurb: "Cracked stucco cap repaired and sealed.", notes: "Stucco parapet cap repair. Add the town and details for this job.", tag: "Residential" },
  { category: "commercial", img: IMG.p6, alt: "Roofer working on a white membrane roof around a roof vent", title: "Membrane install around vents", location: "New Mexico", work: "Membrane roofing", blurb: "White membrane detailed around roof penetrations.", notes: "Membrane installation detailed around vents. Add the town, roof size and materials for this job.", tag: "Commercial" },
];

// SAMPLE reviews — replace with real customer reviews before launch.
// Real Google reviews (copied verbatim from the Eclipse Roofing, LLC Google listing, 5.0 / 12 reviews).
const REVIEWS = [
  { text: "Great company. Completed a new TPO roof for our house. The crew was always on time and cleaned up after themselves. The roof looks fantastic, and after several extremely heavy thunderstorms and two small snowstorms, it's holding up great and our leak problems have been resolved.", name: "David Littlefield", place: "Google review", url: "https://share.google/kj1BZ9PS6eNNOtrfk" },
  { text: "Excellent service! We got our roof done and 10/10 I would HIGHLY recommend. We are extremely picky with who we hire and they did a phenomenal job. Josué keep up the good work.", name: "Makayla Archibeque", place: "Google review", url: "https://share.google/MY5Sk8mtEHJyoyG2a" },
  { text: "The best local roofing company..honestly responsible and professional", name: "Dora Parra", place: "Google review", url: "https://share.google/IcNLE2OpHOnXYFSmf" },
];
const GOOGLE_REVIEWS_URL = 'https://share.google/MY5Sk8mtEHJyoyG2a'; // paste the client's Google Business review link here

// ───────────────────────────── Shared snippets ─────────────────────────────
const icon = (n, cls = 'text-title-md') => `<span class="material-symbols-outlined ${cls}" aria-hidden="true">${n}</span>`;
const ICON_NAMES = ['apartment', 'arrow_forward', 'call', 'check', 'check_circle', 'close', 'description', 'home', 'location_on', 'mail', 'menu', 'phone_callback', 'photo_camera', 'roofing', 'schedule', 'star', 'thunderstorm', 'verified_user', 'workspace_premium'].sort();
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&family=Instrument+Sans:wght@400;500;600&family=Red+Hat+Mono:wght@500&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=${ICON_NAMES.join(',')}&display=block" rel="stylesheet">`;

const btnPrimary = 'inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2';
const btnSecondary = 'inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low';
const inputCls = 'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary';
const inputIconCls = inputCls.replace('px-gutter-md', 'pl-10 pr-gutter-md');
const wrap = 'max-w-6xl mx-auto px-page-margin';

const NAV = [['index.html#services', 'Services', 'services'], ...(SHOW_PROJECTS ? [['projects.html', 'Projects', 'projects.html']] : []), ['contact.html', 'Contact', 'contact.html']];

const logoMark = (size = 'w-9 h-9') => `<span class="${size} rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">${icon('roofing', 'text-title-lg')}</span>`;

function header(current) {
  const link = ([href, label, key]) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''} class="font-label text-label-lg ${key === current ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'} transition-colors duration-state-change ease-state-change">${label}</a>`;
  return `<header class="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
  <div class="${wrap} h-16 md:h-24 flex items-center justify-between gap-gutter-md">
    <a href="index.html" class="flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" aria-label="${CONFIG.name} home">
      <img src="assets/images/logo.webp" alt="${CONFIG.name}" width="720" height="444" class="h-12 md:h-20 w-auto">
    </a>
    <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-gutter-xl">${NAV.map(link).join('')}</nav>
    <div class="flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
      <a href="tel:+1${tel}" class="hidden lg:inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary tabular-nums">${icon('call', 'text-title-md text-light-primary')}<span>${CONFIG.phone}</span></a>
      <a href="estimate.html" class="hidden md:inline-flex ${btnPrimary} !py-2.5">Free estimate</a>
      <a href="tel:+1${tel}" class="md:hidden inline-flex items-center gap-1 px-3 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md">${icon('call', 'text-label-lg')}<span>Call</span></a>
      <button id="menu-btn" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav" class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">${icon('menu', 'text-title-lg')}</button>
    </div>
  </div>
  <nav id="mobile-nav" hidden aria-label="Mobile navigation" class="md:hidden px-5 py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex flex-col gap-gutter-sm">
    ${NAV.map(([h, l, k]) => `<a href="${h}" class="py-2 font-label text-label-lg ${k === current ? 'text-light-primary' : 'text-light-on-surface'}">${l}</a>`).join('')}
    <a href="estimate.html" class="py-2 font-label text-label-lg ${current === 'estimate.html' ? 'text-light-primary' : 'text-light-on-surface'}">Free estimate</a>
  </nav>
</header>`;
}

const footer = () => `<footer class="bg-light-inverse-surface text-light-inverse-on-surface">
  <div class="${wrap} py-12 flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg border-b border-light-on-surface-variant">
    <div class="flex flex-col gap-gutter-sm"><a href="index.html" class="self-start rounded bg-light-surface-container-lowest p-gutter-md"><img src="assets/images/logo.webp" alt="${CONFIG.name}" width="720" height="444" loading="lazy" class="h-16 w-auto"></a><span class="font-mono text-label-sm opacity-80 tabular-nums">${CONFIG.license}</span></div>
    <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-gutter-lg">
      <a href="index.html#services" class="font-label text-label-md hover:text-light-inverse-primary">Services</a>
      ${SHOW_PROJECTS ? `<a href="projects.html" class="font-label text-label-md hover:text-light-inverse-primary">Projects</a>` : ''}
      <a href="estimate.html" class="font-label text-label-md hover:text-light-inverse-primary">Free Estimate</a>
      <a href="contact.html" class="font-label text-label-md hover:text-light-inverse-primary">Contact</a>
    </nav>
  </div>
  <div class="${wrap} py-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
    <span class="font-label text-label-md opacity-80">© ${new Date().getFullYear()} ${CONFIG.legalName}. Serving ${CONFIG.city} and surrounding New Mexico.</span>
    <span class="font-mono text-label-sm opacity-80 tabular-nums"><a href="tel:+1${tel}">${CONFIG.phone}</a> · <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></span>
  </div>
</footer>`;

function layout({ file, key, title, description, body }) {
  const url = `${CONFIG.siteUrl}/${file === 'index.html' ? '' : file}`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'RoofingContractor', name: CONFIG.name, telephone: CONFIG.phone, email: CONFIG.email, url: CONFIG.siteUrl, logo: `${CONFIG.siteUrl}/assets/images/logo.png`, ...(hasImg(IMG.hero) ? { image: `${CONFIG.siteUrl}/${IMG.hero}` } : {}),
    address: { '@type': 'PostalAddress', streetAddress: CONFIG.street, addressLocality: CONFIG.city, addressRegion: CONFIG.state, postalCode: CONFIG.zip, addressCountry: 'US' },
    foundingDate: '2019', areaServed: CONFIG.serviceAreas, openingHours: CONFIG.hours.join('; '),
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
${hasImg(IMG.hero) ? `<meta property="og:image" content="${CONFIG.siteUrl}/${IMG.hero}">` : ""}
<meta name="theme-color" content="#7C030D">
<link rel="icon" href="assets/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="assets/favicon.png">
${FONTS}
<link rel="stylesheet" href="assets/styles.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<div class="min-h-screen flex flex-col">
${header(key)}
<main class="flex-1">
${body}
</main>
${footer()}
</div>
<script src="assets/main.js" defer></script>
</body>
</html>`;
}

// ───────────────────────────── Form components ─────────────────────────────
const field = (label, name, o = {}) => `<label class="flex flex-col gap-gutter-xs ${o.span || ''}">
  <span class="font-label text-label-md text-light-on-surface">${label}</span>
  ${o.icon ? `<div class="relative flex items-center">${icon(o.icon, 'text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none')}<input type="${o.type || 'text'}" name="${name}" required placeholder="${o.ph || ''}" ${o.ac ? `autocomplete="${o.ac}"` : ''} ${o.inputmode ? `inputmode="${o.inputmode}"` : ''} class="${inputIconCls}"></div>`
    : `<input type="${o.type || 'text'}" name="${name}" required placeholder="${o.ph || ''}" ${o.ac ? `autocomplete="${o.ac}"` : ''} class="${inputCls}">`}
</label>`;
const select = (label, name, options, span = '') => `<label class="flex flex-col gap-gutter-xs ${span}"><span class="font-label text-label-md text-light-on-surface">${label}</span><select name="${name}" class="${inputCls}">${options.map((o) => `<option>${o}</option>`).join('')}</select></label>`;
const textarea = (label, name, ph, rows = 3, required = false) => `<label class="flex flex-col gap-gutter-xs"><span class="font-label text-label-md text-light-on-surface">${label}</span><textarea name="${name}" rows="${rows}" ${required ? 'required' : ''} placeholder="${ph}" class="${inputCls}"></textarea></label>`;
const honeypot = '<div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>';

function formShell({ subject, inner, confTitle, confTail, headingTag = 'h3', resetLabel = 'Submit another request' }) {
  return `<div data-form-wrap>
  <form data-endpoint="${CONFIG.formEndpoint}" data-email="${CONFIG.email}" data-subject="${subject}" class="flex flex-col gap-gutter-md">
    ${inner}
    ${honeypot}
  </form>
  <p data-error hidden role="alert" class="mt-gutter-md p-gutter-md rounded bg-red-50 text-light-error font-label text-label-lg">Something went wrong sending your request. Please call us at <a class="underline" href="tel:+1${tel}">${CONFIG.phone}</a>.</p>
  <div data-confirmation hidden role="status" class="flex flex-col gap-gutter-sm py-gutter-lg">
    <div class="flex items-center gap-gutter-sm text-light-secondary">${icon('check_circle', 'text-headline-md')}<${headingTag} class="font-headline text-headline-md text-light-on-surface">${confTitle}</${headingTag}></div>
    <p data-conf-copy data-tail="${confTail}" class="font-body text-body-md text-light-on-surface-variant">${confTail}</p>
    <div class="pt-gutter-sm"><button type="button" data-reset class="font-label text-label-lg text-light-primary hover:underline">${resetLabel}</button></div>
  </div>
</div>`;
}

const submitBtn = (label) => `<button type="submit" class="${btnPrimary} shrink-0">${label}</button>`;
const CONF_TAIL = 'Our team will call within one business day to confirm your inspection window.';

const shortEstimateForm = () => formShell({
  subject: 'Free estimate request',
  confTitle: 'Estimate request received',
  confTail: CONF_TAIL,
  inner: `<div class="grid sm:grid-cols-2 gap-gutter-md">${field('Full name', 'name', { ph: 'Maria Montoya', ac: 'name' })}${field('Phone number', 'phone', { type: 'tel', icon: 'call', ph: '(505) 555-0192', ac: 'tel', inputmode: 'tel' })}</div>
    <div class="grid sm:grid-cols-2 gap-gutter-md">${field('City or ZIP code', 'city', { ph: `${CONFIG.city}, ${CONFIG.zip}` })}${select('Property type', 'property_type', ['Residential replacement', 'Residential leak / repair', 'Commercial flat / TPO roof'])}</div>
    ${textarea('Project notes (optional)', 'notes', 'Tell us about your roof type, age, or any active leaks...')}
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-xs"><span class="font-label text-label-md text-light-on-surface-variant">No obligation. Free on-roof inspection.</span>${submitBtn('Request a free estimate')}</div>`,
});

const radioCard = (label, sub, value, ic, checked) => `<label class="cursor-pointer"><input type="radio" name="property_class" value="${value}" ${checked ? 'checked' : ''} class="sr-only peer"><div class="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest peer-checked:border-light-primary peer-checked:bg-light-surface-container-low peer-focus-visible:ring-2 peer-focus-visible:ring-light-primary flex items-center gap-gutter-sm transition-colors duration-state-change ease-state-change">${icon(ic, 'text-title-lg text-light-primary')}<div class="flex flex-col"><span class="font-title text-title-md text-light-on-surface">${label}</span><span class="font-label text-label-md text-light-on-surface-variant">${sub}</span></div></div></label>`;

const fullEstimateForm = () => formShell({
  subject: 'Free estimate request',
  confTitle: 'Estimate request received',
  confTail: CONF_TAIL,
  headingTag: 'h2',
  inner: `<fieldset class="flex flex-col gap-gutter-md"><legend class="font-headline text-title-lg text-light-on-surface mb-gutter-md">Property &amp; service type</legend>
      <div class="grid sm:grid-cols-2 gap-gutter-md">${radioCard('Residential', 'Single-family &amp; townhomes', 'Residential', 'home', true)}${radioCard('Commercial', 'Retail, office &amp; flat roofs', 'Commercial', 'apartment', false)}</div>
      <div class="grid sm:grid-cols-2 gap-gutter-md">${select('What do you need help with?', 'service', ['Full roof replacement', 'Leak or storm repair', 'Roof coating or maintenance', 'Unsure — need an inspection'])}${select('Preferred roof system', 'roof_system', ['Not sure yet — recommend best fit', 'Standing-seam metal', 'Flat TPO / membrane', 'Clay or concrete tile', 'Architectural shingle'])}</div>
    </fieldset>
    <fieldset class="flex flex-col gap-gutter-md pt-gutter-lg border-t border-light-outline-variant"><legend class="font-headline text-title-lg text-light-on-surface pt-gutter-sm mb-gutter-md">Contact &amp; property details</legend>
      <div class="grid sm:grid-cols-2 gap-gutter-md">${field('Full name', 'name', { ph: 'Maria Montoya', ac: 'name' })}${field('Phone number', 'phone', { type: 'tel', icon: 'call', ph: '(505) 555-0192', ac: 'tel', inputmode: 'tel' })}</div>
      <div class="grid sm:grid-cols-2 gap-gutter-md">${field('Email address', 'email', { type: 'email', icon: 'mail', ph: 'maria@example.com', ac: 'email', inputmode: 'email' })}${select('Preferred inspection window', 'window', ['Morning (8am – 12pm)', 'Afternoon (12pm – 5pm)', 'Urgent — active leak'])}</div>
      <div class="grid sm:grid-cols-3 gap-gutter-md">${field('Property street address', 'address', { ph: '123 Main Street', ac: 'street-address', span: 'sm:col-span-2' })}${field('City &amp; ZIP', 'city', { ph: `${CONFIG.city}, ${CONFIG.zip}` })}</div>
      ${textarea('Project notes (optional)', 'notes', 'Approximate roof age, gate access instructions, or active leak areas...')}
    </fieldset>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant"><span class="font-label text-label-md text-light-on-surface-variant">No obligation. Written itemized quote after your inspection.</span>${submitBtn('Request a free estimate')}</div>`,
});

const contactForm = () => formShell({
  subject: 'Website contact message',
  confTitle: 'Message received',
  confTail: `Thank you for contacting ${CONFIG.name}. A team member will follow up within one business day.`,
  headingTag: 'h3',
  resetLabel: 'Send another message',
  inner: `<div class="grid sm:grid-cols-2 gap-gutter-md">${field('Full name', 'name', { ph: 'Elena Chavez', ac: 'name' })}${field('Phone number', 'phone', { type: 'tel', icon: 'call', ph: '(505) 555-0192', ac: 'tel', inputmode: 'tel' })}</div>
    <div class="grid sm:grid-cols-2 gap-gutter-md">${field('Email address', 'email', { type: 'email', icon: 'mail', ph: 'elena@example.com', ac: 'email' })}${select('How can we help?', 'topic', ['General roofing question', 'Urgent leak or storm damage', 'Commercial property maintenance', 'Warranty or existing project'])}</div>
    ${textarea('Message', 'message', 'Share your city, roof type, or question so we can route you to the right person.', 4, true)}
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-xs"><span class="font-label text-label-md text-light-on-surface-variant">Want an on-roof inspection? <a href="estimate.html" class="text-light-primary underline">Book a free estimate</a></span>${submitBtn('Send message')}</div>`,
});

// ───────────────────────────── Section components ─────────────────────────────
const checkItem = (t) => `<li class="flex items-center gap-gutter-xs font-body text-body-md text-light-on-surface">${icon('check', 'text-title-md text-light-secondary')}<span>${t}</span></li>`;

const serviceCard = ({ tag, tagCls, title, ic, icCls, text, items, cta }) => `<article class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col justify-between gap-gutter-lg transition-shadow duration-surface-enter ease-surface-enter hover:shadow-md">
  <div class="flex flex-col gap-gutter-md">
    <header class="flex items-start justify-between gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-md ${tagCls}">${tag}</span><h3 class="font-headline text-headline-md text-light-on-surface">${title}</h3></div><span class="w-10 h-10 rounded bg-light-surface-container-low ${icCls} inline-flex items-center justify-center shrink-0">${icon(ic, 'text-title-lg')}</span></header>
    <p class="font-body text-body-md text-light-on-surface-variant text-pretty">${text}</p>
    <ul class="grid sm:grid-cols-2 gap-gutter-sm pt-gutter-xs">${items.map(checkItem).join('')}</ul>
  </div>
  <footer class="pt-gutter-md border-t border-light-outline-variant"><a href="estimate.html" class="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"><span>${cta}</span>${icon('arrow_forward')}</a></footer>
</article>`;

const esc = (s) => s.replace(/"/g, '&quot;');
const projectCard = (p, interactive = false) => `<article data-category="${p.category}" ${interactive ? `data-project tabindex="0" role="button" aria-label="View details: ${esc(p.title)}" data-title="${esc(p.title)}" data-location="${p.location}" data-size="${p.tag}" data-system="${esc(p.work)}" data-notes="${esc(p.notes)}"` : ''} class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col transition-shadow duration-surface-enter ease-surface-enter hover:shadow-md ${interactive ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary' : ''}">
  <div class="relative w-full h-56 bg-light-surface-container-high flex items-center justify-center text-light-outline">${icon("roofing", "text-headline-lg")}${photo(p.img, p.alt, "absolute inset-0 w-full h-full object-cover", 'loading="lazy"')}</div>
  <div class="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
    <div class="flex flex-col gap-gutter-xs">
      <div class="flex items-center justify-between gap-gutter-sm"><span class="font-label text-label-md text-light-secondary">${p.location}</span><span class="font-mono text-label-sm text-light-on-surface-variant">${p.work}</span></div>
      <h3 class="font-headline text-title-lg text-light-on-surface">${p.title}</h3>
      <p class="font-body text-body-md text-light-on-surface-variant text-pretty">${p.blurb}</p>
    </div>
    <span class="font-label text-label-md text-light-primary pt-gutter-xs">${p.tag}${interactive ? ' · View details' : ''}</span>
  </div>
</article>`;

const filterTabs = (counts) => `<div role="tablist" aria-label="Filter projects by category" class="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant p-1 rounded shrink-0 self-start">
  ${[['all', `All${counts ? ` (${counts.all})` : ''}`, true], ['residential', `Residential${counts ? ` (${counts.residential})` : ''}`], ['commercial', `Commercial${counts ? ` (${counts.commercial})` : ''}`]].map(([f, l, on]) => `<button type="button" role="tab" aria-selected="${on ? 'true' : 'false'}" data-filter="${f}" class="px-gutter-md py-2 rounded-sm ${on ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'} hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change">${l}</button>`).join('')}
</div>`;

const ctaBand = (title, sub) => `<section class="py-12 bg-light-surface-container-low border-t border-light-outline-variant"><div class="${wrap} flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg"><div class="flex flex-col gap-gutter-xs"><h2 class="font-headline text-headline-md text-light-on-surface">${title}</h2><p class="font-body text-body-md text-light-on-surface-variant">${sub}</p></div><a href="estimate.html" class="${btnPrimary} !py-3.5 shrink-0">Request a free estimate</a></div></section>`;

const infoRow = (ic, label, valueHtml) => `<div class="flex items-start gap-gutter-sm">${icon(ic, 'text-title-lg text-light-primary pt-0.5 shrink-0')}<div class="flex flex-col"><span class="font-label text-label-md text-light-on-surface-variant">${label}</span>${valueHtml}</div></div>`;
const val = 'font-title text-title-md text-light-on-surface';

// ───────────────────────────── Pages ─────────────────────────────
const pages = [];

pages.push({
  file: 'index.html', key: 'index.html',
  title: `${CONFIG.name} | Roof Repair & Replacement in ${CONFIG.city}, ${CONFIG.state}`,
  description: `${CONFIG.name} is a family-owned, father-and-son roofing company specializing in full roof restorations across New Mexico, including Sandia Heights, Taos and Grants. License #402621. 24/7 emergency response, free estimates.`,
  body: `
<section class="relative w-full overflow-hidden bg-gradient-to-br from-light-inverse-surface to-light-primary">
  ${photo(IMG.hero, "Eclipse Roofing crew member in an orange ER shirt looking out over a flat roof and the Sandia Mountains", "absolute inset-0 w-full h-full object-cover object-[20%_center] md:object-center", 'fetchpriority="high"')}
  <div class="relative z-10 bg-light-scrim/60 md:bg-transparent md:bg-gradient-to-l md:from-light-scrim/80 md:via-light-scrim/50 md:to-light-scrim/0"><div class="${wrap} py-16 md:py-24 lg:py-32"><div class="max-w-2xl md:max-w-xl md:ml-auto flex flex-col gap-gutter-md md:gap-gutter-lg">
    <h1 class="font-display text-display-lg-mobile md:text-display-lg text-light-on-primary text-balance">New Mexico roofs built for sun, wind, and decades.</h1>
    <p class="font-body text-body-md md:text-body-lg text-light-inverse-on-surface max-w-prose text-pretty">Full roof restorations for homes from the late 1800s to brand-new builds. Family-owned, serving Sandia Heights, Taos, Grants and communities across New Mexico.</p>
    <div class="flex flex-col sm:flex-row sm:flex-wrap gap-gutter-sm md:gap-gutter-md pt-gutter-xs">
      <a href="estimate.html" class="${btnPrimary} !py-3.5">Request a free estimate</a>
      <a href="${SHOW_PROJECTS ? 'projects.html' : 'index.html#services'}" class="inline-flex items-center justify-center px-gutter-lg py-3.5 rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change">${SHOW_PROJECTS ? 'View past projects' : 'Our services'}</a>
    </div>
  </div></div></div>
</section>

<section aria-label="Company credentials" class="bg-light-surface-container-low border-b border-light-outline-variant"><div class="${wrap} py-gutter-lg grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
  ${[['verified_user', 'Licensed contractor', CONFIG.license], ['groups', '25+ years of experience', 'Family-owned, father &amp; son'], ['thunderstorm', '24/7 emergency response', 'Leaks &amp; storm damage'], ['star', 'Free estimates', 'No-obligation on-roof inspection']].map(([ic, t, s]) => `<div class="flex items-center gap-gutter-sm">${icon(ic, 'text-title-lg text-light-secondary shrink-0')}<div class="flex flex-col"><span class="font-title text-title-md text-light-on-surface">${t}</span><span class="font-mono text-label-sm text-light-on-surface-variant">${s}</span></div></div>`).join('')}
</div></section>

<section id="about" class="py-section bg-light-surface scroll-mt-24"><div class="${wrap} grid md:grid-cols-12 gap-gutter-xl items-start">
  <div class="md:col-span-5 flex flex-col gap-gutter-sm"><span class="font-mono text-label-sm text-light-primary uppercase">Family-owned since 2019</span><h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">A father-and-son roofing company</h2></div>
  <div class="md:col-span-7 flex flex-col gap-gutter-md font-body text-body-lg text-light-on-surface-variant text-pretty"><p>Eclipse Roofing is a father-son owned business established in 2019, built on over 25 years of family roofing experience. We are locally known and welcome all reservations.</p><p>We are here to help protect your most precious investments and inheritances, with a main focus on full roof restorations, from homes built in the late 1800s to new home builds. Our 24/7 emergency response team is ready when a leak will not wait.</p><p class="font-mono text-label-sm text-light-on-surface">${CONFIG.license}</p></div>
</div></section>

<section id="services" class="py-section bg-light-surface-container-low scroll-mt-24"><div class="${wrap} flex flex-col gap-gutter-xl">
  <div class="max-w-2xl flex flex-col gap-gutter-sm"><h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">Roofing services tailored for New Mexico</h2><p class="font-body text-body-lg text-light-on-surface-variant text-pretty">Our main focus is full roof restorations, from homes built in the late 1800s to new home builds. High-altitude sun, monsoons and hail demand work done right.</p></div>
  <div class="grid md:grid-cols-2 gap-gutter-lg items-stretch">
    ${serviceCard({ tag: 'Residential', tagCls: 'text-light-primary', title: 'Residential Roofing &amp; Repairs', ic: 'home', icCls: 'text-light-primary', text: 'Full roof restorations, leak repairs and storm-damage inspections. We protect your most precious investments and inheritances.', items: ['Full roof restorations', 'Historic homes (late 1800s)', 'New home builds', '24/7 emergency repair'], cta: 'Schedule a home inspection' })}
    ${serviceCard({ tag: 'Commercial', tagCls: 'text-light-secondary', title: 'Commercial &amp; Flat Roof Systems', ic: 'apartment', icCls: 'text-light-secondary', text: 'Energy-reflective flat roof installations, preventative maintenance plans, and low-disruption reroofs for retail, offices, and warehouses.', items: ['TPO &amp; PVC membranes', 'Elastomeric coatings', 'Annual maintenance', 'Custom metal flashing'], cta: 'Request a commercial bid' })}
  </div>
</div></section>

<section id="reviews" style="${parallaxStyle}" class="py-section bg-cover bg-top md:bg-fixed scroll-mt-24"><div class="${wrap} flex flex-col gap-gutter-xl">
  <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary">Trusted by New Mexico property owners</h2>
  <p class="font-label text-label-lg text-light-inverse-on-surface -mt-gutter-md">5.0 ★ average across 12 Google reviews</p>
  ${REVIEWS.length ? `<div class="grid md:grid-cols-3 gap-gutter-lg items-stretch">${REVIEWS.map((r) => `<blockquote class="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md"><p class="font-body text-body-md text-light-on-surface text-pretty">“${r.text}”</p><footer class="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant"><span class="font-title text-title-md text-light-on-surface">${r.name}</span><span class="font-label text-label-md text-light-on-surface-variant">${r.url ? `<a href="${r.url}" target="_blank" rel="noopener" class="underline underline-offset-2 hover:text-light-primary">${r.place} ↗</a>` : r.place}</span></footer></blockquote>`).join('')}</div>` : `<div class="max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"><div class="flex items-center gap-gutter-sm">${icon('star', 'text-title-lg text-light-primary')}<span class="font-title text-title-lg text-light-on-surface">Around 12 Google reviews</span></div><p class="font-body text-body-md text-light-on-surface-variant text-pretty">Our work speaks for itself, and so do the families and property owners we have served.${GOOGLE_REVIEWS_URL ? ' Read what they say about us on Google.' : ''}</p>${GOOGLE_REVIEWS_URL ? `<a href="${GOOGLE_REVIEWS_URL}" target="_blank" rel="noopener" class="${btnSecondary} self-start">Read our Google reviews</a>` : ''}</div>`}
</div></section>

${SHOW_PROJECTS ? `<section id="projects" class="py-section bg-light-surface scroll-mt-24"><div class="${wrap} flex flex-col gap-gutter-xl">
  <div class="max-w-xl flex flex-col gap-gutter-sm"><h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">Recent New Mexico projects</h2><p class="font-body text-body-md text-light-on-surface-variant text-pretty">Browse completed residential and commercial roofs across New Mexico.</p></div>
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">${PROJECTS.slice(0, 3).map((p) => projectCard(p)).join('')}</div>
  <div><a href="projects.html" class="${btnSecondary}">See all projects</a></div>
</div></section>` : ''}

<section id="estimate" class="py-section bg-light-surface-container-low border-t border-light-outline-variant scroll-mt-24"><div class="${wrap} grid lg:grid-cols-12 gap-gutter-xl items-start">
  <div class="lg:col-span-5 flex flex-col gap-gutter-lg">
    <div class="flex flex-col gap-gutter-sm"><h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">Request your free roof estimate</h2><p class="font-body text-body-md text-light-on-surface-variant text-pretty">Tell us a little about your home or commercial property. We’ll follow up within one business day to schedule an on-site inspection.</p></div>
    <div class="flex flex-col gap-gutter-md pt-gutter-sm">
      ${infoRow('call', 'Direct office', `<a href="tel:+1${tel}" class="${val} hover:text-light-primary tabular-nums">${CONFIG.phone}</a>`)}
      ${infoRow('location_on', 'Service area', `<span class="${val}">${CONFIG.serviceAreas.join(', ')}</span>`)}
      ${infoRow('schedule', 'Hours', `<span class="${val} tabular-nums">${CONFIG.hours.join(' · ')}</span>`)}
    </div>
  </div>
  <div class="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg md:p-gutter-xl">${shortEstimateForm()}</div>
</div></section>`,
});

const counts = { all: PROJECTS.length, residential: PROJECTS.filter((p) => p.category === 'residential').length, commercial: PROJECTS.filter((p) => p.category === 'commercial').length };
pages.push({
  file: 'projects.html', key: 'projects.html',
  title: `Roofing Projects | ${CONFIG.name}, ${CONFIG.city} NM`,
  description: `Browse recent residential and commercial roofing projects by ${CONFIG.name} in ${CONFIG.city} and across central New Mexico.`,
  body: `
<section class="py-12 bg-light-surface border-b border-light-outline-variant"><div class="${wrap} flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
  <div class="max-w-2xl flex flex-col gap-gutter-sm"><h1 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">New Mexico roofing projects</h1><p class="font-body text-body-lg text-light-on-surface-variant text-pretty">Completed residential and commercial installations across ${areasShort} and beyond.</p></div>
  ${filterTabs(counts)}
</div></section>
<section class="py-section bg-light-surface"><div class="${wrap}">
  <!-- SAMPLE projects: replace in build.js (PROJECTS) with real jobs and photos -->
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">${PROJECTS.map((p) => projectCard(p, true)).join('')}</div>
</div></section>
${ctaBand('Planning a roof replacement or repair?', 'Book a free on-roof inspection anywhere in our service area.')}
<div id="project-modal" hidden role="dialog" aria-modal="true" aria-labelledby="modal-title" class="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-gutter-lg">
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded max-w-lg w-full p-gutter-xl flex flex-col gap-gutter-md">
    <div class="flex items-start justify-between gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><span id="modal-location" class="font-label text-label-md text-light-secondary"></span><h2 id="modal-title" class="font-headline text-headline-md text-light-on-surface"></h2></div>
    <button id="modal-close" type="button" aria-label="Close project details" class="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low shrink-0">${icon('close')}</button></div>
    <div class="grid grid-cols-2 gap-gutter-md py-gutter-sm border-y border-light-outline-variant"><div class="flex flex-col"><span class="font-mono text-label-sm text-light-on-surface-variant">Project type</span><span id="modal-size" class="font-title text-title-md text-light-on-surface"></span></div><div class="flex flex-col"><span class="font-mono text-label-sm text-light-on-surface-variant">Work</span><span id="modal-system" class="font-title text-title-md text-light-on-surface"></span></div></div>
    <p id="modal-notes" class="font-body text-body-md text-light-on-surface-variant text-pretty"></p>
    <div class="flex justify-end pt-gutter-xs"><a href="estimate.html" class="${btnPrimary}">Request a similar quote</a></div>
  </div>
</div>`,
});

pages.push({
  file: 'estimate.html', key: 'estimate.html',
  title: `Free Roof Estimate | ${CONFIG.name}, ${CONFIG.city} NM`,
  description: `Request a free, no-obligation roof inspection and estimate from ${CONFIG.name} in ${CONFIG.city}, NM. We respond within one business day.`,
  body: `
<div class="py-section bg-light-surface"><div class="${wrap} flex flex-col gap-gutter-xl">
  <div class="max-w-2xl flex flex-col gap-gutter-sm"><h1 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">Request your free roof estimate</h1><p class="font-body text-body-lg text-light-on-surface-variant text-pretty">Schedule a no-obligation on-roof inspection in Sandia Heights, Taos, Grants and across New Mexico. We welcome all reservations.</p></div>
  <div class="grid lg:grid-cols-12 gap-gutter-xl items-start">
    <div class="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg md:p-gutter-xl">${fullEstimateForm()}</div>
    <aside class="lg:col-span-4 flex flex-col gap-gutter-lg">
      <div class="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"><h2 class="font-headline text-title-lg text-light-on-surface">What happens next</h2>
        <ol class="flex flex-col gap-gutter-md">
          ${[['phone_callback', 'Scheduling call', 'We confirm your preferred time window and property access.'], ['photo_camera', 'On-roof inspection', 'An inspector documents flashing, drainage, and surface wear.'], ['description', 'Clear, itemized estimate', 'You receive photos, material options, and fixed pricing.']].map(([ic, t, d]) => `<li class="flex items-start gap-gutter-sm">${icon(ic, 'text-title-md text-light-primary pt-0.5 shrink-0')}<div class="flex flex-col gap-gutter-xs"><span class="font-title text-title-md text-light-on-surface">${t}</span><span class="font-body text-body-md text-light-on-surface-variant">${d}</span></div></li>`).join('')}
        </ol></div>
      <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"><h2 class="font-headline text-title-lg text-light-on-surface">Need immediate leak help?</h2><p class="font-body text-body-md text-light-on-surface-variant">Call us for emergency tarping and storm repairs.</p>
        <a href="tel:+1${tel}" class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-95">${icon('call')}<span class="tabular-nums">${CONFIG.phone}</span></a>
        <div class="pt-gutter-sm border-t border-light-outline-variant"><span class="font-mono text-label-sm text-light-on-surface-variant tabular-nums">${CONFIG.license}</span></div></div>
    </aside>
  </div>
</div></div>`,
});

pages.push({
  file: 'contact.html', key: 'contact.html',
  title: `Contact ${CONFIG.name} | ${CONFIG.city}, NM Roofing`,
  description: `Contact ${CONFIG.name} in ${CONFIG.city}, NM. Call ${CONFIG.phone}, visit our office, or send us a message about your roof.`,
  body: `
<section class="py-12 bg-light-surface border-b border-light-outline-variant"><div class="${wrap} grid md:grid-cols-12 gap-gutter-xl items-end">
  <div class="md:col-span-8 flex flex-col gap-gutter-sm"><h1 class="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">Talk with our New Mexico roofing team.</h1><p class="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">Call our ${CONFIG.city} office directly or send us a message below.</p></div>
  <div class="md:col-span-4 md:flex md:justify-end"><a href="tel:+1${tel}" class="w-full md:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-95">${icon('call')}<span class="tabular-nums">${CONFIG.phone}</span></a></div>
</div></section>
<section class="py-section bg-light-surface"><div class="${wrap} grid lg:grid-cols-12 gap-gutter-xl items-start">
  <div class="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
    <div class="flex flex-col gap-gutter-xs"><h2 class="font-headline text-headline-md text-light-on-surface">Send us a message</h2><p class="font-body text-body-md text-light-on-surface-variant">Our office staff responds within one business day.</p></div>
    ${contactForm()}
  </div>
  <div class="lg:col-span-5 flex flex-col gap-gutter-lg">
    <div class="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"><h2 class="font-headline text-title-lg text-light-on-surface">${CONFIG.city} office</h2>
      <div class="flex flex-col gap-gutter-md">
        ${infoRow('call', 'Office phone', `<a href="tel:+1${tel}" class="${val} hover:text-light-primary tabular-nums">${CONFIG.phone}</a>`)}
        ${infoRow('mail', 'Email', `<a href="mailto:${CONFIG.email}" class="font-body text-body-md text-light-on-surface hover:text-light-primary">${CONFIG.email}</a>`)}
        ${infoRow('location_on', 'Address', `<span class="font-body text-body-md text-light-on-surface">${CONFIG.street}<br>${CONFIG.city}, ${CONFIG.state} ${CONFIG.zip}</span>`)}
        ${infoRow('schedule', 'Office hours', CONFIG.hours.map((h) => `<span class="font-body text-body-md text-light-on-surface tabular-nums">${h}</span>`).join(''))}
      </div>
      <div class="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between"><span class="font-mono text-label-sm text-light-on-surface-variant tabular-nums">${CONFIG.license}</span><span class="font-mono text-label-sm text-light-secondary">24/7 emergency response</span></div>
    </div>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><h2 class="font-headline text-title-lg text-light-on-surface">Service areas</h2><p class="font-body text-body-md text-light-on-surface-variant">Residential and commercial crews serving central New Mexico.</p></div>
      <ul class="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-sm">${CONFIG.serviceAreas.map((a) => `<li class="font-label text-label-lg text-light-on-surface flex items-center gap-gutter-xs">${icon('check', 'text-title-md text-light-secondary')}<span>${a}</span></li>`).join('')}</ul>
      <a href="estimate.html" class="${btnSecondary} w-full">Request a free estimate</a></div>
  </div>
</div></section>`,
});

pages.push({
  file: '404.html', key: '404',
  title: `Page not found | ${CONFIG.name}`, description: 'Page not found.',
  body: `<section class="py-section"><div class="${wrap} text-center flex flex-col items-center gap-gutter-md"><h1 class="font-headline text-headline-lg text-light-on-surface">Page not found</h1><p class="font-body text-body-lg text-light-on-surface-variant">The page you’re looking for doesn’t exist.</p><a href="index.html" class="${btnPrimary}">Back home</a></div></section>`,
});

// ───────────────────────────── Write output ─────────────────────────────
const out = path.join(__dirname, 'public');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
if (!SHOW_PROJECTS) pages.splice(pages.findIndex((p) => p.file === 'projects.html'), 1);
for (const p of pages) fs.writeFileSync(path.join(out, p.file), layout(p));
for (const f of ['main.js', 'favicon.png']) fs.copyFileSync(path.join(__dirname, 'assets', f), path.join(out, 'assets', f));
if (fs.existsSync(path.join(__dirname, 'assets', 'images'))) fs.cpSync(path.join(__dirname, 'assets', 'images'), path.join(out, 'assets', 'images'), { recursive: true });
const live = pages.filter((p) => p.file !== '404.html');
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${live.map((p) => `  <url><loc>${CONFIG.siteUrl}/${p.file === 'index.html' ? '' : p.file}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${CONFIG.siteUrl}/sitemap.xml\n`);
execSync('npx tailwindcss -c tailwind.config.js -i assets/input.css -o public/assets/styles.css --minify', { cwd: __dirname, stdio: 'inherit' });
console.log(`Built ${pages.length} pages → ${out}`);
