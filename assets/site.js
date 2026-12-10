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
    var names = {};
    var R = {
      'pay|vendor':   ['high', 'Create a fake vendor, then pay it', 'One person can set up a supplier that does not exist and send it money in the next payment run.', 'Vendor master changes approved by a second person, plus a review of new vendors before each payment run.'],
      'invoice|vendor': ['high', 'Invoice through a vendor you control', 'One person can create a supplier and post invoices against it, so false liabilities enter the books.', 'Vendor creation workflow with approval, and a monthly review of invoices posted to newly created vendors.'],
      'po|vendor':    ['high', 'Order from a vendor you created', 'One person can create a supplier and raise orders with it, steering spend to a related party.', 'Independent vendor onboarding with due diligence, and a review of purchase orders to new vendors.'],
      'bank|pay':     ['high', 'Redirect payments to your own account', 'One person can swap a real supplier\'s bank details for their own just before paying it.', 'Call-back verification of every bank change, and a report of recent bank changes reviewed before the payment run.'],
      'bank|invoice': ['med', 'Change bank details on a vendor you invoice', 'One person can post an invoice and point its payment at a different account.', 'Bank changes handled by master-data staff only, with a change log reviewed weekly.'],
      'gr|po':        ['high', 'Order goods and confirm they arrived', 'One person can raise an order and confirm delivery of goods that never came, so the invoice gets paid.', 'Goods receipts posted only by the warehouse, and a three-way match of order, receipt and invoice.'],
      'invoice|po':   ['high', 'Raise the order and approve its invoice', 'One person controls both sides of the purchase, which defeats independent invoice checking.', 'Invoice verification done only by accounts payable, with tight price and quantity tolerances.'],
      'gr|invoice':   ['med', 'Confirm receipt and post the invoice', 'One person can hide short or poor-quality deliveries and still have the full invoice paid.', 'Receipts and invoices handled by separate teams, and a review of unmatched or forced matches.'],
      'invoice|pay':  ['high', 'Post an invoice and pay it yourself', 'One person can create a liability and settle it with no independent check in between.', 'Payment runs approved by a second person, and a review of invoices paid within a day of posting.'],
      'credit|customer': ['high', 'Credit a customer you set up', 'One person can create a customer and issue credit notes to it, moving money out or hiding receivables.', 'Credit memo approval above a threshold, and a review of credits issued to new customers.'],
      'hr|payroll':   ['high', 'Change pay, then run payroll', 'One person can add a ghost employee or raise a salary and pay it in the same cycle.', 'A pay-change report reviewed by HR before every payroll run, and payroll run by a separate team.'],
      'je|pay':       ['med', 'Post journals and run payments', 'One person can move balances and pay them out, hiding the trail in manual entries.', 'Journal entries above a threshold approved by a second person, and a review of manual entries to payable accounts.']
    };
    var users = ['high', 'Security admin with business access', 'Someone who maintains users and roles can grant themselves any access, including every conflict above.', 'Keep security administration apart from business roles, and log and review emergency (firefighter) access.'];
    var none = ['none', 'No standard conflict', 'This pair is not a textbook conflict. A real review still checks the full set of each user\'s access and what they actually did.', 'Regular user access reviews, and Did-Do analysis of executed transactions.'];
    var btns = document.querySelectorAll('.act'); if (!btns.length) return;
    btns.forEach(function (b) { names[b.dataset.a] = b.childNodes[0].textContent.trim(); });
    var picked = [];
    var vEmpty = document.getElementById('vEmpty'), vBody = document.getElementById('vBody');
    function render() {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', picked.indexOf(b.dataset.a) > -1 ? 'true' : 'false'); });
      document.getElementById('sodHelp').textContent = picked.length === 1 ? 'Now pick a second activity.' : 'Pick two activities one person might hold in an ERP.';
      if (picked.length < 2) { vEmpty.hidden = false; vBody.hidden = true; return; }
      var key = picked.slice().sort().join('|');
      var r = (picked.indexOf('users') > -1) ? users : (R[key] || none);
      var sev = document.getElementById('vSev');
      sev.className = 'sev ' + r[0];
      sev.textContent = r[0] === 'high' ? 'High risk' : r[0] === 'med' ? 'Medium risk' : 'No conflict';
      document.getElementById('vPair').textContent = names[picked[0]] + ' + ' + names[picked[1]];
      document.getElementById('vTitle').textContent = r[1];
      document.getElementById('vWhat').textContent = r[2];
      document.getElementById('vCtrl').textContent = r[3];
      vEmpty.hidden = true; vBody.hidden = false;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.a, i = picked.indexOf(a);
        if (i > -1) picked.splice(i, 1); else { picked.push(a); if (picked.length > 2) picked.shift(); }
        render();
      });
    });
    document.getElementById('vReset').addEventListener('click', function () { picked = []; render(); btns[0].focus(); });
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
