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

      ['weBuildHeading', 'pricingGrid'].forEach(function (id) {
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

// パソコンの演出：スクロール量に合わせて、閉じた写真が入ってくる → 半開き → 開く → 画面が点く → 画面の中がスクロール
// 進行度を lerp でなめらかに追いかけ、rAF で transform / opacity だけを書きかえる。動きを減らす設定のときは何もしない
(function () {
  var section = document.getElementById('laptopFeature');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!section || reduced) return;

  document.documentElement.classList.add('lf-js');

  var frame = document.getElementById('lfFrame');
  var half = document.getElementById('lfHalf');
  var open = document.getElementById('lfOpen');
  var screen = document.getElementById('lfScreen');
  var shot = document.getElementById('lfShot');
  var off = document.getElementById('lfOff');
  var glow = document.getElementById('lfGlow');

  var travel = 0;
  var target = { enter: 0, p: 0 };
  var cur = { enter: 0, p: 0 };
  var raf = 0;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function range(p, a, b) { return clamp((p - a) / (b - a)); }

  function measure() { travel = Math.max(0, shot.offsetHeight - screen.clientHeight); }

  function read() {
    var vh = window.innerHeight;
    var r = section.getBoundingClientRect();
    target.enter = clamp((vh - r.top) / vh);
    target.p = clamp(-r.top / Math.max(1, r.height - vh));
  }

  function render() {
    var vh = window.innerHeight;
    var e = ease(cur.enter), p = cur.p;

    // 1. 閉じた写真が下から入ってくる
    frame.style.transform = 'translate3d(0,' + ((1 - e) * vh * 0.3).toFixed(1) + 'px,0)';
    frame.style.opacity = clamp(cur.enter * 1.8).toFixed(3);

    // 2. 閉じた → 半開き → 開いた（切り替え区間は短くして、手やベースが二重に見えないように）
    var h = range(p, 0.12, 0.17);
    var o = range(p, 0.28, 0.31);
    half.style.opacity = h.toFixed(3);
    open.style.opacity = o.toFixed(3);

    // 3. 画面が点灯する（開いた写真と一緒に出し、黒いオーバーレイを 1→0）
    screen.style.opacity = o.toFixed(3);
    off.style.opacity = (1 - range(p, 0.34, 0.44)).toFixed(3);
    glow.style.opacity = (range(p, 0.36, 0.42) * (1 - range(p, 0.44, 0.54)) * 0.9).toFixed(3);

    // 4. 画面の中で縦長スクリーンショットがスクロールする
    shot.style.transform = 'translate3d(0,' + (-ease(range(p, 0.48, 0.95)) * travel).toFixed(1) + 'px,0)';
  }

  function tick() {
    // lerp：目標の進行度へ少しずつ近づける（逆スクロールでも同じように戻る）
    cur.enter += (target.enter - cur.enter) * 0.18;
    cur.p += (target.p - cur.p) * 0.18;
    if (Math.abs(target.enter - cur.enter) < 0.0005) cur.enter = target.enter;
    if (Math.abs(target.p - cur.p) < 0.0005) cur.p = target.p;
    render();
    raf = (cur.enter !== target.enter || cur.p !== target.p) ? requestAnimationFrame(tick) : 0;
  }

  function onScroll() { read(); if (!raf) raf = requestAnimationFrame(tick); }

  measure();
  read();
  cur.enter = target.enter; cur.p = target.p; // 初期表示はそのまま合わせる
  render();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  if (!shot.complete) shot.addEventListener('load', function () { measure(); render(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); onScroll(); }).observe(screen);
})();

// ヒーローのアイコン：マウスの位置を -1〜1 で CSS 変数（--mx, --my）に渡す。動きは CSS の transition でなめらかにする
// マウスがある端末だけ。動きを減らす設定のときは何もしない
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var x = 0, y = 0, raf = 0;
  function apply() { raf = 0; hero.style.setProperty('--mx', x.toFixed(3)); hero.style.setProperty('--my', y.toFixed(3)); }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width) * 2 - 1;
    y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!raf) raf = requestAnimationFrame(apply);
  });
  hero.addEventListener('pointerleave', function () { x = 0; y = 0; if (!raf) raf = requestAnimationFrame(apply); });
})();
