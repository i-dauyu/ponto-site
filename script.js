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

    // 5. 開き切った瞬間に集中線がパカッと広がる（戻したら消して、もう一度開いたらまた出す）
    if (armed && p >= 0.31) { armed = false; burst(); }
    else if (!armed && p < 0.27) { armed = true; clearBurst(); }
  }

  // ---- 集中線 ----
  // パソコンの輪郭（開いた写真の中の割合：ふた・本体・手）。線はこの外側から始めて、パソコンと画面の文字には重ねない
  var SHAPE = [
    [0.225, 0.100, 0.782, 0.692], // ふた（画面）
    [0.152, 0.680, 0.846, 0.852], // 本体（キーボード）
    [0.370, 0.820, 0.632, 1.000]  // 手
  ];
  var NS = 'http://www.w3.org/2000/svg';
  var sticky = section.querySelector('.lf-sticky');
  var burstSvg = document.createElementNS(NS, 'svg');
  burstSvg.setAttribute('class', 'lf-burst');
  burstSvg.setAttribute('aria-hidden', 'true');
  sticky.appendChild(burstSvg);
  var armed = true, burstTimer = 0;

  function clearBurst() {
    clearTimeout(burstTimer);
    while (burstSvg.firstChild) burstSvg.removeChild(burstSvg.firstChild);
  }
  function burst() {
    clearBurst();
    var box = sticky.getBoundingClientRect();
    var f = frame.getBoundingClientRect();
    var W = box.width, H = box.height;
    burstSvg.setAttribute('viewBox', '0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0));
    // 写真の位置をスティッキーの箱の座標に直す
    var rects = SHAPE.map(function (r) {
      return [f.left - box.left + r[0] * f.width, f.top - box.top + r[1] * f.height, f.left - box.left + r[2] * f.width, f.top - box.top + r[3] * f.height];
    });
    var cx = f.left - box.left + 0.5 * f.width, cy = f.top - box.top + 0.42 * f.height;
    var k = Math.min(1.2, Math.max(0.55, f.width / 1536)); // 線の太さ・長さの物差し
    var margin = 10;
    function inside(x, y) { for (var i = 0; i < rects.length; i++) { var r = rects[i]; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return true; } return false; }
    var N = 34;
    for (var i = 0; i < N; i++) {
      var ang = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      var dx = Math.cos(ang), dy = Math.sin(ang);
      // 真下（手のある方向）は出さない
      if (dy > 0.82) continue;
      // パソコンの外に出るところまで進む
      var t = 0;
      while (inside(cx + dx * t, cy + dy * t) && t < 4000) t += 4;
      t += 28 * k;
      var x1 = cx + dx * t, y1 = cy + dy * t;
      // 画面の端からはみ出さない長さにする
      var want = (90 + Math.random() * 130) * k * (i % 3 === 0 ? 1.35 : 1);
      var room = Infinity;
      if (dx > 0) room = Math.min(room, (W - margin - x1) / dx); else if (dx < 0) room = Math.min(room, (margin - x1) / dx);
      if (dy > 0) room = Math.min(room, (H - margin - y1) / dy); else if (dy < 0) room = Math.min(room, (margin - y1) / dy);
      var len = Math.min(want, room);
      if (!(len > want * 0.4) || x1 < margin || x1 > W - margin || y1 < margin || y1 > H - margin) continue;
      var ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', x1.toFixed(1)); ln.setAttribute('y1', y1.toFixed(1));
      ln.setAttribute('x2', (x1 + dx * len).toFixed(1)); ln.setAttribute('y2', (y1 + dy * len).toFixed(1));
      ln.setAttribute('pathLength', '1');
      ln.setAttribute('stroke-width', ((i % 4 === 0 ? 9 : 5) * k).toFixed(1));
      ln.style.animationDelay = Math.round(Math.random() * 70) + 'ms';
      burstSvg.appendChild(ln);
    }
    // 短く出て、すぐ消す
    burstTimer = setTimeout(clearBurst, 900);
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
  armed = cur.p < 0.31; // 開いた位置で読み込んだときは線を出さない
  render();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  if (!shot.complete) shot.addEventListener('load', function () { measure(); render(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); onScroll(); }).observe(screen);
})();

