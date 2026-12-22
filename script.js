(() => {
  'use strict';

  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav a');
  const sections = document.querySelectorAll('main section[id]');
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  }

  /* Header border on scroll */
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Active nav highlight */
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      });
    }, { rootMargin: '-35% 0px -58% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* Mobile menu */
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

  /* Real screenshot tabs per work item */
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
          img.src = tab.dataset.src;
          img.alt = tab.dataset.alt || img.alt;
        }
        if (urlLabel && tab.dataset.url) urlLabel.textContent = tab.dataset.url;
        if (caption && tab.dataset.caption) caption.textContent = tab.dataset.caption;
        if (frameBtn && tab.dataset.caption) frameBtn.dataset.caption = tab.dataset.caption;
      });
    });
  });

  /* Lightbox for full-size real screenshot inspection */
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

  /* Meta Ads region filter */
  const adFilterBtns = document.querySelectorAll('#ads-filters .shot-tab');
  const adCards = document.querySelectorAll('.ad-card');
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
    });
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

  /* WhatsApp contact form */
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
