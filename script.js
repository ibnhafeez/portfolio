(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scroll-progress');
  const themeToggle = document.getElementById('theme-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuBtn = document.getElementById('menu-btn');
  const mobileClose = document.getElementById('mobile-close');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  /* ============================================================
     THEME TOGGLE (Takhlees-inspired light/obsidian-emerald switch)
     ============================================================ */
  const STORAGE_KEY = 'portfolio-theme';

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    if (themeToggle) {
      themeToggle.setAttribute('aria-checked', String(next === 'dark'));
      themeToggle.setAttribute('title', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  // Sync aria state on initial load
  applyTheme(currentTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !prefersReduced) {
        document.startViewTransition(() => applyTheme(next));
      } else {
        applyTheme(next);
      }
    });
  }

  /* ============================================================
     HEADER BORDER & SCROLL PROGRESS BAR
     ============================================================ */
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ============================================================
     SCROLL REVEALS, ANIMATED BARS & COUNT-UP NUMBERS
     ============================================================ */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const useComma = el.dataset.comma !== 'false';

    if (prefersReduced) {
      el.textContent = prefix + formatNum(target, decimals, useComma) + suffix;
      return;
    }

    const duration = 950;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = prefix + formatNum(val, decimals, useComma) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + formatNum(target, decimals, useComma) + suffix;
    }
    requestAnimationFrame(tick);
  }

  function formatNum(num, decimals, useComma) {
    const fixed = num.toFixed(decimals);
    if (!useComma) return fixed;
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  const revealEls = document.querySelectorAll('[data-reveal]');
  const barContainers = document.querySelectorAll('[data-bars]');
  const counterEls = document.querySelectorAll('[data-count]');

  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => revealObs.observe(el));

    const barObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('bars-ready');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    barContainers.forEach((el) => barObs.observe(el));

    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    counterEls.forEach((el) => countObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    barContainers.forEach((el) => el.classList.add('bars-ready'));
    counterEls.forEach((el) => animateCounter(el));
  }

  /* ============================================================
     MOBILE MENU
     ============================================================ */
  function setMenu(open) {
    if (!mobileMenu) return;
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(true));
  if (mobileClose) mobileClose.addEventListener('click', () => setMenu(false));
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  /* ============================================================
     SCREENSHOT TABS (WORK PAGE)
     ============================================================ */
  document.querySelectorAll('.work-media').forEach((block) => {
    const tabs = block.querySelectorAll('.shot-tab');
    const img = block.querySelector('.shot-img-wrap img');
    const urlLabel = block.querySelector('.shot-bar-url');
    const caption = block.querySelector('.shot-caption');
    const frameBtn = block.querySelector('.shot-frame');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        if (img && tab.dataset.src) {
          img.classList.remove('is-swapping');
          void img.offsetWidth;
          img.src = tab.dataset.src;
          img.alt = tab.dataset.alt || img.alt;
          img.classList.add('is-swapping');
        }
        if (urlLabel && tab.dataset.url) urlLabel.textContent = tab.dataset.url;
        if (caption && tab.dataset.caption) caption.textContent = tab.dataset.caption;
        if (frameBtn && tab.dataset.caption) frameBtn.dataset.caption = tab.dataset.caption;
      });
    });
  });

  /* ============================================================
     META ADS REGION FILTER (ADS PAGE)
     ============================================================ */
  const adFilterBtns = document.querySelectorAll('#ads-filters .shot-tab');
  const adCards = document.querySelectorAll('.ad-card');
  const adBarRows = document.querySelectorAll('.bar-row[data-region]');

  adFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const region = btn.dataset.region;
      adFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      adCards.forEach((card) => {
        const show = region === 'all' || card.dataset.region === region;
        card.classList.toggle('is-hidden', !show);
      });
      adBarRows.forEach((row) => {
        const show = region === 'all' || row.dataset.region === region;
        row.style.display = show ? '' : 'none';
      });
    });
  });

  /* ============================================================
     LIGHTBOX
     ============================================================ */
  function openLightbox(btn) {
    const img = btn.querySelector('img');
    if (!img || !lightbox || !lightboxImg) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = btn.dataset.caption || img.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.shot-frame, .ad-card-btn, .seo-card-btn').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn));
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenu(false);
      closeLightbox();
    }
  });

  /* ============================================================
     COPY BUTTONS (CONTACT PAGE)
     ============================================================ */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch (_) {
        showToast(value);
      }
    });
  });

  /* ============================================================
     WHATSAPP CONTACT FORM (CONTACT PAGE)
     ============================================================ */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value.trim();
      const email = document.getElementById('cf-email').value.trim();
      const phone = document.getElementById('cf-phone').value.trim();
      const subject = document.getElementById('cf-subject').value;
      const message = document.getElementById('cf-message').value.trim();

      const lines = [
        'Hi Sabith,',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        `Subject: ${subject}`,
        '',
        message
      ].filter((x) => x !== null);

      window.open('https://wa.me/971507033492?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp…');
    });
  }
})();
