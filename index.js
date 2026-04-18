/* ============================================================
   AzureBay Luxury Hotel — script.js
   ============================================================ */

/* ─────────────────────────────────────────
   1. NAVBAR — scroll state + hamburger
   ───────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Scrolled state
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
})();


/* ─────────────────────────────────────────
   2. FLATPICKR DATE PICKERS
   ───────────────────────────────────────── */
(function initDatePickers() {
  if (typeof flatpickr === 'undefined') return;

  const today = new Date();

  const checkinPicker = flatpickr('#checkin', {
    minDate:    today,
    dateFormat: 'D, d M Y',
    disableMobile: true,
    onChange(selectedDates) {
      // Set checkout minimum to one day after check-in
      if (selectedDates.length) {
        const nextDay = new Date(selectedDates[0]);
        nextDay.setDate(nextDay.getDate() + 1);
        checkoutPicker.set('minDate', nextDay);

        // Auto-advance to checkout if not yet set
        const coVal = checkoutPicker.selectedDates[0];
        if (!coVal || coVal <= selectedDates[0]) {
          checkoutPicker.setDate(nextDay, true);
        }
      }
    }
  });

  const checkoutPicker = flatpickr('#checkout', {
    minDate:    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
    dateFormat: 'D, d M Y',
    disableMobile: true
  });

  // Expose pickers for validation
  window._checkinPicker  = checkinPicker;
  window._checkoutPicker = checkoutPicker;
})();


/* ─────────────────────────────────────────
   3. BOOKING FORM VALIDATION
   ───────────────────────────────────────── */
(function initBooking() {
  const btn   = document.getElementById('searchBtn');
  const errEl = document.getElementById('bookingError');

  if (!btn) return;

  btn.addEventListener('click', () => {
    errEl.textContent = '';

    const checkin  = window._checkinPicker  ? window._checkinPicker.selectedDates[0]  : null;
    const checkout = window._checkoutPicker ? window._checkoutPicker.selectedDates[0] : null;
    const adults   = parseInt(document.getElementById('adults').value, 10);

    if (!checkin) {
      errEl.textContent = 'Please select a check-in date.';
      return;
    }

    if (!checkout) {
      errEl.textContent = 'Please select a check-out date.';
      return;
    }

    if (checkout <= checkin) {
      errEl.textContent = 'Check-out date must be after check-in date.';
      return;
    }

    if (!adults || adults < 1) {
      errEl.textContent = 'Please select at least 1 adult.';
      return;
    }

    // Success feedback
    btn.textContent = 'Searching…';
    btn.disabled    = true;

    setTimeout(() => {
      btn.innerHTML   = '<i class="fas fa-check"></i> Rooms Found!';
      btn.style.background = '#27ae60';
      // Scroll to rooms section
      document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' });

      setTimeout(() => {
        btn.innerHTML   = '<i class="fas fa-search"></i> Search Rooms';
        btn.style.background = '';
        btn.disabled    = false;
      }, 3000);
    }, 1200);
  });
})();


/* ─────────────────────────────────────────
   4. TESTIMONIAL SLIDER
   ───────────────────────────────────────── */
(function initTestimonialSlider() {
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots   = document.querySelectorAll('.dot');

  if (!slides.length) return;

  let current  = 0;
  let autoplay = null;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAutoplay() {
    autoplay = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAutoplay() {
    clearInterval(autoplay);
  }

  // Dot clicks
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      stopAutoplay();
      goTo(parseInt(dot.dataset.index, 10));
      startAutoplay();
    });
  });

  // Pause on hover
  const slider = document.getElementById('testimonialSlider');
  if (slider) {
    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);
  }

  startAutoplay();
})();


/* ─────────────────────────────────────────
   5. ACCORDION (Restaurant Menu)
   ───────────────────────────────────────── */
