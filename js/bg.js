/* Vanta WAVES background. Colours follow the light/dark theme (see --bg and --wave in css/style.css). */
(function () {
  "use strict";
  var el = document.getElementById("bg");
  if (!el || !window.VANTA || !window.THREE) return;

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function toInt(v) { return parseInt(String(v).trim().replace("#", ""), 16); }
  function read() {
    var cs = getComputedStyle(root);
    return { bg: toInt(cs.getPropertyValue("--bg")), wave: toInt(cs.getPropertyValue("--wave")) };
  }
  function mix(a, b, t) {
    var r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    var g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    var l = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return (r << 16) | (g << 8) | l;
  }

  var cur = read();
  var effect;
  try {
    effect = window.VANTA.WAVES({
      el: el,
      THREE: window.THREE,
      mouseControls: !reduce,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      color: cur.wave,
      backgroundColor: cur.bg,
      shininess: 150.0,
      waveHeight: 21.5,
      waveSpeed: reduce ? 0 : 1.05,
      zoom: 0.68
    });
  } catch (e) { return; } // no WebGL: the plain theme colour stays as the background

  var raf = 0;
  function fadeTo(target) {
    cancelAnimationFrame(raf);
    var from = { bg: cur.bg, wave: cur.wave };
    var start = performance.now();
    var dur = reduce ? 1 : 900;
    function step(now) {
      var k = Math.min(1, (now - start) / dur);
      k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cur = { bg: mix(from.bg, target.bg, k), wave: mix(from.wave, target.wave, k) };
      effect.setOptions({ color: cur.wave, backgroundColor: cur.bg });
      if (k < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }
  document.addEventListener("themechange", function () { fadeTo(read()); });
})();
