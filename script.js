(function() {
  console.log('RJD Frothy Friend\'s Cafe — Auto-slide active');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === "#" || href === "") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // MENU TAB FILTERING
  const tabs = document.querySelectorAll('.menu-tab');
  const menuCards = document.querySelectorAll('.menu-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', function() {
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');

      const category = this.getAttribute('data-category');

      menuCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.classList.remove('hidden');
          card.style.animation = 'none';
          card.offsetHeight; 
          card.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // HERO SLIDER
  const slides = document.querySelectorAll('.hero-slider .slide');
  const dots = document.querySelectorAll('.slider-dots .dot');
  let currentSlide = 0;
  let slideInterval;
  const SLIDE_DURATION = 4000; 

  function goToSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove('active', 'prev', 'next');
      
      if (i === index) {
        slide.classList.add('active');
      } else if (i === (index - 1 + slides.length) % slides.length) {
        slide.classList.add('prev'); 
      } else {
        slide.classList.add('next'); 
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });

    currentSlide = index;
  }

  function nextSlide() {
    const next = (currentSlide + 1) % slides.length;
    goToSlide(next);
  }

  function startAutoSlide() {
    if (slideInterval) clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, SLIDE_DURATION);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startAutoSlide(); 
    });
  });

  if (slides.length > 0) {
    goToSlide(0);
    startAutoSlide();

    const heroSection = document.querySelector('.hero');
    if (!isTouchDevice) {
      heroSection.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
      });
      heroSection.addEventListener('mouseleave', () => {
        startAutoSlide();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearInterval(slideInterval);
      } else {
        startAutoSlide();
      }
    });
  }

  // MOBILE SWIPE
  const heroSlider = document.querySelector('.hero-slider');
  let touchStartX = 0;
  let touchEndX = 0;

  if (heroSlider && isTouchDevice) {
    heroSlider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      clearInterval(slideInterval);
    }, { passive: true });

    heroSlider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      startAutoSlide();
    }, { passive: true });
  }

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (diff > swipeThreshold) {
      nextSlide(); 
    } else if (diff < -swipeThreshold) {
      const prev = (currentSlide - 1 + slides.length) % slides.length;
      goToSlide(prev); 
    }
  }

})();
// Offline support
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const status = document.getElementById('offline-status');
  status.textContent = 'Preparing offline access…';
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
    const channel = new MessageChannel();
    channel.port1.onmessage = e => { status.textContent = e.data.ready ? '✓ Ready to use offline' : 'Offline setup incomplete. Check images and reload online.'; };
    reg.active.postMessage('CHECK_OFFLINE', [channel.port2]);
  }).catch(() => { status.textContent = 'Offline setup failed. Reload while online.'; });
}
