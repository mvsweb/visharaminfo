(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const welcomeOverlay = document.getElementById('vt-welcome');

  /* ===== Branded Company Welcome Intro (Fast & Non-Blocking) ===== */
  if (welcomeOverlay) {
    const dismissWelcome = () => welcomeOverlay.classList.add('is-done');
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      dismissWelcome();
    } else if (document.readyState === 'complete') {
      window.setTimeout(dismissWelcome, 500);
    } else {
      window.addEventListener('load', () => window.setTimeout(dismissWelcome, 550), { once: true });
      window.setTimeout(dismissWelcome, 1100);
    }
  }

  /* ===== Sticky Header ===== */
  const syncHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  syncHeaderState();
  window.addEventListener('scroll', syncHeaderState, { passive: true });

  /* ===== Mobile Navigation ===== */
  const setMenuOpen = (open) => {
    if (!menuToggle || !navLinks) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    navLinks.classList.toggle('is-open', open);
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (!navLinks.classList.contains('is-open')) return;
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 991 && navLinks.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ===== Hero Capability Showcase + 3D Accent Color Sync ===== */
  const showcaseSlides = [
    {
      title: 'SAP Business One Implementation & Support',
      text: 'Implementation, upgrades, migrations and day-to-day administration for SAP Business One on SAP HANA or Microsoft SQL Server—covering SLD, licensing, Service Layer, Browser Access, mobile services and backups.',
      image: 'images/banner-2.svg',
      alt: 'SAP Business One implementation and support illustration'
    },
    {
      title: 'Secure Cloud & Server Infrastructure',
      text: 'Architecture, deployment and ongoing support for Microsoft Azure and AWS environments, including Windows Server, SUSE Linux, Ubuntu, private networking, storage, backup and monitoring.',
      image: 'images/testi-1.svg',
      alt: 'Cloud and server infrastructure illustration'
    },
    {
      title: 'Identity, VPN & Firewall Security',
      text: 'Microsoft Entra ID SSO, MFA, secure RDP/RDS access, client and site-to-site VPNs, and FortiGate firewall policies designed around least privilege and business continuity.',
      image: 'images/testi-3.svg',
      alt: 'Identity, VPN and firewall security illustration'
    },
    {
      title: 'Monitoring, Backup & Automation',
      text: 'Grafana, Loki, rsyslog and Azure Monitor dashboards, backup verification and PowerShell or Linux automation to improve visibility and reduce manual administration.',
      image: 'images/banner-2.svg',
      alt: 'Monitoring, backup and automation illustration'
    },
    {
      title: 'Web Applications & Business Portals',
      text: 'Responsive websites, e-commerce stores and business portals tailored around practical workflows, mobile usability and dependable long-term support.',
      image: 'images/testi-3.svg',
      alt: 'Web applications and business portals illustration'
    }
  ];

  const showcaseBox = document.querySelector('.hero-showcase');
  const showcaseTabs = Array.from(document.querySelectorAll('.showcase-tab'));
  const showcaseImg = document.getElementById('showcase-image');
  const showcaseTitle = document.getElementById('showcase-title');
  const showcaseText = document.getElementById('showcase-text');

  if (showcaseTabs.length && showcaseImg && showcaseTitle && showcaseText) {
    let activeIndex = 0;
    let autoTimer = null;
    let userInteracted = false;

    const renderSlide = (index, emitEvent = true) => {
      const slide = showcaseSlides[index];
      if (!slide) return;
      activeIndex = index;
      showcaseTabs.forEach((tab, idx) => {
        const selected = idx === index;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', String(selected));
      });
      showcaseImg.src = slide.image;
      showcaseImg.alt = slide.alt;
      showcaseTitle.textContent = slide.title;
      showcaseText.textContent = slide.text;

      if (emitEvent) {
        window.dispatchEvent(new CustomEvent('vt:showcase-change', { detail: { index } }));
      }
    };

    const stopAutoRotate = () => {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    const startAutoRotate = () => {
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion || userInteracted || autoTimer) return;
      autoTimer = window.setInterval(() => {
        renderSlide((activeIndex + 1) % showcaseSlides.length, true);
      }, 6000);
    };

    showcaseTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        userInteracted = true;
        stopAutoRotate();
        renderSlide(idx, true);
      });
    });

    if (showcaseBox) {
      showcaseBox.addEventListener('mouseenter', stopAutoRotate);
      showcaseBox.addEventListener('mouseleave', () => {
        if (!userInteracted) startAutoRotate();
      });
      showcaseBox.addEventListener('focusin', stopAutoRotate);
    }

    renderSlide(0, false);
    startAutoRotate();
  }

  /* ===== Interactive 3D Pointer Card Tilt (Desktop Hover) ===== */
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!reducedMotion && finePointer) {
    const tiltTargets = document.querySelectorAll('.hero-showcase, .pillar-card, .service-card, .portfolio-card');
    tiltTargets.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(950px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ===== Scroll Reveal ===== */
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (revealNodes.length) {
    if ('IntersectionObserver' in window && !reducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      revealNodes.forEach((el) => observer.observe(el));
    } else {
      revealNodes.forEach((el) => el.classList.add('is-revealed'));
    }
  }

  /* ===== Portfolio Filters ===== */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const portfolioCards = Array.from(document.querySelectorAll('.portfolio-card'));

  if (filterButtons.length && portfolioCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const category = button.getAttribute('data-filter') || 'all';
        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
        portfolioCards.forEach((card) => {
          const cardCategory = card.getAttribute('data-category') || '';
          card.hidden = category !== 'all' && cardCategory !== category;
        });
      });
    });
  }

  /* ===== Enquiry Popup Modal & Floating Widget ===== */
  const modal = document.getElementById('vt-enquiry-modal');
  const modalCloseBtn = document.getElementById('vt-modal-close');
  const widgetBtn = document.getElementById('vt-widget-btn');
  const messageInput = document.getElementById('message');
  const nameField = document.getElementById('name');
  const topicChips = Array.from(document.querySelectorAll('.topic-chip'));
  let lastTrigger = null;

  const selectTopic = (topicText, onlyIfEmpty = false) => {
    topicChips.forEach((chip) => {
      chip.classList.toggle('is-selected', chip.getAttribute('data-topic') === topicText);
    });
    if (!messageInput) return;
    const current = messageInput.value.trim();
    const prefix = `Topic: ${topicText}\n`;
    if (onlyIfEmpty && current.length > 0) return;
    if (!current) {
      messageInput.value = `${prefix}Requirement details: `;
    } else if (!current.startsWith('Topic:')) {
      messageInput.value = `${prefix}${current}`;
    } else {
      messageInput.value = current.replace(/^Topic:[^\n]*\n?/, prefix);
    }
  };

  const openModal = (topicText = '', triggerEl = null) => {
    if (!modal) return;
    lastTrigger = triggerEl || document.activeElement;
    if (topicText) selectTopic(topicText, true);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    window.setTimeout(() => {
      if (nameField) nameField.focus();
    }, 80);
  };

  const closeModal = () => {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  if (widgetBtn) {
    widgetBtn.addEventListener('click', () => openModal('', widgetBtn));
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  document.querySelectorAll('[data-open-enquiry]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      if (navLinks && navLinks.classList.contains('is-open')) setMenuOpen(false);
      const topic = trigger.getAttribute('data-enquire-topic') || '';
      openModal(topic, trigger);
    });
  });

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const topic = chip.getAttribute('data-topic') || '';
      if (!topic) return;
      selectTopic(topic, false);
      if (messageInput) messageInput.focus();
    });
  });

  /* ===== Contact Form Validation & Google Apps Script / Firebase Endpoint ===== */
  const GOOGLE_ENQUIRY_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzjryIh9uO9Za2ShmrlEnsu936b0bjwS6uXQzyxTI7O3Mo6SJD1ejGpc71N4Ubsf5JV-Q/exec';
  const contactForm = document.querySelector('.contact-form');
  const formStatus = document.querySelector('.form-status');

  if (contactForm && formStatus) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const mobileField = document.getElementById('mobile');
    const emailField = document.getElementById('email');
    const honeyField = contactForm.querySelector('input[name="_honey"]');

    const setFieldError = (input, message) => {
      if (!input) return;
      const wrapper = input.closest('.form-field');
      const errorEl = wrapper ? wrapper.querySelector('.field-error') : null;
      if (wrapper) wrapper.classList.toggle('has-error', Boolean(message));
      if (errorEl) errorEl.textContent = message || '';
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    const setStatus = (type, htmlMessage) => {
      formStatus.className = `form-status is-visible is-${type}`;
      formStatus.innerHTML = htmlMessage;
    };

    const validateForm = () => {
      let valid = true;

      const nameVal = (nameField?.value || '').trim();
      if (nameVal.length < 2) {
        setFieldError(nameField, 'Please enter your name (at least 2 characters).');
        valid = false;
      } else {
        setFieldError(nameField, '');
      }

      const mobileVal = (mobileField?.value || '').trim();
      const digitsOnly = mobileVal.replace(/\D/g, '');
      if (!/^[0-9+\-\s()]{7,20}$/.test(mobileVal) || digitsOnly.length < 7) {
        setFieldError(mobileField, 'Please enter a valid phone number.');
        valid = false;
      } else {
        setFieldError(mobileField, '');
      }

      const emailVal = (emailField?.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError(emailField, 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(emailField, '');
      }

      const messageVal = (messageInput?.value || '').trim();
      if (messageVal.length < 10) {
        setFieldError(messageInput, 'Please describe your requirement (at least 10 characters).');
        valid = false;
      } else {
        setFieldError(messageInput, '');
      }

      return valid;
    };

    [nameField, mobileField, emailField, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        if (input.closest('.form-field')?.classList.contains('has-error')) {
          validateForm();
        }
      });
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (honeyField && honeyField.value.trim() !== '') {
        setStatus('success', 'Thank you. Your enquiry has been received.');
        contactForm.reset();
        return;
      }

      if (!validateForm()) {
        setStatus('error', 'Please review the highlighted fields and try again.');
        const firstInvalid = contactForm.querySelector('.has-error input, .has-error textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const cleanName = (nameField?.value || '').trim();
      const cleanMobile = (mobileField?.value || '').trim();
      const cleanEmail = (emailField?.value || '').trim();
      const cleanMessage = (messageInput?.value || '').trim();

      const hasGoogleEndpoint =
        typeof GOOGLE_ENQUIRY_ENDPOINT === 'string' &&
        GOOGLE_ENQUIRY_ENDPOINT.startsWith('https://');

      const buildDirectLinks = () => {
        const textBody = `Hello Vtechiee,\nName: ${cleanName}\nPhone: ${cleanMobile}\nEmail: ${cleanEmail}\nRequirement: ${cleanMessage}`;
        const waHref = `https://wa.me/919487461246?text=${encodeURIComponent(textBody)}`;
        const mailSubject = encodeURIComponent(`Vtechiee Enquiry from ${cleanName}`);
        const mailBody = encodeURIComponent(textBody);
        const mailHref = `mailto:info@vtechiee.com?cc=support@vtechiee.com&subject=${mailSubject}&body=${mailBody}`;
        return `<a href="${waHref}" target="_blank" rel="noopener noreferrer">Send via WhatsApp Business</a> or <a href="${mailHref}">Open Pre-filled Email (info@vtechiee.com)</a>.`;
      };

      if (!hasGoogleEndpoint) {
        setStatus(
          'info',
          `Your enquiry details are ready. Send directly in one click: ${buildDirectLinks()}`
        );
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : 'Send Enquiry';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      setStatus('info', 'Sending your enquiry...');

      try {
        const response = await fetch(GOOGLE_ENQUIRY_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            name: cleanName,
            mobile: cleanMobile,
            email: cleanEmail,
            message: cleanMessage,
            _honey: ''
          })
        });
        const result = await response.json().catch(() => ({ ok: response.ok }));
        if (!response.ok || result.ok === false) {
          throw new Error(result.message || 'Unable to send enquiry.');
        }

        setStatus('success', 'Thank you! Your enquiry has been sent successfully. We will get back to you shortly.');
        contactForm.reset();
        topicChips.forEach((chip) => chip.classList.remove('is-selected'));
      } catch (err) {
        setStatus(
          'error',
          `Automatic sending failed right now. Send directly: ${buildDirectLinks()}`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  }
})();
