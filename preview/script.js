(() => {
  const topbar = document.querySelector('.topbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = Array.from(document.querySelectorAll('.primary-links a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Sticky navbar appearance transition
  const updateTopbarScroll = () => {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 36);
  };

  // Active section highlight
  const updateActiveSection = () => {
    if (sections.length === 0) return;
    const scrollPos = window.scrollY + 140;
    let current = sections[0];
    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        current = section;
      }
    }
    for (const link of navLinks) {
      link.classList.toggle('active', link.getAttribute('href') === `#${current.id}`);
    }
  };

  window.addEventListener('scroll', () => {
    updateTopbarScroll();
    updateActiveSection();
  }, { passive: true });
  window.addEventListener('load', () => {
    updateTopbarScroll();
    updateActiveSection();
  });

  // Mobile menu toggle
  const closeMobileMenu = () => {
    if (!topbar || !navToggle) return;
    topbar.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && topbar) {
    navToggle.addEventListener('click', () => {
      const open = topbar.classList.toggle('menu-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    for (const link of navLinks) {
      link.addEventListener('click', closeMobileMenu);
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) {
        closeMobileMenu();
      }
    });
  }

  // Edition dropdown switcher
  const editionDropdown = document.querySelector('.edition-dropdown');
  const editionTrigger = document.querySelector('.edition-trigger');

  if (editionDropdown && editionTrigger) {
    editionTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = editionDropdown.classList.toggle('open');
      editionTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!editionDropdown.contains(e.target)) {
        editionDropdown.classList.remove('open');
        editionTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        editionDropdown.classList.remove('open');
        editionTrigger.setAttribute('aria-expanded', 'false');
        closeMobileMenu();
      }
    });
  }

  // Milestone timeline automatic status (Completed / Next / Upcoming)
  const milestoneItems = Array.from(document.querySelectorAll('.milestone-item[data-deadline]'));
  const updateMilestones = () => {
    const now = Date.now();
    let foundNext = false;

    for (const item of milestoneItems) {
      const ts = Date.parse(item.getAttribute('data-deadline') || '');
      const statusText = item.querySelector('.milestone-status-text');
      item.classList.remove('is-past', 'is-next');

      if (!Number.isNaN(ts) && now > ts) {
        item.classList.add('is-past');
        if (statusText) statusText.textContent = 'Completed';
      } else if (!foundNext) {
        foundNext = true;
        item.classList.add('is-next');
        if (statusText) statusText.textContent = 'Next Deadline';
      } else {
        if (statusText) statusText.textContent = 'Upcoming';
      }
    }
  };

  if (milestoneItems.length > 0) {
    updateMilestones();
    window.setInterval(updateMilestones, 60000);
  }

  // Dual-stage live countdown (Submission deadline -> Workshop day)
  const countdownEl = document.querySelector('[data-countdown-digits]');
  const countdownCaption = document.querySelector('[data-countdown-caption]');
  const countdownSub = document.querySelector('[data-countdown-sub]');

  const SUBMISSION_TS = Date.parse('2027-02-01T23:59:59-12:00'); // Feb 1, 2027 23:59 AoE
  const WORKSHOP_TS = Date.parse('2027-04-29T08:45:00-07:00');   // Apr 29, 2027 08:45 PDT

  const updateCountdown = () => {
    if (!countdownEl) return;
    const now = Date.now();
    let target = SUBMISSION_TS;
    if (now > SUBMISSION_TS) {
      target = WORKSHOP_TS;
      if (countdownCaption) countdownCaption.textContent = 'Countdown to Workshop @ ICLR 2027';
      if (countdownSub) countdownSub.textContent = 'April 29 or 30, 2027 · San Francisco, CA';
    }

    const diff = target - now;
    if (diff <= 0) {
      countdownEl.textContent = 'Workshop in Session';
      return;
    }

    const totalMins = Math.floor(diff / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    countdownEl.textContent = `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
  };

  updateCountdown();
  window.setInterval(updateCountdown, 30000);

  // Interactive schedule filter tabs
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const scheduleRows = Array.from(document.querySelectorAll('.schedule-row[data-category]'));

  for (const btn of filterBtns) {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      for (const b of filterBtns) {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      }
      for (const row of scheduleRows) {
        const cats = (row.getAttribute('data-category') || '').split(/\s+/);
        row.hidden = filter !== 'all' && !cats.includes(filter);
      }
    });
  }

  // Footer dynamic year
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = '2027';
  }

  // Lightweight Latent Representation Network Canvas in Hero
  const canvas = document.getElementById('latent-canvas');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animId = null;
    let isVisible = true;

    const palette = [
      'rgba(129, 140, 248, 0.75)', // Indigo (Perception)
      'rgba(34, 211, 238, 0.75)',  // Cyan (3D / World)
      'rgba(192, 132, 252, 0.72)', // Violet (Generation)
      'rgba(52, 211, 153, 0.68)'   // Emerald (Interaction)
    ];

    const nodes = [];
    const NODE_COUNT = 38;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36,
          vy: (Math.random() - 0.5) * 0.36,
          r: 1.8 + Math.random() * 2.1,
          color: palette[i % palette.length]
        });
      }
    };

    const step = () => {
      if (!isVisible) {
        animId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.22;
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(step);
    };

    resize();
    initNodes();
    step();

    window.addEventListener('resize', () => {
      resize();
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !animId) {
          step();
        }
      });
      obs.observe(canvas);
    }
  }
})();
