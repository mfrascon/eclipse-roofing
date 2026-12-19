(function () {
  // Mobile navigation
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.hidden;
      nav.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Project filter tabs
  var tabs = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-category]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.classList.toggle('bg-light-primary', on);
        t.classList.toggle('text-light-on-primary', on);
        t.classList.toggle('text-light-on-surface-variant', !on);
      });
      cards.forEach(function (c) { c.hidden = !(f === 'all' || c.getAttribute('data-category') === f); });
    });
  });

  // Project detail modal
  var modal = document.getElementById('project-modal');
  if (modal) {
    var open = function (card) {
      ['title', 'location', 'size', 'system', 'notes'].forEach(function (k) {
        document.getElementById('modal-' + k).textContent = card.getAttribute('data-' + k);
      });
      modal.hidden = false;
      document.getElementById('modal-close').focus();
    };
    document.querySelectorAll('[data-project]').forEach(function (card) {
      card.addEventListener('click', function () { open(card); });
      card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); } });
    });
    var close = function () { modal.hidden = true; };
    document.getElementById('modal-close').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  }

  // Lead forms: validate, POST to endpoint (or fall back to email), show confirmation
  document.querySelectorAll('[data-form-wrap]').forEach(function (wrap) {
    var form = wrap.querySelector('form');
    var conf = wrap.querySelector('[data-confirmation]');
    var err = wrap.querySelector('[data-error]');
    var reset = wrap.querySelector('[data-reset]');

    function done(data) {
      var name = String(data.get('name') || '').trim();
      var copy = conf.querySelector('[data-conf-copy]');
      if (copy && name) copy.textContent = 'Thank you, ' + name + '. ' + copy.getAttribute('data-tail');
      form.hidden = true; err.hidden = true; conf.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.elements.website && form.elements.website.value) return; // honeypot
      var data = new FormData(form);
      data.delete('website');
      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) {
        var body = Array.from(data.entries()).map(function (p) { return p[0] + ': ' + p[1]; }).join('\n');
        window.location.href = 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent(form.getAttribute('data-subject')) + '&body=' + encodeURIComponent(body);
        done(data);
        return;
      }
      var submit = form.querySelector('button[type=submit]');
      submit.disabled = true;
      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('bad'); done(data); })
        .catch(function () { err.hidden = false; })
        .finally(function () { submit.disabled = false; });
    });

    if (reset) reset.addEventListener('click', function () { form.reset(); conf.hidden = true; form.hidden = false; });
  });
})();
