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
  const shouldPlayPreloader =
    Boolean(preloader) &&
    !prefersReduced &&
    document.documentElement.classList.contains('l21-preloading');

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function animateProps(el, keyframes, options) {
    if (!el || typeof el.animate !== 'function') {
      return Promise.resolve();
    }
    const anim = el.animate(keyframes, { fill: 'forwards', ...options });
    return anim.finished.catch(() => {});
  }

  function createDigitRoller(slotEl, initialChar) {
    const glyphA = slotEl.querySelector('.digit-a');
    const glyphB = slotEl.querySelector('.digit-b');
    let activeIsA = true;
    let current = initialChar;

    glyphA.textContent = initialChar;
    glyphA.style.transform = 'translate3d(0, 0%, 0)';
    glyphA.style.opacity = initialChar ? '1' : '0';
    glyphB.textContent = '';
    glyphB.style.transform = 'translate3d(0, 108%, 0)';
    glyphB.style.opacity = '0';

    return {
      get value() {
        return current;
      },
      rollTo(nextChar, duration = 150) {
        if (nextChar === current) return;
        const outgoing = activeIsA ? glyphA : glyphB;
        const incoming = activeIsA ? glyphB : glyphA;
        activeIsA = !activeIsA;
        current = nextChar;

        incoming.textContent = nextChar;
        if (outgoing.textContent) {
          outgoing.animate(
            [
              { transform: 'translate3d(0, 0%, 0) scale(1)', opacity: 1 },
              { transform: 'translate3d(0, -58%, 0) scale(1.08)', opacity: 0 }
            ],
            { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
        }
        incoming.animate(
          [
            { transform: 'translate3d(0, 58%, 0) scale(0.84)', opacity: 0 },
            { transform: 'translate3d(0, 0%, 0) scale(1)', opacity: 1 }
          ],
          { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
        );
      }
    };
  }

  function animateSvgMask(clipL, clipRest, duration) {
    return new Promise((resolve) => {
      const start = performance.now();
      function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      }
      function step(now) {
        const raw = Math.max(0, Math.min(1, (now - start) / duration));
        const p = Math.max(0, easeOutExpo(raw));
        if (clipL) {
          const wL = Math.max(0, 84 * p);
          clipL.setAttribute('x', (84 - wL).toFixed(2));
          clipL.setAttribute('width', wL.toFixed(2));
        }
        if (clipRest) {
          clipRest.setAttribute('width', Math.max(0, 386 * p).toFixed(2));
        }
        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  function animateSheenSweep(sheenLayer, sheenRect, duration) {
    return new Promise((resolve) => {
      if (!sheenLayer || !sheenRect) return resolve();
      const start = performance.now();
      function step(now) {
        const raw = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        const x = -180 + eased * 780;
        const opacity = Math.sin(raw * Math.PI) * 0.92;
        sheenRect.setAttribute('x', x.toFixed(1));
        sheenLayer.setAttribute('opacity', opacity.toFixed(3));
        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          sheenLayer.setAttribute('opacity', '0');
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  function runHeroAndScrollAnimations(heroDelay) {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReduced) {
      gsap.registerPlugin(ScrollTrigger);

      if (document.querySelector('.hero-anim')) {
        gsap.from('.hero-anim', {
          y: 32,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          delay: heroDelay,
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
    }
  }

  async function runPreloaderSequence() {
    const backdrop = document.getElementById('preloader-backdrop');
    const gridLayer = document.getElementById('preloader-grid');
    const chromeCanvas = document.getElementById('liquid-chrome-canvas');
    const countdownWrap = document.getElementById('preloader-countdown');
    const countdownTrack = countdownWrap?.querySelector('.countdown-track');
    const tensSlot = document.getElementById('digit-tens');
    const unitsSlot = document.getElementById('digit-units');
    const identityWrap = document.getElementById('preloader-identity');
    const preloaderLogo = document.getElementById('preloader-logo-svg');
    const taglineEl = document.getElementById('preloader-tagline');
    const eBars = [
      document.getElementById('l21-e-bar-1'),
      document.getElementById('l21-e-bar-2'),
      document.getElementById('l21-e-bar-3')
    ];
    const clipL = document.getElementById('l21-clip-l');
    const clipRest = document.getElementById('l21-clip-rest');
    const sheenLayer = document.getElementById('l21-sheen-layer');
    const sheenRect = document.getElementById('l21-sheen-rect');
    const headerLogo = document.querySelector('.l21-logo-header');

    try {
      sessionStorage.setItem('l21_preloader_seen', '1');
    } catch (_) {}

    const windowLoadPromise =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
    const pageReadyPromise = Promise.race([windowLoadPromise, wait(2400)]);
    const fontsReadyPromise =
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, wait(280)])
        : Promise.resolve();

    const chrome =
      window.LEVEL21LiquidChrome && chromeCanvas
        ? window.LEVEL21LiquidChrome.create(chromeCanvas, { preloaderEl: preloader })
        : null;

    if (chrome) chrome.setIntensity(0.42);

    await fontsReadyPromise;

    // Prepare striped E bars off-left inside the E mask zone before reveal
    eBars.forEach((bar) => {
      if (bar) bar.style.transform = 'translateX(-84px)';
    });

    // Stage 1: Depth-Driven Zoom-Into-Center Numeric Countdown (1 -> 21)
    const tensRoller = createDigitRoller(tensSlot, '');
    const unitsRoller = createDigitRoller(unitsSlot, '1');
    let currentZoom = 0.88;

    function zoomTrackTo(targetScale, duration = 180) {
      if (!countdownTrack) return;
      const from = currentZoom;
      currentZoom = targetScale;
      countdownTrack.animate(
        [
          { transform: `scale(${from.toFixed(4)})` },
          { transform: `scale(${targetScale.toFixed(4)})` }
        ],
        { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
    }

    // Emerge "1" smoothly from slightly deeper space into center focus
    if (countdownTrack) {
      await animateProps(
        countdownTrack,
        [
          { transform: 'scale(0.80)', opacity: 0 },
          { transform: 'scale(0.88)', opacity: 1 }
        ],
        { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }

    // 1 -> 9 (~0.95s)
    await wait(70);
    for (let n = 2; n <= 9; n++) {
      unitsRoller.rollTo(String(n), 150);
      zoomTrackTo(0.88 + (n - 1) * 0.008, 150);
      await wait(110);
    }

    // 10 -> 19 (~1.3s)
    if (chrome) chrome.setIntensity(0.56);
    tensSlot.classList.add('is-visible');
    tensRoller.rollTo('1', 210);
    unitsRoller.rollTo('0', 180);
    zoomTrackTo(0.96, 210);
    await wait(150);

    for (let n = 11; n <= 19; n++) {
      unitsRoller.rollTo(String(n % 10), 155);
      zoomTrackTo(0.96 + (n - 10) * 0.0055, 155);
      await wait(128);
    }

    // 20 -> 21 (~0.55s + deliberate hold on 21)
    if (chrome) chrome.setIntensity(0.72);
    tensRoller.rollTo('2', 235);
    unitsRoller.rollTo('0', 235);
    zoomTrackTo(1.03, 240);
    await wait(250);

    unitsRoller.rollTo('1', 240);
    zoomTrackTo(1.11, 280);
    await wait(360);

    // Stage 3 & 4: 21 settles & transforms into striped E + LEVEL21 wordmark
    if (chrome) chrome.setIntensity(0.78);

    const countdownOut = animateProps(
      countdownTrack,
      [
        { transform: `scale(${currentZoom.toFixed(4)}) translate3d(0, 0, 0)`, letterSpacing: '-0.04em', opacity: 1 },
        { transform: 'scale(0.96) translate3d(0, -10px, 0)', letterSpacing: '-0.08em', opacity: 0 }
      ],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    await wait(130);
    if (countdownWrap) countdownWrap.style.pointerEvents = 'none';
    if (identityWrap) identityWrap.style.opacity = '1';
    if (preloaderLogo) preloaderLogo.style.color = '#E6E6E6';

    // Stage 4: Three horizontal bars slide into the striped E
    const barAnims = eBars.map((bar, idx) =>
      animateProps(
        bar,
        [{ transform: 'translateX(-84px)' }, { transform: 'translateX(0px)' }],
        {
          duration: 320,
          delay: idx * 50,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      )
    );

    await wait(115);
    // Remaining letters of LEVEL 21 reveal via horizontal mask outward from striped E
    const wordmarkMaskAnim = animateSvgMask(clipL, clipRest, 380);

    await Promise.all([countdownOut, ...barAnims, wordmarkMaskAnim]);

    // Stage 5 & 6: Subtle chrome sheen detail across logo + tagline reveal
    const sheenPromise = animateSheenSweep(sheenLayer, sheenRect, 360);
    const settleWhitePromise = animateProps(
      preloaderLogo,
      [{ color: '#E6E6E6' }, { color: '#FFFFFF' }],
      { duration: 320, easing: 'ease-out' }
    );
    const taglinePromise = animateProps(
      taglineEl,
      [
        { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ],
      { duration: 340, delay: 70, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    await Promise.all([sheenPromise, settleWhitePromise, taglinePromise]);

    // Hold briefly & ensure website is ready before transitioning to header
    await Promise.all([wait(260), pageReadyPromise]);

    // Stage 7: Shared-Element Transition to Website Header (~0.8s)
    const taglineFade = animateProps(
      taglineEl,
      [
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, -6px, 0)' }
      ],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    await wait(60);

    const fromRect = preloaderLogo ? preloaderLogo.getBoundingClientRect() : null;
    const toRect = headerLogo ? headerLogo.getBoundingClientRect() : null;

    let logoFlight = Promise.resolve();
    if (preloaderLogo && fromRect && toRect && fromRect.width > 0 && toRect.width > 0) {
      const dx = toRect.left - fromRect.left;
      const dy = toRect.top - fromRect.top;
      const scale = toRect.width / fromRect.width;

      logoFlight = animateProps(
        preloaderLogo,
        [
          {
            transform: 'translate3d(0px, 0px, 0) scale(1)',
            color: '#FFFFFF'
          },
          {
            transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(6)})`,
            color: '#111111'
          }
        ],
        {
          duration: 800,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      );
    }

    if (chrome) {
      chrome.setIntensity(0.14);
      chrome.setOpacity(0.0);
    }

    const backdropFade = animateProps(
      backdrop,
      [{ backgroundColor: '#111111' }, { backgroundColor: '#F5F5F2' }],
      { duration: 780, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    const gridFade = gridLayer
      ? animateProps(gridLayer, [{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-out' })
      : Promise.resolve();

    const canvasFade = animateProps(
      chromeCanvas,
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 640, easing: 'ease-out' }
    );

    const fallbackEl = preloader.querySelector('.preloader-chrome-fallback');
    const fallbackFade = fallbackEl
      ? animateProps(fallbackEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' })
      : Promise.resolve();

    // Reveal header navigation links as light background emerges
    setTimeout(() => {
      document.documentElement.classList.add('l21-header-reveal');
    }, 380);

    await Promise.all([taglineFade, logoFlight, backdropFade, gridFade, canvasFade, fallbackFade]);

    // Seamless handoff: show real header logo in the exact same frame as preloader fades out
    if (headerLogo) headerLogo.style.opacity = '1';
    if (preloaderLogo) preloaderLogo.style.opacity = '0';
    preloader.style.pointerEvents = 'none';

    document.documentElement.classList.remove('l21-preloading', 'l21-header-reveal');
    if (headerLogo) headerLogo.style.opacity = '';

    await animateProps(
      preloader,
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 240, easing: 'ease-out' }
    );

    document.documentElement.classList.add('l21-no-preloader');
    preloader.style.display = 'none';
    if (chrome) chrome.destroy();

    runHeroAndScrollAnimations(0.02);
  }

  if (shouldPlayPreloader) {
    runPreloaderSequence();
  } else {
    document.documentElement.classList.remove('l21-preloading', 'l21-header-reveal');
    if (preloader) {
      document.documentElement.classList.add('l21-no-preloader');
      preloader.style.display = 'none';
    }
    runHeroAndScrollAnimations(0.05);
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
