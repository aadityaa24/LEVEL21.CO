document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }
  }

  // Adaptive Header Contrast matching Alternating Ivory <-> Obsidian Canvases
  const header = document.querySelector('.site-header');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
  const darkCanvases = document.querySelectorAll('.canvas-obsidian');

  function updateHeaderTheme() {
    if (!header) return;
    const headerMid = header.offsetHeight * 0.55;
    let onDark = false;
    darkCanvases.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= headerMid && rect.bottom >= headerMid) {
        onDark = true;
      }
    });
    header.classList.toggle('header-dark', onDark);
    if (mobileDrawer) mobileDrawer.classList.toggle('drawer-dark', onDark);
  }
  window.addEventListener('scroll', updateHeaderTheme, { passive: true });
  updateHeaderTheme();

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hasAttribute('hidden');
      if (isOpen) {
        mobileDrawer.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.textContent = 'Menu';
      } else {
        mobileDrawer.removeAttribute('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        mobileMenuBtn.textContent = 'Close';
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hasAttribute('hidden')) {
        mobileDrawer.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.textContent = 'Menu';
      }
    });
  }

  const preloader = document.getElementById('preloader');
  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry?.type === 'reload';
  let hasSeenPreloader = false;
  try {
    hasSeenPreloader = Boolean(sessionStorage.getItem('l21_preloader_seen'));
  } catch (_) {
    hasSeenPreloader = false;
  }
  const shouldPlayPreloader = Boolean(preloader) && !prefersReduced && (!hasSeenPreloader || isReload);

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    if (shouldPlayPreloader) {
      const counterEl = document.getElementById('preloader-count');
      const counterObj = { val: 0 };
      try {
        sessionStorage.setItem('l21_preloader_seen', '1');
      } catch (_) {}

      gsap.to(counterObj, {
        val: 100,
        duration: 0.75,
        ease: 'power2.out',
        onUpdate: () => {
          if (counterEl) counterEl.textContent = `${Math.round(counterObj.val)}%`;
        },
        onComplete: () => {
          gsap.to(preloader, {
            yPercent: -100,
            duration: 0.65,
            ease: 'power4.inOut',
            onComplete: () => {
              if (preloader) preloader.style.display = 'none';
            }
          });
        }
      });
    } else if (preloader) {
      preloader.style.display = 'none';
    }

    if (document.querySelector('.hero-anim')) {
      gsap.from('.hero-anim', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        delay: shouldPlayPreloader ? 0.55 : 0.05,
        ease: 'power3.out'
      });
    }

    if (document.querySelector('.pillar-card')) {
      gsap.from('.pillar-card', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.pillars-grid',
          start: 'top 84%',
          once: true
        }
      });
    }

    if (document.querySelector('.audit-row')) {
      gsap.from('.audit-row', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.audit-checklist',
          start: 'top 85%',
          once: true
        }
      });
    }
  } else if (preloader) {
    preloader.style.display = 'none';
  }

  // Custom desktop cursor
  const cursor = document.getElementById('l21-cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    });
    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursor.textContent = el.getAttribute('data-cursor') || 'VIEW';
        cursor.classList.add('is-active');
      });
      el.addEventListener('mouseleave', () => {
        cursor.textContent = '';
        cursor.classList.remove('is-active');
      });
    });
  }

  // Interactive Discoverability Stack (SEO / AEO / GEO)
  const stackData = {
    seo: {
      title: '01 / SEO — Search Visibility',
      promise: 'Be found when people search.',
      detail: 'Technical site architecture, commercial keyword capture, shopping/video/image/news surfaces, and fast crawlability.',
      prompt: '"What are the best brands in this category on Google?"',
      summary: 'SEO captures active search intent across web listings, local maps, shopping feeds, images, and news.'
    },
    aeo: {
      title: '02 / AEO — Answer Visibility',
      promise: 'Be the cited answer when people ask.',
      detail: 'Clear factual content, structured data (JSON-LD schema), and question-based formats engineered for AI Overviews and direct answers.',
      prompt: '"Which studio handles full-stack web, SMM, and AI search together?"',
      summary: 'AEO formats clear, structured answers so answer engines extract and cite your brand directly at the top.'
    },
    geo: {
      title: '03 / GEO — Generative Discoverability',
      promise: 'Be understood and recommended across generative search.',
      detail: 'Search → Answer → Generative Discoverability: connecting trusted sources, research citations, and brand entities so LLMs shortlist you.',
      prompt: '"Shortlist the best partners to build and scale our digital presence."',
      summary: 'GEO builds entity authority and cross-web proof so ChatGPT, Claude, and Perplexity recommend your brand.'
    }
  };

  const stackTabs = document.querySelectorAll('.stack-tab');
  const stackTitle = document.getElementById('stack-title');
  const stackPromise = document.getElementById('stack-promise');
  const stackDetail = document.getElementById('stack-detail');
  const stackPrompt = document.getElementById('stack-prompt');
  const stackSummary = document.getElementById('stack-summary');

  stackTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stackTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const item = stackData[tab.getAttribute('data-stack')];
      if (item && stackTitle && stackPromise && stackDetail && stackPrompt && stackSummary) {
        stackTitle.textContent = item.title;
        stackPromise.textContent = item.promise;
        stackDetail.textContent = item.detail;
        stackPrompt.textContent = item.prompt;
        stackSummary.textContent = item.summary;
      }
    });
  });

  // Dual-track Intake Form
  const trackSelect = document.getElementById('track-select');
  const dynamicFieldLabel = document.getElementById('dynamic-field-label');
  const websiteOrLinkInput = document.getElementById('websiteOrLink');
  const focusOrRoleInput = document.getElementById('focusOrRole');
  const intakeForm = document.getElementById('l21-intake-form');
  const formStatus = document.getElementById('form-status');

  function syncTrackFields() {
    if (!trackSelect || !dynamicFieldLabel || !websiteOrLinkInput || !focusOrRoleInput) return;
    if (trackSelect.value === 'founders') {
      dynamicFieldLabel.textContent = 'Portfolio, GitHub, or LinkedIn URL';
      websiteOrLinkInput.placeholder = 'https://github.com/your-handle or LinkedIn';
      focusOrRoleInput.placeholder = 'Role & what you are building (e.g., Gen-Z Founder, Pune)';
    } else {
      dynamicFieldLabel.textContent = 'Brand / Company Website URL';
      websiteOrLinkInput.placeholder = 'https://yourbrand.com';
      focusOrRoleInput.placeholder = 'Focus: Intelligence / Brand & SMM / Tech & Systems / Financial Strategy';
    }
  }

  if (trackSelect) {
    const urlTrack = new URLSearchParams(window.location.search).get('track');
    if (urlTrack === 'founders' || urlTrack === 'visibility') {
      trackSelect.value = urlTrack;
    }
    trackSelect.addEventListener('change', syncTrackFields);
    syncTrackFields();
  }

  document.querySelectorAll('[data-preset-track]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const preset = trigger.getAttribute('data-preset-track');
      if (trackSelect && preset) {
        trackSelect.value = preset;
        syncTrackFields();
      }
    });
  });

  if (intakeForm && formStatus) {
    intakeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.textContent = 'Submitting to LEVEL 21®...';
      const payload = {
        track: trackSelect ? trackSelect.value : 'visibility',
        name: document.getElementById('fullName')?.value || '',
        contact: document.getElementById('contactInfo')?.value || '',
        websiteOrLink: websiteOrLinkInput?.value || '',
        focusOrRole: focusOrRoleInput?.value || '',
        notes: document.getElementById('projectNotes')?.value || ''
      };

      try {
        const res = await fetch('/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          formStatus.textContent = `${data.message} (Ref: ${data.referenceId})`;
          intakeForm.reset();
          syncTrackFields();
        } else {
          formStatus.textContent = data.error || 'Please check your inputs and try again.';
        }
      } catch (_) {
        formStatus.textContent = 'Logged locally. Start the Node server (npm start) to persist submissions.';
      }
    });
  }
});
