/* =========================================================
   POSH HEALTHCLUB – Main JavaScript
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ─── PAGE LOADER ──────────────────────────────────────────
  const loader = document.querySelector('.loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 1400);
    document.body.style.overflow = 'hidden';
  }

  // ─── NAVBAR SCROLL ────────────────────────────────────────
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  // ─── ACTIVE NAV LINKS ─────────────────────────────────────
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ─── HAMBURGER MENU ───────────────────────────────────────
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // ─── AOS (ANIMATE ON SCROLL) ──────────────────────────────
  const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };
  const aosObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.aosDelay || 0;
        setTimeout(() => {
          entry.target.classList.add('aos-animate');
        }, parseInt(delay));
        aosObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('[data-aos]').forEach(el => aosObserver.observe(el));

  // ─── COUNTER ANIMATIONS ───────────────────────────────────
  function animateCounter(el) {
    const target = parseInt(el.dataset.target || el.textContent);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 2000;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

  // ─── TESTIMONIALS SLIDER ──────────────────────────────────
  const testimonialsTrack = document.querySelector('.testimonials-track');
  if (testimonialsTrack) {
    const cards       = testimonialsTrack.querySelectorAll('.testimonial-card');
    const dotsWrapper = document.querySelector('.slider-dots');
    const prevBtn     = document.querySelector('[data-slider="prev"]');
    const nextBtn     = document.querySelector('[data-slider="next"]');
    let current = 0;

    // Determine cards per view
    function cardsPerView() {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 1024) return 2;
      return 3;
    }

    // Build dots
    let totalSlides = Math.ceil(cards.length / cardsPerView());
    function buildDots() {
      if (!dotsWrapper) return;
      dotsWrapper.innerHTML = '';
      totalSlides = Math.ceil(cards.length / cardsPerView());
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot' + (i === current ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsWrapper.appendChild(dot);
      }
    }

    function goTo(idx) {
      current = (idx + totalSlides) % totalSlides;
      const cpv = cardsPerView();
      const cardWidth = cards[0].offsetWidth + 24; // 24 = gap
      testimonialsTrack.style.transform = `translateX(-${current * cpv * cardWidth}px)`;
      dotsWrapper && dotsWrapper.querySelectorAll('.dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    prevBtn && prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn && nextBtn.addEventListener('click', () => goTo(current + 1));

    buildDots();
    window.addEventListener('resize', () => { buildDots(); goTo(0); });

    // Auto-play
    let autoplay = setInterval(() => goTo(current + 1), 4000);
    testimonialsTrack.addEventListener('mouseenter', () => clearInterval(autoplay));
    testimonialsTrack.addEventListener('mouseleave', () => {
      autoplay = setInterval(() => goTo(current + 1), 4000);
    });
  }

  // ─── GALLERY SLIDERS ──────────────────────────────────────
  document.querySelectorAll('.gallery-slider').forEach(slider => {
    const track  = slider.querySelector('.gallery-track');
    const slides = slider.querySelectorAll('.gallery-slide');
    const prevBtn = slider.querySelector('[data-gallery-prev]');
    const nextBtn = slider.querySelector('[data-gallery-next]');
    if (!track || !slides.length) return;
    let idx = 0;

    function updateGallery() {
      track.style.transform = `translateX(-${idx * 100}%)`;
    }

    prevBtn && prevBtn.addEventListener('click', () => { idx = (idx - 1 + slides.length) % slides.length; updateGallery(); });
    nextBtn && nextBtn.addEventListener('click', () => { idx = (idx + 1) % slides.length; updateGallery(); });
  });

  // ─── GYM PAGE TOGGLE ──────────────────────────────────────
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const gymPanels  = document.querySelectorAll('.gym-panel');
  if (toggleBtns.length) {
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toggleBtns.forEach(b => b.classList.remove('active'));
        gymPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = document.querySelector('#' + btn.dataset.target);
        if (target) {
          target.classList.add('active');
          // Re-trigger AOS for newly visible elements
          target.querySelectorAll('[data-aos]').forEach(el => {
            if (!el.classList.contains('aos-animate')) el.classList.add('aos-animate');
          });
        }
      });
    });
  }

  // ─── MEMBERSHIP TABS ──────────────────────────────────────
  const memTabs   = document.querySelectorAll('.mem-tab');
  const memPanels = document.querySelectorAll('.mem-panel');
  if (memTabs.length) {
    memTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        memTabs.forEach(t => t.classList.remove('active'));
        memPanels.forEach(p => p.classList.remove('active-panel'));
        tab.classList.add('active');
        const target = document.querySelector('#' + tab.dataset.tab);
        if (target) target.classList.add('active-panel');
      });
    });
    // Ensure first panel is shown on load
    if (memPanels[0]) memPanels[0].classList.add('active-panel');
  }

  // ─── BMI CALCULATOR ───────────────────────────────────────
  const bmiForm = document.getElementById('bmi-form');
  if (bmiForm) {
    bmiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const height = parseFloat(document.getElementById('bmi-height').value);
      const weight = parseFloat(document.getElementById('bmi-weight').value);
      const unit   = document.getElementById('bmi-unit').value;
      if (!height || !weight) return;

      let bmi;
      if (unit === 'metric') {
        const hm = height / 100;
        bmi = weight / (hm * hm);
      } else {
        bmi = (703 * weight) / (height * height);
      }

      bmi = Math.round(bmi * 10) / 10;

      let category, advice, color;
      if (bmi < 18.5) {
        category = 'Underweight'; advice = 'Consider a nutrition plan to gain healthy mass.'; color = '#4A90E2';
      } else if (bmi < 25) {
        category = 'Normal Weight'; advice = 'Great shape! Keep maintaining your lifestyle.'; color = '#4CAF50';
      } else if (bmi < 30) {
        category = 'Overweight'; advice = 'Our HIIT & cardio programs can help you reach your goal.'; color = '#FFD400';
      } else {
        category = 'Obese'; advice = 'Let our certified trainers craft a personalised plan for you.'; color = '#FF5722';
      }

      // Indicator position (BMI 10–40 range → 0–100%)
      const pos = Math.min(Math.max(((bmi - 10) / 30) * 100, 0), 100);

      const resultEl = document.getElementById('bmi-result');
      if (resultEl) {
        resultEl.innerHTML = `
          <div class="bmi-number" style="color:${color}">${bmi}</div>
          <div class="bmi-category" style="color:${color}">${category}</div>
          <div class="bmi-advice">${advice}</div>
          <div class="bmi-scale">
            <div class="bmi-indicator" style="left:${pos}%"></div>
          </div>
        `;
      }
    });
  }

  // ─── BEFORE/AFTER SLIDER ─────────────────────────────────
  const baSlider = document.querySelector('.before-after');
  if (baSlider) {
    const handle   = baSlider.querySelector('.ba-slider');
    const afterImg = baSlider.querySelector('.ba-after');
    let dragging = false;

    function setPosition(x) {
      const rect = baSlider.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.min(Math.max(pct, 2), 98);
      handle.style.left = pct + '%';
      afterImg.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    }

    handle.addEventListener('mousedown',  () => dragging = true);
    window.addEventListener('mouseup',    () => dragging = false);
    window.addEventListener('mousemove',  e => { if (dragging) setPosition(e.clientX); });

    handle.addEventListener('touchstart', e => { dragging = true; }, { passive: true });
    window.addEventListener('touchend',   () => dragging = false);
    window.addEventListener('touchmove',  e => { if (dragging) setPosition(e.touches[0].clientX); }, { passive: true });
  }

  // ─── FAQ ACCORDION ────────────────────────────────────────
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // ─── SMOOTH SCROLL ────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ─── PARALLAX HERO ────────────────────────────────────────
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      heroBg.style.transform = `scale(1.05) translateY(${scrolled * 0.3}px)`;
    }, { passive: true });
  }

  // ─── CONTACT FORM SUBMIT ──────────────────────────────────
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
      btn.style.background = '#4CAF50';
      btn.style.borderColor = '#4CAF50';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.style.borderColor = '';
        contactForm.reset();
      }, 3000);
    });
  }

  // ─── STAGGERED CARD ANIMATIONS ───────────────────────────
  document.querySelectorAll('.why-grid, .trainers-grid, .membership-grid').forEach(grid => {
    const items = grid.children;
    Array.from(items).forEach((item, i) => {
      item.style.transitionDelay = `${i * 80}ms`;
    });
  });

  // ─── PARALLAX CARDS (TILT) ────────────────────────────────
  document.querySelectorAll('.plan-card, .why-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      card.style.transform = `translateY(-8px) rotateX(${-y}deg) rotateY(${x}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ─── INSTAGRAM PLACEHOLDER IMAGES ────────────────────────
  // Since insta images use hero/gym images, we cycle them
  document.querySelectorAll('.insta-item img').forEach((img, i) => {
    img.addEventListener('error', () => {
      img.src = '../assets/images/hero.png';
    });
  });

});
