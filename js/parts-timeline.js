/* Story in four parts: image accordion timeline (work/ai-campaign-manager.html).
   Click a card (or use the arrow keys) to open it; the ruler slides its date under the marker. */
(function () {
  var root = document.querySelector('[data-ptl]');
  if (!root) return;
  var cards = [].slice.call(root.querySelectorAll('.ptl-card'));
  var ruler = root.querySelector('.ptl-ruler');
  var strip = root.querySelector('.ptl-strip');
  var ticks = root.querySelector('.ptl-ticks');
  var marker = root.querySelector('.ptl-mk');
  var GAP = 10, OPEN = 5, IMG_MAX = 560;
  var active = Math.max(0, cards.findIndex(function (c) { return c.classList.contains('is-open'); }));
  var W = 0, step = 0, stacked = false;

  var labels = cards.map(function (c) {
    var s = document.createElement('span');
    s.textContent = c.getAttribute('data-date') || '';
    strip.appendChild(s);
    return s;
  });

  function unit() { return (W - GAP * (cards.length - 1)) / (OPEN + cards.length - 1); }

  function build() {
    W = root.clientWidth || 700;
    stacked = W < 560;
    root.classList.toggle('is-stacked', stacked);
    var ew = stacked ? W : Math.round(OPEN * unit());
    root.style.setProperty('--ew', ew + 'px');
    root.style.setProperty('--iw', Math.min(ew, stacked ? ew : IMG_MAX) + 'px');
    if (stacked) return;
    step = W / cards.length;
    var sw = W * 3, out = '';
    strip.style.width = sw + 'px';
    strip.style.left = -W + 'px';
    ticks.setAttribute('width', sw);
    ticks.setAttribute('height', 22);
    for (var x = 0, n = 0; x <= sw; x += step / 10, n++) {
      out += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (n % 10 ? 12 : 4) + '" y2="22" stroke-width="1"/>';
    }
    ticks.innerHTML = out;
    labels.forEach(function (s, k) { s.style.left = (W + step * (k + 0.5)) + 'px'; });
  }

  function place() {
    cards.forEach(function (c, k) { c.setAttribute('aria-expanded', k === active ? 'true' : 'false'); });
    labels.forEach(function (s, k) { s.classList.toggle('on', k === active); });
    if (stacked) return;
    var u = unit(), x = 0, mid = 0;
    cards.forEach(function (c, k) { var w = (k === active ? OPEN : 1) * u; if (k === active) mid = x + w / 2; x += w + GAP; });
    marker.style.left = (mid - 1) + 'px';
    strip.style.transform = 'translateX(' + (mid - step * (active + 0.5)).toFixed(1) + 'px)';
  }

  function open(k) {
    k = (k + cards.length) % cards.length;
    if (k === active) return;
    cards[active].classList.remove('is-open');
    active = k;
    cards[active].classList.add('is-open');
    place();
  }

  cards.forEach(function (c, k) {
    c.addEventListener('click', function () { open(k); });
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(k); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); open(active + 1); cards[active].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); open(active - 1); cards[active].focus(); }
    });
  });

  function init() { build(); place(); }
  init();
  requestAnimationFrame(init);
  if (window.ResizeObserver) new ResizeObserver(init).observe(root);
  else window.addEventListener('resize', init);
})();
