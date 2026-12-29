// node tools/build-service-hero.js
//
// Writes the shared hero into every service page from js/service-data.js. Run
// it again after changing that file; it replaces the hero it wrote before and
// keeps the two buttons' links as they are on the page. The motion is in
// js/service-hero.js, the looks in service-hero.css.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const services = require('../js/service-data.js');
const VERSION = 8; // raise after editing service-hero.css or js/service-hero.js

const pages = {
  'best-seo-company-in-kerala.html': 'seo',
  'services/technical-seo-services.html': 'technical-seo',
  'services/on-page-seo-services.html': 'on-page-seo',
  'services/off-page-seo-services.html': 'off-page-seo',
  'services/local-seo-services.html': 'local-seo',
  'services/ecommerce-seo-services.html': 'ecommerce-seo',
  'services/seo-for-real-estate.html': 'real-estate-seo',
  'services/seo-for-hotels.html': 'hotel-seo',
  'services/seo-for-educational-institutes.html': 'education-seo',
};

// The homepage's search bar (index.html, section 04).
const BAR = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  tools: null, // taken from the pages' own bar, the first time
};

// The picture of each result -------------------------------------------------------
const bars = (...widths) => `<span class="sh-bars">${widths.map(w => `<i style="width:${w}%"></i>`).join('')}</span>`;
const thumb = icon => `<span class="sh-thumb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></span>`;
const star = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9l-3.2 1.7.6-3.6L.8 4.6l3.6-.5z"/></svg>';
const words = (name, under) => `<span class="sh-words"><b>${name}</b>${under}</span>`;

const kinds = {
  standard: {
    you: h => words('Your business', `<span class="sh-under">${h.you.url}</span>`) + `<span class="sh-desc">${h.you.lines.map(l => `<span>${l}</span>`).join('')}</span>`,
    other: (h, name, i) => words(name, bars(34 + (i * 7) % 20)) + `<span class="sh-desc">${bars(92 - (i * 5) % 16, 58 + (i * 11) % 24)}</span>`,
  },
  product: {
    you: h => thumb(h.icon) + words('Your business', `<span class="sh-under">${h.you.url}</span>`) + `<span class="sh-side"><b>${h.you.price}</b><span class="sh-stars">${star}${h.you.rating}</span></span>`,
    other: (h, name, i) => thumb(h.icon) + words(name, bars(48 + (i * 9) % 26)) + `<span class="sh-side"><b>${h.others[i][0]}</b><span class="sh-stars">${star}${h.others[i][1]}</span></span>`,
  },
  listing: {
    you: h => thumb(h.icon) + words('Your business', `<span class="sh-under">${h.you.url}</span>`) + `<span class="sh-side"><span class="sh-tag">${h.you.tag}</span></span>`,
    other: (h, name, i) => thumb(h.icon) + words(name, bars(52 + (i * 9) % 26)) + `<span class="sh-side">${bars(100)}</span>`,
  },
};
kinds.map = kinds.standard;

const pin = (x, y) => `<g transform="translate(${x},${y})"><path d="M0 0C-9-11-12-16-12-21a12 12 0 0 1 24 0c0 5-3 10-12 21Z" fill="#f7f7f2" stroke="#52664c"/><circle cy="-21" r="3.4" fill="#52664c"/></g>`;
const map = `<div class="sh-map"><svg viewBox="0 0 340 340" preserveAspectRatio="xMidYMid slice" fill="none"><path d="M-40 110C60 84 120 136 200 112S300 64 380 72M-40 236C70 214 140 262 214 230S320 206 380 218M86 -40C98 80 60 170 92 380M236 -40C220 90 268 190 246 380M166 -40C156 50 174 100 158 150" stroke="#52664c" opacity=".4"/><path d="M262 262c24-14 60-8 90 10v100h-104c-8-30-8-92 14-110Z" fill="#b6d6a5" opacity=".45"/>${pin(58, 150)}${pin(284, 164)}${pin(112, 226)}<g transform="translate(190,206)"><g data-pin><path d="M0 0C-19-23-25-32-25-43a25 25 0 0 1 50 0c0 11-6 20-25 43Z" fill="#123b22"/><circle cy="-43" r="7" fill="#c8f65b"/></g></g></svg></div>`;

