const fs = require('fs');
const path = require('path');

const VIEWS_DIR = path.join(__dirname, '..', 'views');

const NAV_ITEMS = [
  { key: 'thesis', label: 'Thesis', href: '/' },
  { key: 'architecture', label: 'Architecture', href: '/architecture' },
  { key: 'what-we-build', label: 'What We Build', href: '/what-we-build' },
  { key: 'discoverability', label: 'Discoverability', href: '/discoverability' },
  { key: 'founders-room', label: 'Founders Room', href: '/founders-room' }
];

const PRELOADER_MARKUP = `
  <!-- 00. Preloader (Obsidian Canvas) -->
  <div id="preloader" class="preloader">
    <div class="preloader-brand">
      <span class="eyebrow-label" style="display:block;margin-bottom:1.25rem;">LEVEL 21® // BEYOND THE OBVIOUS</span>
      <svg class="l21-logo-preloader" viewBox="0 0 552 106" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LEVEL 21 — THINK. BUILD. DISTRIBUTE. SCALE.">
        <g fill="currentColor">
          <path d="M 0 3 H 22.5 V 56.5 H 82 V 73 H 0 Z" />
          <path d="M 86 3 H 166 V 19 H 86 Z M 86 29.5 H 166 V 45.5 H 86 Z M 86 56.5 H 166 V 73 H 86 Z" />
          <path d="M 168 3 H 191.5 L 216 49.5 L 240.5 3 H 264 L 223 73 H 209 Z" />
          <path d="M 269 3 H 341 V 19 H 291 V 29.5 H 337 V 45.5 H 291 V 56.5 H 341 V 73 H 269 Z" />
          <path d="M 346 3 H 368.5 V 56.5 H 417 V 73 H 346 Z" />
          <path d="M 439 24.5 C 439 9.5, 451.5 1, 475 1 H 485 C 507 1, 518 9.5, 518 22.5 C 518 32.5, 511 39.5, 495.5 47.5 L 474 58.5 H 518 V 73 H 439 V 69.5 C 439 58.5, 447.5 51, 465.5 41.5 L 485 31.5 C 493.5 27, 496.5 24, 496.5 20 C 496.5 15.5, 492 13.5, 483.5 13.5 H 475.5 C 464.5 13.5, 460 17.5, 460 24.5 Z" />
          <path d="M 546.5 0 H 552 V 73 H 532.5 V 20.5 L 521 25.5 V 12.5 Z" />
          <text x="276" y="100" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="13.5" font-weight="600" letter-spacing="5.8">THINK. BUILD. DISTRIBUTE. SCALE.</text>
        </g>
      </svg>
    </div>
    <div class="preloader-meta">
      <span>EVERYONE IS BUILDING. WE'RE BUILDING WHAT COMES AFTER.</span>
      <span id="preloader-count">0%</span>
    </div>
  </div>`;

const JSON_LD = `{
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "LEVEL 21",
    "url": "https://level21.co",
    "email": "hello@level21.co",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Pune",
      "addressRegion": "Maharashtra",
      "addressCountry": "IN"
    },
    "knowsAbout": [
      "Market Intelligence",
      "Brand Strategy",
      "Social Media Management",
      "SEO",
      "Answer Engine Optimisation",
      "Generative Engine Optimisation",
      "Web and Mobile Application Engineering",
      "Workflow Automation and AI Systems",
      "Financial Strategy and Resource Allocation"
    ]
  }`;

const LOGO_HEADER_SVG = `<svg class="l21-logo-header" viewBox="0 0 552 73" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LEVEL 21">
        <g fill="currentColor">
          <path d="M 0 3 H 22.5 V 56.5 H 82 V 73 H 0 Z" />
          <path d="M 86 3 H 166 V 19 H 86 Z M 86 29.5 H 166 V 45.5 H 86 Z M 86 56.5 H 166 V 73 H 86 Z" />
          <path d="M 168 3 H 191.5 L 216 49.5 L 240.5 3 H 264 L 223 73 H 209 Z" />
          <path d="M 269 3 H 341 V 19 H 291 V 29.5 H 337 V 45.5 H 291 V 56.5 H 341 V 73 H 269 Z" />
          <path d="M 346 3 H 368.5 V 56.5 H 417 V 73 H 346 Z" />
          <path d="M 439 24.5 C 439 9.5, 451.5 1, 475 1 H 485 C 507 1, 518 9.5, 518 22.5 C 518 32.5, 511 39.5, 495.5 47.5 L 474 58.5 H 518 V 73 H 439 V 69.5 C 439 58.5, 447.5 51, 465.5 41.5 L 485 31.5 C 493.5 27, 496.5 24, 496.5 20 C 496.5 15.5, 492 13.5, 483.5 13.5 H 475.5 C 464.5 13.5, 460 17.5, 460 24.5 Z" />
          <path d="M 546.5 0 H 552 V 73 H 532.5 V 20.5 L 521 25.5 V 12.5 Z" />
        </g>
      </svg>`;

