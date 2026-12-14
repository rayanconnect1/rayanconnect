/* Rayan Connect v2 components: FAQ search, eligibility checker, cost estimator, analytics hooks */
(function () {
  'use strict';
  var WA = '923345333313';
  function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  function track(name, params) { try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {} }

  /* ---------- analytics hooks ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me') > -1) track('whatsapp_click', { location: a.getAttribute('data-wa') || location.pathname });
    else if (href.indexOf('tel:') === 0) track('phone_click', { number: href.slice(4) });
    else if (a.hasAttribute('data-track')) track(a.getAttribute('data-track'), { location: location.pathname });
  });

  /* ---------- FAQ search ---------- */
  var fs = document.querySelector('[data-faq-search]');
  if (fs) {
    var input = fs.querySelector('input');
    var groups = [].slice.call(document.querySelectorAll('[data-faq-group]'));
    var none = document.querySelector('[data-faq-none]');
    var run = function () {
      var q = (input.value || '').trim().toLowerCase();
      var any = false;
      groups.forEach(function (g) {
        var shown = 0;
        [].slice.call(g.querySelectorAll('details')).forEach(function (d) {
          var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1;
          d.hidden = !hit; if (hit) shown++;
          if (q && hit) d.open = true; else if (!q) d.open = false;
        });
        g.hidden = shown === 0; if (shown) any = true;
      });
      if (none) none.hidden = any;
    };
    var t; input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 120); });
    try { var q0 = new URLSearchParams(location.search).get('q'); if (q0) { input.value = q0; run(); } } catch (e) {}
    // open a question when its group anchor is targeted
  }

  /* ---------- Eligibility checker ---------- */
  var ck = document.querySelector('[data-checker]');
  if (ck) {
    var steps = [].slice.call(ck.querySelectorAll('.x-q'));
    var total = steps.length, cur = 0;
    var bar = ck.querySelector('.x-progress i'), count = ck.querySelector('[data-count]');
    var back = ck.querySelector('[data-back]'), next = ck.querySelector('[data-next]'), nav = ck.querySelector('[data-nav]');
    var result = ck.querySelector('[data-result]');
    var LABEL = {};
    steps.forEach(function (s) { [].slice.call(s.querySelectorAll('input')).forEach(function (i) { LABEL[i.name + ':' + i.value] = i.parentNode.textContent.trim(); }); });
    var val = function (n) { var c = ck.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ''; };
    var show = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      bar.style.width = (i / total * 100) + '%';
      count.textContent = 'Question ' + (i + 1) + ' of ' + total;
      back.hidden = i === 0;
      next.querySelector('span').textContent = i === total - 1 ? 'See my result' : 'Next';
      var first = steps[i].querySelector('input'); if (first && i > 0) first.focus({ preventScroll: true });
    };
    var REG = { healthcare: 1, realestate: 1, construction: 1 };
    var compute = function () {
      var where = val('where'), who = val('who'), act = val('activity'), own = val('owner'), when = val('when');
      var route, detail = [], stages = ['Plan', 'Structure', 'Register', 'Launch'];
      if (where === 'iqama' && who === 'individual') {
        route = 'Expat route: an investor or Premium Residency path, or registering as a foreign investor';
        detail.push('<p>As an iqama holder you cannot legally own a business in someone else\'s name (tasattur). The legitimate routes are registering with MISA as a foreign investor, or Premium Residency (Investor or Entrepreneur products), which has its own criteria. <a href="/en/expat-business-setup-saudi-arabia/">Read the expat guide</a>.</p>');
      } else if (who === 'company') {
        route = 'Foreign company route: MISA registration, then a Saudi LLC or a branch';
        detail.push('<p>As an existing company you can register with MISA and set up either a Saudi LLC (a separate legal entity) or a branch of your company. Your corporate documents will need apostille or attestation and Arabic translation. <a href="/en/company-formation-saudi-arabia/#structures">Compare structures</a>.</p>');
      } else {
        route = 'Foreign investor route: MISA registration, then a Saudi LLC';
        detail.push('<p>Most individual foreign investors register with MISA and form a limited liability company (LLC), which can be 100% owned in most activities. <a href="/en/misa-license-saudi-arabia/">MISA registration guide</a>.</p>');
      }
      if (where === 'pakistan') detail.push('<p><strong>From Pakistan:</strong> start your documents early. Pakistan and Saudi Arabia are both in the Apostille Convention, which simplifies authentication of public documents. <a href="/en/saudi-business-setup-from-pakistan/">Pakistan guide</a>.</p>');
      if (REG[act]) detail.push('<p><strong>Your activity is regulated.</strong> It needs an additional sector approval and can carry extra conditions for foreign investors. We confirm eligibility before anything is filed.</p>');
      if (act === 'other') detail.push('<p>Tell us your exact activity: eligibility and approvals depend on it.</p>');
      if (own === 'saudi') detail.push('<p><strong>With a Saudi partner:</strong> a genuine partnership is fine when it is properly documented. A Saudi name used only as a front is concealment (tasattur) and is heavily penalised.</p>');
      if (when === '3m') detail.push('<p><strong>Starting within 3 months:</strong> preparing documents now is the biggest factor in your timeline. We give honest ranges rather than fixed dates.</p>');
      detail.push('<p><strong>Documents to start gathering:</strong> passport copies (CNIC for Pakistani nationals), proof of address, and for companies the incorporation certificate, memorandum and board resolution. Your final list is confirmed in a consultation.</p>');
      detail.push('<p><strong>Stages that apply:</strong> ' + stages.join(' → ') + '. <a href="/en/saudi-business-setup-journey/">See the setup journey</a>.</p>');
      return { route: route, detail: detail.join('') };
    };
    var summary = function () {
      var lines = ['Assalam o Alaikum, I used the Rayan Connect eligibility check.'];
      ['where', 'who', 'activity', 'owner', 'when', 'budget'].forEach(function (n) { var v = val(n); if (v) lines.push('- ' + LABEL[n + ':' + v]); });
      var nm = ck.querySelector('[name="name"]').value.trim(), ph = ck.querySelector('[name="phone"]').value.trim();
      if (nm) lines.push('Name: ' + nm); if (ph) lines.push('Phone: ' + ph);
      lines.push('Please send me a plan.');
      return lines.join('\n');
    };
    next.addEventListener('click', function () {
      var s = steps[cur], req = s.querySelector('input[required]');
      if (req && !s.querySelector('input:checked')) { s.querySelector('.x-opts').animate && s.querySelector('.x-opts').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); s.querySelector('input').focus(); return; }
      if (cur < total - 1) { show(cur + 1); return; }
      var r = compute();
      ck.querySelector('[data-route]').innerHTML = '<small>Your likely route</small>' + r.route;
      ck.querySelector('[data-detail]').innerHTML = r.detail;
      steps.forEach(function (x) { x.hidden = true; }); nav.hidden = true; count.textContent = ''; bar.style.width = '100%';
      result.classList.add('on'); result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      track('eligibility_complete', { route: r.route.split(':')[0] });
    });
    back.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
    ck.addEventListener('change', function (e) { if (e.target.type === 'radio' && cur < total - 1) setTimeout(function () { show(cur + 1); }, 220); });
    ck.querySelector('[data-send-wa]').addEventListener('click', function () { this.href = waLink(summary()); });
    ck.querySelector('[data-restart]').addEventListener('click', function () { ck.reset(); result.classList.remove('on'); nav.hidden = false; show(0); ck.scrollIntoView({ behavior: 'smooth' }); });
    show(0);
  }

  /* ---------- Cost estimator ---------- */
  var est = document.querySelector('[data-estimator]');
  if (est) {
    var out = est.querySelector('[data-est-out]'), note = est.querySelector('[data-est-note]');
    var initial = out.innerHTML;
    fetch('/assets/data/costs.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var by = {}; d.costs.forEach(function (c) { by[c.id] = c; });
      var calc = function () {
        var act = est.querySelector('[name=activity]').value, visas = +est.querySelector('[name=visas]').value;
        var ids = d.estimator.activity[act].add.concat([d.estimator.office[est.querySelector('[name=office]').value], d.estimator.service_fee]);
        var lo = 0, hi = 0, missing = false;
        ids.forEach(function (id) { var c = by[id]; if (!c || c.sar_min == null || c.sar_max == null) missing = true; else { lo += c.sar_min; hi += c.sar_max; } });
        var v = by[d.estimator.per_visa]; if (!v || v.sar_min == null) missing = true; else { lo += v.sar_min * visas; hi += v.sar_max * visas; }
        if (missing) { out.innerHTML = initial; return; }
        out.textContent = 'SAR ' + lo.toLocaleString('en') + ' – ' + hi.toLocaleString('en');
        if (d.estimator.activity[act].note) note.textContent = d.estimator.activity[act].note + ' Typical range, not a quote.';
        track('estimator_use', { activity: act, visas: visas });
      };
      est.addEventListener('change', calc); calc();
    }).catch(function () {});
  }
})();