// The hero ---------------------------------------------------------------------------
function render(h, up, links) {
  const title = h.title.replace(/\*(.+?)\*/, '<em>$1</em>');
  const kind = kinds[h.type];
  const letters = 'ABCDEFGH'.split('');
  const arrow = '<span class="icon-diagonal" aria-hidden="true">↗</span>';
  return `<section class="sh" data-nav-hero id="top" data-service-hero data-type="${h.type}">
  <script>if (matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 30rem)').matches) document.documentElement.classList.add('sh-live');</script>
  <div class="sh-stage">
    <div class="sh-top">
      <h1 class="sh-title"${h.title.replace(/\*/g, '').length > 16 ? ' data-long' : ''}><span>${title}</span></h1>
    </div>
    <div class="sh-demo">
      <div class="sh-search" aria-hidden="true">${BAR.plus}<span class="sh-q">${h.query}</span>${BAR.tools}</div>
      <figure class="sh-results" role="img" aria-label="Illustrative example: your business rises from position 9 to position 1 in the results for “${h.query}”.">
        <p class="sh-note">Illustrative example</p>
        ${h.type === 'map' ? map : ''}
        <ol class="sh-list">
          <li class="sh-row sh-you">${kind.you(h)}<span class="sh-count"><b data-count>1</b><span>Position</span></span></li>${letters.map((l, i) => `
          <li class="sh-row">${kind.other(h, `${h.rival} ${l}`, i)}</li>`).join('')}
        </ol>
      </figure>
    </div>
    <p class="sh-cue" aria-hidden="true">Scroll</p>
    <div class="sh-fill" aria-hidden="true"></div>
    <div class="sh-final">
      <p class="sh-title sh-again"${h.title.replace(/\*/g, '').length > 16 ? ' data-long' : ''} aria-hidden="true"><span>${title}</span></p>
      <p class="sh-line"><span>${h.line}</span></p>
      <div class="ip-actions"><span><a class="btn ip-btn" href="${links.audit}">Free Growth Audit ${arrow}</a><a class="btn ip-btn ip-btn--ghost" href="${links.whatsapp}" target="_blank" rel="noopener">WhatsApp ${arrow}</a></span></div>
    </div>
  </div>
</section>`;
}

// Into the pages ------------------------------------------------------------------------
const block = name => new RegExp(`\\n?[ \\t]*<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`);
function put(html, before, text, what) {
  if (!html.includes(before)) throw new Error(`no place for ${what}`);
  return html.replace(before, () => text + before);
}

for (const [file, id] of Object.entries(pages)) {
  const up = file.includes('/') ? '../' : '';
  const target = path.join(root, file);
  let html = fs.readFileSync(target, 'utf8');
  const hero = html.match(/<section class="(?:ip-hero|sh)[ "][\s\S]*?<\/section>/)[0];
  const [audit, whatsapp] = [...hero.slice(hero.indexOf('ip-actions')).matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  if (!whatsapp.startsWith('https://wa.me/')) throw new Error(`${file}: no WhatsApp link`);
  BAR.tools = hero.match(/<span class="(?:sp|sh)-tools">[\s\S]*?<\/span><\/span><\/span>/)[0].replace(/"sp-/g, '"sh-');

  for (const name of ['hero styles', 'hero libraries', 'hero script']) html = html.replace(block(name), '');
  // The hero these pages had before used these; nothing else on them does.
  html = html.replace(/\n[ \t]*<link rel="stylesheet" href="[^"]*seo-hero\.css[^"]*" \/>/, '').replace(/\n[ \t]*<script defer src="[^"]*js\/seo-hero\.js[^"]*"><\/script>/, '');
  html = html.replace(/<body class="inner-page"[^>]*>/, () => `<body class="inner-page" data-service="${id}">`);
  html = html.replace(hero, () => render(services[id].hero, up, { audit, whatsapp }));
  html = put(html, '\n</head>', `
  <!-- hero styles -->
  <link rel="stylesheet" href="${up}service-hero.css?v=${VERSION}" />
  <!-- /hero styles -->`, 'styles');
  // GSAP comes before the smooth scroll, which keeps the two in step.
  html = put(html, html.match(/\n[ \t]*<script defer src="[^"]*lenis\.min\.js"/)[0], `
  <!-- hero libraries -->
  <script defer src="${up}assets/vendor/gsap/gsap.min.js"></script>
  <script defer src="${up}assets/vendor/gsap/ScrollTrigger.min.js"></script>
  <!-- /hero libraries -->`, 'libraries');
  html = put(html, '\n</body>', `
  <!-- hero script -->
  <script defer src="${up}js/service-hero.js?v=${VERSION}" onerror="document.documentElement.classList.remove('sh-live')"></script>
  <!-- /hero script -->`, 'script');
  fs.writeFileSync(target, html);
  console.log(`${file}  ${id}  ${audit}`);
}