// アイコン素材（ページ全体）：カーソルが近づいた素材だけが動く。素材ごとに動き方と速さを変える
//   大きい素材はゆっくり小さく、小さい素材は少し速く大きめに。文字は動かさない
// マウスがある端末だけ。動きを減らす設定のときは何もしない（スマホは今までどおり、ふわふわ揺れるだけ）
// 下のセクションの素材：画面に入ったときにポンと出す
(function () {
  var els = document.querySelectorAll('.deco-s');
  if (!els.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('deco-js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach(function (el) { io.observe(el); });
})();

(function () {
  var hero = document.querySelector('.hero');
  if (!hero || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // 動き方（素材ごとに違いが分かるように5種類）
  //   flee＝カーソルから逃げる／lean＝カーソルに少し寄る／turn＝カーソルの側へ回る
  //   swing＝近くにいる間、振り子のように揺れる（ベルが鳴るような動き）／grow＝少しふくらむ
  // [動き方, 量（px・度・ふくらむ割合）, 追いつく速さ（0〜1、小さいほどゆっくり）, 反応する距離（px）]
  // 大きい素材はゆっくり控えめ、小さい素材は速くはっきり。文字に届かない量に抑える
  var CONF = {
    browser:   ['lean',  12, 0.04,  460],
    code:      ['turn',   8, 0.04,  440],
    folder:    ['flee',  12, 0.03,  440],
    phone:     ['swing',  7, 0.08,  380],
    wifi:      ['grow', 0.35, 0.14, 260],
    mouse:     ['flee',  20, 0.16,  260],
    check:     ['grow', 0.35, 0.14, 260],
    shield:    ['turn',  12, 0.07,  340],
    chat:      ['lean',  14, 0.035, 420],
    globe:     ['turn',  40, 0.05,  320],
    link:      ['swing', 16, 0.12,  260],
    magnifier: ['lean',  14, 0.06,  380],
    bookmark:  ['swing', 10, 0.08,  300],
    bell:      ['swing', 12, 0.06,  420],
    mail:      ['lean',  12, 0.04,  400]
  };

  var items = [];
  document.querySelectorAll('.deco').forEach(function (el) {
    var m = el.className.match(/deco-(?:hero|s)-(\w+)/);
    var c = m && CONF[m[1]];
    if (c) items.push({ el: el, mode: c[0], amp: c[1], k: c[2], R: c[3], cx: 0, cy: 0, x: 0, y: 0, a: 0, s: 1, f: 0, tx: 0, ty: 0, ta: 0, ts: 1 });
  });
  if (!items.length) return;

  // 素材の中心（ページ座標）。動かす前の位置で測る
  function measure() {
    items.forEach(function (it) {
      var prev = it.el.style.transform;
      it.el.style.transform = 'none';
      var r = it.el.getBoundingClientRect();
      it.el.style.transform = prev;
      it.cx = r.left + r.width / 2 + window.scrollX;
      it.cy = r.top + r.height / 2 + window.scrollY;
    });
  }

  var px = 0, py = 0, inside = false, raf = 0;
  function targets(now) {
    items.forEach(function (it) {
      it.tx = it.ty = it.ta = 0; it.ts = 1; it.f = 0;
      if (!inside) return;
      var dx = px + window.scrollX - it.cx, dy = py + window.scrollY - it.cy;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var f = Math.max(0, 1 - d / it.R);
      f = f * f * (3 - 2 * f);
      it.f = f;
      if (it.mode === 'flee') { it.tx = -dx / d * it.amp * f; it.ty = -dy / d * it.amp * f; }
      else if (it.mode === 'lean') { it.tx = dx / d * it.amp * f; it.ty = dy / d * it.amp * f; }
      else if (it.mode === 'turn') { it.ta = (dx < 0 ? -1 : 1) * it.amp * f; }
      else if (it.mode === 'swing') { it.ta = Math.sin(now / 180) * it.amp * f; }
      else if (it.mode === 'grow') { it.ts = 1 + it.amp * f; }
    });
  }
  function frame(now) {
    raf = 0;
    targets(now || performance.now());
    var moving = false;
    items.forEach(function (it) {
      it.x += (it.tx - it.x) * it.k;
      it.y += (it.ty - it.y) * it.k;
      it.a += (it.ta - it.a) * (it.mode === 'swing' ? 0.25 : it.k);
      it.s += (it.ts - it.s) * it.k;
      if (Math.abs(it.tx - it.x) > 0.05 || Math.abs(it.ty - it.y) > 0.05 || Math.abs(it.ta - it.a) > 0.05 || Math.abs(it.ts - it.s) > 0.002 || (it.mode === 'swing' && it.f > 0)) moving = true;
      it.el.style.transform = 'translate3d(' + it.x.toFixed(2) + 'px,' + it.y.toFixed(2) + 'px,0) rotate(' + it.a.toFixed(2) + 'deg) scale(' + it.s.toFixed(3) + ')';
    });
    if (moving) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  document.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; inside = true; kick(); });
  document.documentElement.addEventListener('pointerleave', function () { inside = false; kick(); });
  window.addEventListener('scroll', function () { if (inside) kick(); }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  measure();
})();

// メニュー：タブで開く／閉じるボタン・リンク・Escで閉じる。開いている間は後ろをスクロールさせない
(function () {
  var openBtn = document.getElementById('menuOpenBtn');
  var closeBtn = document.getElementById('menuCloseBtn');
  var overlay = document.getElementById('menuOverlay');
  if (!openBtn || !closeBtn || !overlay) return;
  var links = overlay.querySelectorAll('.menu-nav-link');

  function open() {
    overlay.removeAttribute('inert');
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open');
    closeBtn.focus({ preventScroll: true });
  }
  function close(returnFocus) {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('inert', '');
    openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-open');
    if (returnFocus) openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', function () { close(true); });
  links.forEach(function (a) { a.addEventListener('click', function () { close(false); }); });
  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(true); return; }
    // Tab はメニューの中だけを回る
    if (e.key === 'Tab') {
      var f = [closeBtn].concat(Array.prototype.slice.call(links));
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
})();

// フッターの大きい「ponto.」：スクロールで少しだけ左右に動く（PC最大24px・スマホ最大10px。文字は欠けない）
(function () {
  var wm = document.getElementById('footerWordmarks');
  if (!wm || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0;
  function update() {
    raf = 0;
    var r = wm.getBoundingClientRect();
    var vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    // 動く量は左右の余白より小さく（PC 24px／スマホ 10px）
    var amp = window.innerWidth <= 750 ? 10 : 24;
    var shift = (p - 0.5) * 2 * amp;
    wm.style.setProperty('--wm-shift-1', shift.toFixed(1) + 'px');
    wm.style.setProperty('--wm-shift-2', (-shift).toFixed(1) + 'px');
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// 制作例の横流れ：画面を止めて、縦スクロールの分だけカードを右から左へ流す
// 最初は1枚目が丸ごと見える位置から始まり、最後は3枚が並んだところで固定が外れる
// スクロールに直接合わせるので、止めたら止まり、戻すと横も戻る。動きを減らす設定のときは何もしない
(function () {
  var pin = document.getElementById('workPin');
  if (!pin || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var row = pin.querySelector('.client-row');
  var sticky = pin.querySelector('.work-sticky');
  var cards = pin.querySelectorAll('.client-card');
  if (!row || !cards.length) return;
  document.documentElement.classList.add('wp-js');

  var startX = 0, endX = 0, dist = 0, raf = 0;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function measure() {
    var vw = document.documentElement.clientWidth;
    var pad = vw <= 750 ? 20 : 60;
    var rowW = row.scrollWidth;
    var cardW = cards[0].offsetWidth;
    // 始め：1枚目が丸ごと見える範囲で、画面の真ん中あたりから
    startX = Math.max(pad, Math.min(vw * 0.5, vw - pad - cardW));
    // 終わり：最後のカードの右端が、右の余白のところに来る
    endX = Math.min(startX, vw - pad - rowW);
    dist = startX - endX;
    // 横に流す距離の分だけ縦にスクロールさせる（それより長くはしない）
    // 高さの基準は固定する箱（100svh）。スマホでアドレスバーが出入りしても長さが変わらないように
    pin.style.height = ((sticky.offsetHeight || window.innerHeight) + dist) + 'px';
    update();
  }
  function progress() { return dist ? clamp(-pin.getBoundingClientRect().top / dist) : 0; }
  function update() {
    raf = 0;
    row.style.transform = 'translate3d(' + (startX - progress() * dist).toFixed(1) + 'px,0,0)';
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(row);

  // キーボードでカードに移ったときは、そのカードが見える位置まで縦にスクロールする
  cards.forEach(function (card, i) {
    card.addEventListener('focus', function () {
      var vw = document.documentElement.clientWidth;
      var pad = vw <= 750 ? 20 : 60;
      var left = card.offsetLeft, right = left + card.offsetWidth;
      var x = startX - progress() * dist;
      if (x + left >= pad && x + right <= vw - pad) return;
      var needX = Math.max(endX, Math.min(startX, vw - pad - right));
      var p = dist ? (startX - needX) / dist : 0;
      var top = pin.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + p * dist, behavior: 'auto' });
    });
  });
  measure();
})();
