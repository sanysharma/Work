// Console frame behaviour for case-study pages: light/dark switch and local time.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.cx-theme');
  function isDark() { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function paint() {
    var d = isDark(); root.classList.toggle('is-dark', d);
    if (btn) { var tl = btn.querySelector('.tl'); if (tl) tl.textContent = d ? 'light' : 'dark'; btn.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); }
  }
  try { var saved = localStorage.getItem('sk-theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  paint();
  if (btn) btn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', next);
    try { localStorage.setItem('sk-theme', next); } catch (e) {}
    paint();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

  var clock = document.getElementById('cx-clock');
  function tick() { try { clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) {} }
  if (clock) { tick(); setInterval(tick, 30000); }
})();

// Scrollable screen frames: progress bar, hide the hint once moved, drop the fade at the end.
(function () {
  document.querySelectorAll('.sf-frame').forEach(function (frame) {
    var view = frame.querySelector('.sf-view'), bar = frame.querySelector('.sf-progress');
    if (!view) return;
    function update() {
      var max = view.scrollHeight - view.clientHeight, p = max > 0 ? view.scrollTop / max : 1;
      if (bar) bar.style.width = (p * 100) + '%';
      if (view.scrollTop > 8) frame.classList.add('moved');
      frame.classList.toggle('at-end', p > 0.98);
    }
    view.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    var img = view.querySelector('img'); if (img && !img.complete) img.addEventListener('load', update);
    update();
  });
})();

// Click any figure image or video to view it large in an overlay. Esc, the close button or the backdrop closes it.
(function () {
  var figs = document.querySelectorAll('main figure');
  if (!figs.length) return;
  var icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged view');
  lb.innerHTML = '<button class="lb-close" type="button">Close <span aria-hidden="true">✕</span></button><div class="lb-scroll"><div class="lb-stage"></div></div>';
  document.body.appendChild(lb);
  var stage = lb.querySelector('.lb-stage'), scroller = lb.querySelector('.lb-scroll'), closeBtn = lb.querySelector('.lb-close'), last = null, srcVideo = null;

  function open(media, fig, fullSrc) {
    last = document.activeElement; stage.innerHTML = ''; lb.classList.remove('tall');
    var el;
    if (media.tagName === 'VIDEO') {
      el = document.createElement('video'); el.controls = true; el.muted = true; el.playsInline = true; el.poster = media.poster || '';
      media.querySelectorAll('source').forEach(function (s) { var c = document.createElement('source'); c.src = s.src; c.type = s.type; el.appendChild(c); });
      if (!media.querySelector('source') && media.currentSrc) el.src = media.currentSrc;
      srcVideo = media; var t = media.currentTime || 0; media.pause();
      el.addEventListener('loadedmetadata', function () { try { el.currentTime = t; } catch (e) {} el.play().catch(function () {}); }, { once: true });
    } else {
      el = document.createElement('img'); el.src = fullSrc || media.currentSrc || media.src; el.alt = media.alt || '';
      var check = function () { if (el.naturalHeight / el.naturalWidth > 1.15) lb.classList.add('tall'); };
      if (el.complete) check(); else el.addEventListener('load', check, { once: true });
    }
    stage.appendChild(el);
    var cap = fig && fig.querySelector('figcaption');
    if (cap) { var p = document.createElement('p'); p.className = 'lb-cap'; p.textContent = cap.textContent.trim(); stage.appendChild(p); }
    lb.classList.add('open'); document.documentElement.classList.add('lb-lock'); scroller.scrollTop = 0; closeBtn.focus();
  }
  function close() {
    var v = stage.querySelector('video');
    if (v) v.pause();
    if (srcVideo) srcVideo.load(); // back to the first-frame poster
    lb.classList.remove('open'); document.documentElement.classList.remove('lb-lock'); stage.innerHTML = ''; srcVideo = null;
    if (last && last.focus) last.focus();
  }
  closeBtn.addEventListener('click', close);
  scroller.addEventListener('click', function (e) { if (e.target === scroller || e.target === stage) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });

  function addButton(host, handler, label) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'zoom-btn'; b.setAttribute('aria-label', label); b.innerHTML = icon;
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); handler(); });
    host.appendChild(b);
  }
  figs.forEach(function (fig) {
    // scrollable app frames: expand to the full-length original
    var frame = fig.querySelector('.sf-frame');
    if (frame) {
      var full = fig.querySelector('.sf-open'), content = fig.querySelector('.sf-content') || fig.querySelector('.sf-view img');
      frame.classList.add('zoomable');
      addButton(frame, function () { open(content, fig, full ? full.href : null); }, 'View the full screen');
      if (full) full.addEventListener('click', function (e) { e.preventDefault(); open(content, fig, full.href); });
      return;
    }
    if (fig.querySelector('.cmp, .proto')) return;
    fig.querySelectorAll('img, video').forEach(function (m) {
      var host = m.parentElement;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.classList.add('zoomable');
      if (m.tagName === 'VIDEO') {
        addButton(host, function () { open(m, fig); }, 'Play larger');
      } else {
        host.classList.add('img-z');
        host.setAttribute('tabindex', '0'); host.setAttribute('role', 'button'); host.setAttribute('aria-label', 'Enlarge: ' + (m.alt || 'image'));
        host.addEventListener('click', function () { open(m, fig); });
        host.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(m, fig); } });
        addButton(host, function () { open(m, fig); }, 'Enlarge image');
      }
    });
  });
})();

// Before/after compare sliders.
(function () {
  document.querySelectorAll('.cmp').forEach(function (c) {
    var r = c.querySelector('input[type=range]');
    function set() { c.style.setProperty('--pos', r.value + '%'); }
    r.addEventListener('input', set); set();
  });
})();

// When a figure video finishes, return it to its first-frame poster.
document.querySelectorAll('figure video').forEach(function (v) {
  v.addEventListener('ended', function () { v.load(); });
});
// Embedded prototypes: load on demand, scaled to fit. On small screens open full screen instead.
(function () {
  document.querySelectorAll('.proto').forEach(function (box) {
    var btn = box.querySelector('.proto-start'), src = box.getAttribute('data-src');
    var w = +box.getAttribute('data-w') || 1440, h = +box.getAttribute('data-h') || 900;
    function fit(f) { var k = box.clientWidth / w; f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = 'scale(' + k + ')'; }
    btn.addEventListener('click', function () {
      if (window.innerWidth < 760) { window.open(src, '_blank', 'noopener'); return; }
      var f = document.createElement('iframe');
      f.src = src; f.title = 'Interactive prototype'; f.setAttribute('loading', 'lazy');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-downloads allow-forms allow-modals');
      fit(f); box.innerHTML = ''; box.appendChild(f); box.classList.add('live');
      window.addEventListener('resize', function () { fit(f); });
    });
  });
})();
