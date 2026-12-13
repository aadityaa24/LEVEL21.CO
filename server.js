const express = require('express');
const path = require('path');
const apiRoutes = require('./routes/api');
const { renderPage } = require('./lib/renderPage');

const app = express();
const PORT = process.env.PORT || 3000;

const PAGES = {
  '/': {
    viewFile: 'home.html',
    activePage: 'thesis',
    title: 'LEVEL 21® — Beyond the Obvious | Think. Build. Distribute. Scale.',
    description:
      'Independent business growth and digital strategy studio operating across market intelligence, brand & market presence, technology & systems, and financial strategy & opportunity.',
    darkTop: false,
    includePreloader: true
  },
  '/architecture': {
    viewFile: 'architecture.html',
    activePage: 'architecture',
    title: 'Architecture — LEVEL 21® | Four Connected Pillars & Operating Rhythm',
    description:
      'Explore the four connected pillars of LEVEL 21®: Market Intelligence, Brand & Market Presence, Technology & Systems, and Financial Strategy & Opportunity.',
    darkTop: true,
    includePreloader: false
  },
  '/what-we-build': {
    viewFile: 'what-we-build.html',
    activePage: 'what-we-build',
    title: 'What We Build — LEVEL 21® | A–Z Execution & Capability Audit',
    description:
      'Full-lifecycle execution across UX/UI, web & mobile apps, cloud & security, workflow automation & AI, organic-first SMM, and resource allocation.',
    darkTop: false,
    includePreloader: false
  },
  '/discoverability': {
    viewFile: 'discoverability.html',
    activePage: 'discoverability',
    title: 'Discoverability — LEVEL 21® | SEO, AEO & GEO Stack',
    description:
      'Searchable is no longer enough. Explore how LEVEL 21® engineers SEO, AEO, and GEO so buyers and AI systems shortlist your brand.',
    darkTop: true,
    includePreloader: false
  },
  '/founders-room': {
    viewFile: 'founders-room.html',
    activePage: 'founders-room',
    title: 'Founders Room (Pune) — LEVEL 21® | Zero Agenda. Real Leverage.',
    description:
      'LEVEL 21® Founders Room in Pune: Gen-Z founders, builders, operators, early-stage investors, and established business leaders in one room.',
    darkTop: false,
    includePreloader: false
  },
  '/intake': {
    viewFile: 'intake.html',
    activePage: 'intake',
    title: 'Direct Intake — LEVEL 21® | Visibility Review & Founders Room',
    description:
      'Request a Visibility & Growth Review or apply for the LEVEL 21® Pune Founders Room.',
    darkTop: true,
    includePreloader: false
  }
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/llms.txt', (req, res) => {
  res.type('text/plain').sendFile(path.join(__dirname, 'public', 'llms.txt'));
});

app.get('/thesis', (req, res) => {
  res.redirect(301, '/');
});

Object.entries(PAGES).forEach(([routePath, pageConfig]) => {
  app.get(routePath, (req, res) => {
    res.type('html').send(renderPage(pageConfig));
  });
});

app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).type('html').send(renderPage(PAGES['/']));
});

app.listen(PORT, () => {
  console.log(`LEVEL 21® server running at http://localhost:${PORT}`);
});
