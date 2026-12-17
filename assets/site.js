  document.documentElement.classList.add('js');

  /* Project filter (kept wiring: .filter[data-area], .proj[data-area]) */
  (function () {
    var buttons = document.querySelectorAll('.filter');
    var rows = document.querySelectorAll('.proj');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var area = b.getAttribute('data-area');
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        rows.forEach(function (r) {
          var hide = area !== 'all' && r.getAttribute('data-area') !== area;
          r.hidden = hide; if (r.parentElement && r.parentElement.tagName === 'LI') r.parentElement.hidden = hide;
        });
      });
    });
  })();

  /* What I do rows jump to the filtered work (kept wiring: .area-row[data-go]) */
  (function () {
    document.querySelectorAll('.area-row').forEach(function (r) {
      r.addEventListener('click', function () {
        var f = document.querySelector('.filter[data-area="' + r.dataset.go + '"]');
        if (f) f.click();
        var w = document.getElementById('work'); if (w) w.scrollIntoView({ behavior: 'smooth' });
      });
    });
  })();

  /* Work index: the preview pane follows the row in hover or focus */
  (function () {
    var pane = document.getElementById('preview'); if (!pane) return;
    var g = pane.querySelector('.glimpse'), t = pane.querySelector('.pv-title'), o = pane.querySelector('.pv-one'), l = pane.querySelector('.pv-link');
    var rows = document.querySelectorAll('.proj');
    function show(r) {
      rows.forEach(function (x) { x.classList.toggle('is-on', x === r); });
      var tpl = document.getElementById('g-' + r.dataset.slug); if (!tpl) return;
      g.innerHTML = tpl.innerHTML; t.textContent = r.dataset.title; o.textContent = r.dataset.one; l.href = r.getAttribute('href');
      l.setAttribute('aria-label', 'Open ' + r.dataset.title);
    }
    rows.forEach(function (r) { r.addEventListener('mouseenter', function () { show(r); }); r.addEventListener('focus', function () { show(r); }); });
    if (rows[0]) rows[0].classList.add('is-on');
  })();

  /* Hero field: raw access data on the left resolves into four ERP lanes on the right.
     30 fps, pauses off screen and on the toggle, one still frame under reduced motion. */
  (function () {
    var cv = document.getElementById('field'); if (!cv) return;
    var hero = cv.parentElement, ctx = cv.getContext('2d');
    var toggle = document.querySelector('[data-field-toggle]');
    var lanesEl = hero.querySelectorAll('.lanes li'), cap = hero.querySelector('.lanes figcaption');
    var cs = getComputedStyle(document.documentElement);
    var tint = ['--color-glyph-1', '--color-glyph-2', '--color-glyph-3', '--color-glyph-4', '--color-accent-deep'].map(function (v) { return cs.getPropertyValue(v).trim(); });
    var ramp = ' .:-=+*%#@';
    var CW = 8, CH = 16, W, H, cols, rows, dpr, t = 0, seen = false, held = false, last = 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
    function noise(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.textBaseline = 'top';
      cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
    }
    function smooth(a, b, v) { var k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var lanesOn = W >= 960;
      var copy = hero.querySelector('.hero-copy').getBoundingClientRect(), hr = hero.getBoundingClientRect();
      var nav = document.querySelector('.site-nav'), nb = nav ? (nav.getBoundingClientRect().bottom - hr.top) / CH + 2 : 6;
      var cx1 = (copy.right - hr.left) / CW, cy0 = (copy.top - hr.top) / CH, cy1 = (copy.bottom - hr.top) / CH;
      var laneRows = [], gate = cols, x0 = 0, yTop = nb, yBot = cy0 - 2;
      if (lanesOn) {
        var mid = Math.round((cy0 + cy1) / 2) - 2, sp = 5;
        laneRows = [mid - 1.5 * sp, mid - 0.5 * sp, mid + 0.5 * sp, mid + 1.5 * sp].map(Math.round);
        gate = Math.round(cx1 + (cols - cx1) * 0.48); x0 = Math.ceil(cx1 + 2);
        yTop = Math.max(nb, laneRows[0] - 9); yBot = laneRows[3] + 9;
      }
      lanesEl.forEach(function (li, k) { if (laneRows[k] != null) li.style.top = (laneRows[k] * CH + CH / 2) + 'px'; });
      if (cap) cap.style.top = lanesOn ? ((laneRows[3] + 3) * CH) + 'px' : '';
      for (var y = Math.floor(yTop); y <= yBot && y < rows; y++) {
        var lane = laneRows.indexOf(y), vy = Math.min(1, (y - yTop) / 4, (yBot - y) / 4);
        var near = 1e9; for (var k = 0; k < laneRows.length; k++) near = Math.min(near, Math.abs(y - laneRows[k]));
        for (var x = x0; x < cols; x++) {
          var n = noise(x * 0.08 - t * 0.9, y * 0.15 + t * 0.2) * 0.75 + noise(x * 0.23 - t * 1.8, y * 0.37 + t * 0.4) * 0.3, d, ch = null;
          if (x < gate) {
            var p = lanesOn ? (x - x0) / Math.max(1, gate - x0) : 0.6;
            d = (lanesOn ? n * (0.35 + 0.5 * p) : 0.08 + n * 0.75) * Math.max(0, vy);
            if (lanesOn) d += 0.5 * Math.max(0, 1 - near / 4) * p * p;
          } else if (x === gate) {
            if (y < laneRows[0] - 2 || y > laneRows[3] + 2) continue;
            ctx.fillStyle = tint[4]; ctx.fillText('|', x * CW, y * CH); continue;
          } else if (lane >= 0) {
            var pk = noise(x * 0.12 - t * 7 - lane * 5, lane * 2.3);
            d = 0.42 + 0.58 * pk; ch = pk > 0.72 ? '#' : pk > 0.5 ? '=' : '-';
          } else { continue; }
          if (d < 0.2) continue;
          if (!ch) ch = ramp[Math.min(ramp.length - 1, Math.floor(d * ramp.length))];
          ctx.fillStyle = tint[Math.min(4, Math.floor(d * 4.4))];
          ctx.fillText(ch, x * CW, y * CH);
        }
      }
    }
    function frame(now) {
      if (!seen || held) return;
      if (now - last > 33) { t += 0.033 * 0.6; draw(); last = now; }
      requestAnimationFrame(frame);
    }
    function sync() { if (toggle) toggle.textContent = held ? 'Play' : 'Pause'; if (seen && !held && !reduce) requestAnimationFrame(frame); }
    size(); t = 1.7; draw();
    window.addEventListener('resize', function () { size(); draw(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(); draw(); });
    if (reduce) return;
    if (toggle) toggle.addEventListener('click', function () { held = !held; sync(); });
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; sync(); }).observe(hero);
  })();
  (function () {
    var log = document.getElementById('aiLog'); if (!log) return;
    var Q = [
      ['Summarise today\'s project updates.', '12 tasks moved today. 3 are at risk: vendor review, UAT sign-off and role redesign. I\'ve reminded each owner.', 'Plane to Teams bot, 1.2 s'],
      ['Explain this finding: missing Content-Security-Policy header.', 'Without a CSP, injected scripts can run on your pages. Add a policy that only allows your own domains, then re-test.', 'WebAudit, local model, 0.9 s'],
      ['Which is riskier: vendor + payment, or PO + goods receipt?', 'Vendor + payment. One person could create a fake supplier and pay it. PO + goods receipt is serious too, but a three-way match usually catches it.', 'SoD helper, 1.1 s']
    ];
    var btns = document.querySelectorAll('.ai-prompts button');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var busy = false, timer = null;
    function el(cls, text) { var d = document.createElement('div'); d.className = 'msg ' + cls; if (text) d.textContent = text; return d; }
    function play(i) {
      if (busy) return; busy = true;
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); b.disabled = true; });
      log.innerHTML = '';
      log.appendChild(el('m-user', Q[i][0]));
      var bot = el('m-bot'); var dots = document.createElement('span'); dots.className = 'typing'; dots.innerHTML = '<i></i><i></i><i></i>';
      bot.appendChild(dots); log.appendChild(bot);
      var finish = function () {
        var meta = document.createElement('span'); meta.className = 'meta'; meta.textContent = Q[i][2];
        bot.appendChild(meta); busy = false; btns.forEach(function (b) { b.disabled = false; });
      };
      setTimeout(function () {
        bot.removeChild(dots);
        var txt = document.createElement('span'); bot.appendChild(txt);
        if (reduce) { txt.textContent = Q[i][1]; finish(); return; }
        var n = 0, s = Q[i][1];
        timer = setInterval(function () { n += 2; txt.textContent = s.slice(0, n); if (n >= s.length) { clearInterval(timer); finish(); } }, 18);
      }, reduce ? 0 : 700);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { play(+b.dataset.q); }); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); play(0); } }, { threshold: 0.4 });
      io.observe(log);
    } else { play(0); }
  })();
