  (function () {
    var buttons = document.querySelectorAll('.filter');
    var rows = document.querySelectorAll('.proj');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var area = b.getAttribute('data-area');
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        rows.forEach(function (r) { r.hidden = area !== 'all' && r.getAttribute('data-area') !== area; });
      });
    });
  })();

  (function () {
    document.querySelectorAll('.area-row').forEach(function (r) {
      r.addEventListener('click', function () {
        var f = document.querySelector('.filter[data-area="' + r.dataset.go + '"]');
        if (f) f.click();
        var w = document.getElementById('work'); if (w) w.scrollIntoView({ behavior: 'smooth' });
      });
    });
  })();
  (function () {
    var log = document.getElementById('aiLog'); if (!log) return;
    var Q = [
      ['Summarise today\'s project updates.', '12 tasks moved today. 3 are at risk: vendor review, UAT sign-off and role redesign. I\'ve reminded each owner.', 'Plane → Teams bot · 1.2 s'],
      ['Explain this finding: missing Content-Security-Policy header.', 'Without a CSP, injected scripts can run on your pages. Add a policy that only allows your own domains, then re-test.', 'WebAudit · local model · 0.9 s'],
      ['Which is riskier: vendor + payment, or PO + goods receipt?', 'Vendor + payment. One person could create a fake supplier and pay it. PO + goods receipt is serious too, but a three-way match usually catches it.', 'SoD helper · 1.1 s']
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