const LOGO_FULL_SVG = `<svg class="l21-logo-full" viewBox="0 0 552 106" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LEVEL 21 — THINK. BUILD. DISTRIBUTE. SCALE.">
        <g fill="currentColor">
          <path d="M 0 3 H 22.5 V 56.5 H 82 V 73 H 0 Z" />
          <path d="M 86 3 H 166 V 19 H 86 Z M 86 29.5 H 166 V 45.5 H 86 Z M 86 56.5 H 166 V 73 H 86 Z" />
          <path d="M 168 3 H 191.5 L 216 49.5 L 240.5 3 H 264 L 223 73 H 209 Z" />
          <path d="M 269 3 H 341 V 19 H 291 V 29.5 H 337 V 45.5 H 291 V 56.5 H 341 V 73 H 269 Z" />
          <path d="M 346 3 H 368.5 V 56.5 H 417 V 73 H 346 Z" />
          <path d="M 439 24.5 C 439 9.5, 451.5 1, 475 1 H 485 C 507 1, 518 9.5, 518 22.5 C 518 32.5, 511 39.5, 495.5 47.5 L 474 58.5 H 518 V 73 H 439 V 69.5 C 439 58.5, 447.5 51, 465.5 41.5 L 485 31.5 C 493.5 27, 496.5 24, 496.5 20 C 496.5 15.5, 492 13.5, 483.5 13.5 H 475.5 C 464.5 13.5, 460 17.5, 460 24.5 Z" />
          <path d="M 546.5 0 H 552 V 73 H 532.5 V 20.5 L 521 25.5 V 12.5 Z" />
          <text x="276" y="100" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Inter', sans-serif" font-size="13.5" font-weight="600" letter-spacing="5.8">THINK. BUILD. DISTRIBUTE. SCALE.</text>
        </g>
      </svg>`;

function renderNavLinks(activePage, isFooter = false) {
  return NAV_ITEMS.map((item) => {
    const isActive = item.key === activePage;
    const cls = isActive ? 'nav-link is-active' : 'nav-link';
    const current = isActive ? ' aria-current="page"' : '';
    const link = `<a href="${item.href}" class="${cls}"${current}>${item.label}</a>`;
    return isFooter ? `<p>${link}</p>` : link;
  }).join('\n      ');
}

function renderPage({
  viewFile,
  activePage,
  title,
  description,
  darkTop = false,
  includePreloader = false
}) {
  const bodyContent = fs.readFileSync(path.join(VIEWS_DIR, viewFile), 'utf-8');
  const headerClass = darkTop ? 'site-header header-dark' : 'site-header';
  const desktopNav = renderNavLinks(activePage, false);
  const footerNav = renderNavLinks(activePage, true);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/styles.css" />
  <script type="application/ld+json">
  ${JSON_LD}
  </script>
</head>
<body>
  <div class="grain-layer" aria-hidden="true"></div>
  <div id="l21-cursor" class="l21-cursor" aria-hidden="true"></div>
${includePreloader ? PRELOADER_MARKUP : ''}

  <!-- 01. Sticky Adaptive Header -->
  <header class="${headerClass}">
    <a href="/" class="brand-lockup" data-cursor="HOME">
      ${LOGO_HEADER_SVG}
      <span class="micro-tag">● PUNE / GLOBAL</span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      ${desktopNav}
    </nav>
    <div class="header-actions">
      <a href="/intake?track=visibility" class="pill-btn header-cta" data-preset-track="visibility" data-cursor="AUDIT">Visibility Review →</a>
      <button type="button" id="mobile-menu-toggle" class="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Toggle navigation menu">
        Menu
      </button>
    </div>
  </header>

  <nav id="mobile-nav-drawer" class="mobile-nav-drawer" aria-label="Mobile navigation" hidden>
    ${desktopNav}
    <a href="/intake?track=visibility" class="pill-btn" style="margin-top:0.5rem;">Visibility Review →</a>
  </nav>

  <main id="top">
${bodyContent}
  </main>

  <!-- Editorial Footer (Editorial Ivory #F3F2ED) -->
  <footer class="site-footer">
    <div class="section-inner">
      ${LOGO_FULL_SVG}
      <div class="footer-cols">
        <div>
          <span class="eyebrow-label" style="display:block;margin-bottom:0.75rem;">NAVIGATION</span>
          ${footerNav}
        </div>
        <div>
          <span class="eyebrow-label" style="display:block;margin-bottom:0.75rem;">FOUR PILLARS</span>
          <p>01 / Market Intelligence</p>
          <p>02 / Brand &amp; Market Presence</p>
          <p>03 / Technology &amp; Systems</p>
          <p>04 / Financial Strategy &amp; Opportunity</p>
        </div>
        <div>
          <span class="eyebrow-label" style="display:block;margin-bottom:0.75rem;">BASE &amp; OWNERSHIP</span>
          <p>Pune, Maharashtra, India • Working Globally</p>
          <p>Clients retain direct ownership of domains, codebases &amp; accounts.</p>
        </div>
        <div>
          <span class="eyebrow-label" style="display:block;margin-bottom:0.75rem;">DIRECT &amp; CRAWLERS</span>
          <p>hello@level21.co</p>
          <p><a href="/llms.txt" class="nav-link">/llms.txt Crawler Index</a></p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 LEVEL 21®. Beyond the Obvious.</span>
        <span>Engineered for human readers &amp; generative crawlers (/llms.txt)</span>
      </div>
    </div>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js"></script>
  <script src="/js/main.js"></script>
</body>
</html>`;
}

module.exports = { renderPage };
