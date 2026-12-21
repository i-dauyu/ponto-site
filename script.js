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

// Pixel Trail：マウスが通ったドットが ponto の赤で灯り、すっと消える（BASEの販売サイトと同じ動き）
(function () {
  var hero = document.querySelector('.hero');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hero || reduced) return;

  var cv = document.createElement('canvas');
  cv.className = 'ptrail';
  cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);

  var ctx = cv.getContext('2d');
  var G = 20;      // ドットの間隔（CSSの background-size と同じ）
  var OFF = 10;    // ドットの中心（各マスの真ん中）
  var LIFE = 900;  // 灯ってから消えるまで（ミリ秒）
  var W = 0, H = 0, cells = new Map(), raf = 0, last = null;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function light(x, y, t) {
    var cx = Math.round((x - OFF) / G), cy = Math.round((y - OFF) / G);
    if (cx < 0 || cy < 0 || OFF + cx * G > W || OFF + cy * G > H) return;
    cells.set(cx + ',' + cy, { x: OFF + cx * G, y: OFF + cy * G, t: t });
  }

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    cells.forEach(function (c, k) {
      if (t < c.t) return;
      var a = 1 - (t - c.t) / LIFE;
      if (a <= 0) { cells.delete(k); return; }
      var e = a * a, pop = Math.min(1, (t - c.t) / 120);
      ctx.fillStyle = 'rgba(255,43,0,' + (e * 0.85).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 1 + e * 2.6 * (0.6 + 0.4 * pop), 0, 6.2832);
      ctx.fill();
    });
    raf = cells.size ? requestAnimationFrame(frame) : 0;
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function at(ev) { var b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; }

  hero.addEventListener('pointermove', function (ev) {
    if (ev.pointerType !== 'mouse') return;
    var p = at(ev), t = performance.now();
    if (last) {
      var dx = p[0] - last[0], dy = p[1] - last[1], n = Math.ceil(Math.hypot(dx, dy) / (G / 2));
      for (var i = 1; i <= n; i++) light(last[0] + dx * i / n, last[1] + dy * i / n, t);
    } else {
      light(p[0], p[1], t);
    }
    last = p; kick();
  });
  hero.addEventListener('pointerleave', function () { last = null; });
  hero.addEventListener('pointerdown', function (ev) {
    var p = at(ev), t = performance.now();
    for (var r = 0; r <= 2; r++) {
      for (var a = 0; a < (r ? r * 8 : 1); a++) {
        var th = a / (r * 8 || 1) * 6.2832;
        light(p[0] + Math.cos(th) * r * G, p[1] + Math.sin(th) * r * G, t + r * 70);
      }
    }
    kick();
  });

  size();
  var rt;
  function re() { clearTimeout(rt); rt = setTimeout(size, 150); }
  window.addEventListener('resize', re);
  if ('ResizeObserver' in window) new ResizeObserver(re).observe(hero);
})();