(function initAccordion() {
  const items = document.querySelectorAll('.accordion-item');

  items.forEach(item => {
    const trigger = item.querySelector('.accordion-trigger');

    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all
      items.forEach(i => i.classList.remove('active'));

      // Open clicked (unless it was already open)
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
})();


/* ─────────────────────────────────────────
   6. SCROLL REVEAL (Intersection Observer)
   ───────────────────────────────────────── */
(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────
   7. GALLERY LIGHTBOX
   ───────────────────────────────────────── */
(function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lightboxImg');
  const lbClose  = document.getElementById('lightboxClose');
  const lbPrev   = document.getElementById('lightboxPrev');
  const lbNext   = document.getElementById('lightboxNext');

  if (!lightbox) return;

  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  let currentIndex   = 0;

  function getImages() {
    return galleryItems.map(item => item.querySelector('img').src);
  }

  function open(index) {
    const images  = getImages();
    currentIndex  = (index + images.length) % images.length;
    lbImg.src     = images[currentIndex];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function navigate(dir) {
    open(currentIndex + dir);
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click',  () => navigate(-1));
  lbNext.addEventListener('click',  () => navigate(1));

  // Close on backdrop click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      close();
    if (e.key === 'ArrowLeft')   navigate(-1);
    if (e.key === 'ArrowRight')  navigate(1);
  });
})();


/* ─────────────────────────────────────────
   8. CONTACT FORM VALIDATION
   ───────────────────────────────────────── */
(function initContactForm() {
  const form        = document.getElementById('contactForm');
  if (!form) return;

  const nameInput   = document.getElementById('contactName');
  const emailInput  = document.getElementById('contactEmail');
  const messageInput= document.getElementById('contactMessage');
  const nameErr     = document.getElementById('nameError');
  const emailErr    = document.getElementById('emailError');
  const messageErr  = document.getElementById('messageError');
  const successEl   = document.getElementById('formSuccess');

  function clearErrors() {
    [nameErr, emailErr, messageErr].forEach(el => el.textContent = '');
    successEl.textContent = '';
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  function validateField(input, errEl, condition, message) {
    if (!condition) {
      errEl.textContent = message;
      input.style.borderColor = '#e74c3c';
      return false;
    }
    errEl.textContent = '';
    input.style.borderColor = '';
    return true;
  }

  // Inline validation on blur
  nameInput.addEventListener('blur', () => {
    validateField(nameInput, nameErr, nameInput.value.trim().length >= 2, 'Please enter your full name.');
  });

  emailInput.addEventListener('blur', () => {
    validateField(emailInput, emailErr, isValidEmail(emailInput.value), 'Please enter a valid email address.');
  });

  messageInput.addEventListener('blur', () => {
    validateField(messageInput, messageErr, messageInput.value.trim().length >= 10, 'Message must be at least 10 characters.');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const v1 = validateField(nameInput,    nameErr,    nameInput.value.trim().length >= 2,      'Please enter your full name.');
    const v2 = validateField(emailInput,   emailErr,   isValidEmail(emailInput.value),           'Please enter a valid email address.');
    const v3 = validateField(messageInput, messageErr, messageInput.value.trim().length >= 10,   'Message must be at least 10 characters.');

    if (!v1 || !v2 || !v3) return;

    // Simulate submission
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled    = true;

    setTimeout(() => {
      successEl.textContent   = 'Thank you! We will get back to you within 24 hours.';
      form.reset();
      submitBtn.innerHTML  = '<i class="fas fa-paper-plane"></i> Send Message';
      submitBtn.disabled   = false;
      [nameInput, emailInput, messageInput].forEach(el => el.style.borderColor = '');
    }, 1500);
  });
})();


/* ─────────────────────────────────────────
   9. SMOOTH SCROLL (polyfill for older safari)
   ───────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();


/* ─────────────────────────────────────────
   10. PARALLAX on hero image (subtle)
   ───────────────────────────────────────── */
(function initParallax() {
  const heroImg = document.querySelector('.hero-img');
  if (!heroImg) return;

  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    heroImg.style.transform = `scale(1) translateY(${scrolled * 0.25}px)`;
  }, { passive: true });
})();