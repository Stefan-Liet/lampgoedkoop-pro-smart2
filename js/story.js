// Lampgoedkoop Pro · Lighto Smart · scroll-gestuurde doos: draait, opent, en het licht maakt de pagina dag
(function () {
  var root = document.documentElement;
  var story = document.querySelector('.story');
  if (!story) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !(window.CSS && CSS.supports('transform-style', 'preserve-3d'))) return;

  root.classList.add('live');
  var stage = story.querySelector('.stage');
  var chapters = [].slice.call(story.querySelectorAll('.chapter'));

  // keyframes: p, rotateY, rotateX, lid angle, lift
  var K = [
    [0.00, -28, -10, 90, 0],
    [0.14, -14, -6, 90, 0],
    [0.30, -18, -6, 90, 0],
    [0.44, -104, -6, 90, 0],
    [0.52, -104, -6, 90, 0],
    [0.62, -262, -8, 90, 0],
    [0.68, -262, -8, 90, 0],
    [0.78, -380, -26, 90, -10],
    [0.86, -388, -26, -50, -10],
    [1.00, -400, -22, -50, -10]
  ];
  var kelvin = [[1800, 255, 130, 30], [2700, 255, 172, 90], [4000, 255, 212, 165], [6500, 255, 249, 250]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function sample(p) {
    for (var i = 1; i < K.length; i++) {
      if (p <= K[i][0]) {
        var a = K[i - 1], b = K[i], t = ease((p - a[0]) / (b[0] - a[0] || 1));
        return a.map(function (v, j) { return v + (b[j] - v) * t; });
      }
    }
    return K[K.length - 1];
  }
  function hsl(h) {
    var f = function (n) { var k = (n + h / 30) % 12; return 255 * (0.6 - 0.4 * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  }
  function warm(t) {
    var k = 1800 + t * 4700, i = 1;
    while (i < kelvin.length - 1 && k > kelvin[i][0]) i++;
    var a = kelvin[i - 1], b = kelvin[i], u = clamp((k - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3].map(function (j) { return a[j] + (b[j] - a[j]) * u; });
  }

  var ticking = false;
  function frame() {
    ticking = false;
    var r = story.getBoundingClientRect();
    var p = clamp(-r.top / (story.offsetHeight - window.innerHeight), 0, 1);
    var s = sample(p);
    var st = stage.style;
    st.setProperty('--ry', s[1].toFixed(2) + 'deg');
    st.setProperty('--rx', s[2].toFixed(2) + 'deg');
    st.setProperty('--lid', s[3].toFixed(2) + 'deg');
    st.setProperty('--lift', s[4].toFixed(1) + 'svh');

    // light: off until the lid opens, then 2 rounds of RGB, then warm to cool white
    var on = clamp((p - 0.80) / 0.05, 0, 1);
    var c = p < 0.92 ? hsl(clamp((p - 0.80) / 0.12, 0, 1) * 720) : warm(clamp((p - 0.92) / 0.07, 0, 1));
    st.setProperty('--beam', 'rgb(' + c.map(Math.round).join(' ') + ')');
    st.setProperty('--beam-o', on.toFixed(3));

    var day = clamp((p - 0.88) / 0.1, 0, 1);
    story.style.setProperty('--day', day.toFixed(3));
    story.classList.toggle('is-day', day > 0.5);
    story.classList.toggle('is-scrolled', p > 0.02);

    chapters.forEach(function (ch) {
      var a = +ch.dataset.in, b = +ch.dataset.out, f = 0.03;
      var o = a === 0 ? clamp((b - p) / f, 0, 1) : Math.min(clamp((p - a) / f, 0, 1), clamp((b - p) / f, 0, 1));
      ch.style.opacity = o.toFixed(3);
      ch.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      ch.style.translate = '0 ' + ((1 - o) * 24).toFixed(1) + 'px';
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  reduce.addEventListener && reduce.addEventListener('change', function () { location.reload(); });
  frame();
})();
