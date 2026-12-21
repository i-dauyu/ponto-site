(function () {
  try {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.querySelectorAll('.pre-reveal').forEach(function (el) {
        el.classList.remove('pre-reveal');
      });
      return;
    }

    document.documentElement.classList.add('js-animate');

    // On-load Hero Signature Stamp Sequence
    const lines = document.querySelectorAll('.hero .headline-line');
    lines.forEach(function (line, i) {
      setTimeout(function () {
        line.classList.add('is-visible');
      }, 80 + i * 90);
    });

    setTimeout(function () {
      document.querySelectorAll('.hero-fade-up').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }, 300);

    const eyes = document.querySelector('.eyes-sticker-inline');
    if (eyes) {
      setTimeout(function () {
        eyes.classList.add('is-visible');
      }, 450);
    }

    const stamps = document.querySelectorAll('.hero-stamp');
    stamps.forEach(function (sticker, idx) {
      setTimeout(function () {
        sticker.classList.add('is-visible');
      }, 550 + idx * 80);
    });

    const ribbon = document.querySelector('.free-ribbon');
    if (ribbon) {
      setTimeout(function () {
        ribbon.classList.add('is-visible');
      }, 550 + stamps.length * 80 + 60);
    }

    // Scroll Reveals via IntersectionObserver
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const target = entry.target;

          if (target.id === 'weBuildHeading') {
            target.classList.add('is-visible');
            const rows = document.querySelectorAll('#serviceList .service-row');
            rows.forEach(function (row, idx) {
              setTimeout(function () {
                row.classList.add('is-visible');
              }, 180 + idx * 60);
            });
            observer.unobserve(target);
          } else if (target.id === 'laptopFeature') {
            target.classList.remove('pre-reveal');
            observer.unobserve(target);
          } else if (target.id === 'pricingGrid') {
            const cards = target.querySelectorAll('.plan-card');
            cards.forEach(function (card, idx) {
              setTimeout(function () {
                card.classList.remove('pre-reveal');
              }, idx * 100);
            });
            observer.unobserve(target);
          }
        });
      }, { threshold: 0.15 });

      ['weBuildHeading', 'laptopFeature', 'pricingGrid'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    } else {
      document.querySelectorAll('.pre-reveal').forEach(function (el) {
        el.classList.remove('pre-reveal');
      });
      document.querySelectorAll('.service-row, #weBuildHeading').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
  } catch (err) {
    document.documentElement.classList.remove('js-animate');
    document.querySelectorAll('.pre-reveal').forEach(function (el) {
      el.classList.remove('pre-reveal');
    });
  }
})();
