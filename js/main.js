/* Shree Samarth PG: site scripts. No dependencies, no inline code, no network calls. */
(function () {
  "use strict";

  // The only numbers a WhatsApp enquiry may be sent to (a changed form value is ignored).
  var OWNERS = { "918378847870": true, "917040004604": true };
  var DEFAULT_OWNER = "918378847870";
  var root = document.documentElement;

  /* ---- light / dark theme ---- */
  var themeBtn = document.querySelector(".theme-btn");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function setLabel() {
    var dark = root.dataset.theme === "dark";
    if (themeMeta) themeMeta.content = dark ? "#0f1b36" : "#cf2a7a";
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
  }
  setLabel();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("pg-theme", next); } catch (e) {}
      setLabel();
      document.dispatchEvent(new CustomEvent("themechange"));
    });
  }

  /* ---- mobile menu ---- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !e.target.closest(".site-header")) closeMenu();
    });
  }

  /* ---- date fields: no past dates ---- */
  var t = new Date();
  var today = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  document.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = today; });

  /* ---- enquiry forms -> WhatsApp (static site: no server) ---- */
  function clean(value, max) {
    return String(value || "")
      .replace(/[\u0000-\u001f\u007f<>]/g, " ")   // control characters and angle brackets
      .replace(/\s+/g, " ").trim().slice(0, max);
  }
  function prettyDate(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
    var p = v.split("-");
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return p[2] + " " + m[parseInt(p[1], 10) - 1] + " " + p[0];
  }
  function openWA(url) {
    // phones go straight to the app; desktops open a new tab
    if (window.matchMedia("(pointer: coarse)").matches) { window.location.href = url; return; }
    var w = window.open(url, "_blank");
    if (w) { w.opener = null; } else { window.location.href = url; }
  }
  document.querySelectorAll("form[data-wa]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var name = f.name ? clean(f.name.value, 60) : "";
      var phone = f.phone ? clean(f.phone.value, 16) : "";
      if (f.phone && f.phone.value && !/^\+?[0-9 ]{10,15}$/.test(phone)) { f.phone.setCustomValidity("Enter a valid phone number"); f.phone.reportValidity(); return; }
      if (f.phone) f.phone.setCustomValidity("");
      var lines = ["Hello Shree Samarth PG, I would like to enquire about a bed."];
      if (name) lines.push("Name: " + name);
      if (phone) lines.push("Phone: " + phone);
      if (f.movein && f.movein.value) { var d = prettyDate(f.movein.value); if (d) lines.push("Move-in date: " + d); }
      if (f.stay && f.stay.value) lines.push("Staying for: " + clean(f.stay.value, 30));
      if (f.message && f.message.value) lines.push("Message: " + clean(f.message.value, 300));
      var to = f.sendto && OWNERS[f.sendto.value] ? f.sendto.value : DEFAULT_OWNER;
      openWA("https://wa.me/" + to + "?text=" + encodeURIComponent(lines.join("\n")));
    });
  });

  /* ---- lightbox ---- */
  var box = document.getElementById("lightbox");
  function openLightbox(src, caption) {
    if (!box || !/^images\/[a-z0-9-]+\.jpg$/.test(src)) { window.location.href = "gallery.html"; return; }
    var img = box.querySelector("img");
    img.src = src; img.alt = caption;
    box.querySelector("p").textContent = caption;
    if (box.showModal) box.showModal();
  }
  if (box) {
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.classList.contains("lb-close")) box.close();
    });
  }

  /* ---- perspective carousel ---- */
  document.querySelectorAll(".pcar").forEach(function (rootEl) {
    var slides = Array.prototype.slice.call(rootEl.querySelectorAll(".pcar-slide"));
    var dotsBox = rootEl.querySelector(".pcar-dots");
    var title = rootEl.querySelector(".pcar-title");
    var active = Math.min(slides.length - 1, parseInt(rootEl.dataset.active || "0", 10) || 0);
    var dots = slides.map(function (s, i) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("aria-label", "Show photo " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dotsBox.appendChild(d);
      return d;
    });
    function render() {
      slides.forEach(function (s, i) {
        var o = i - active, a = Math.abs(o);
        s.style.setProperty("--o", o);
        s.style.setProperty("--a", a);
        s.dataset.hide = a > 2 ? "1" : "0";
        s.setAttribute("aria-current", i === active ? "true" : "false");
        s.tabIndex = i === active ? 0 : -1;
        dots[i].setAttribute("aria-current", i === active ? "true" : "false");
      });
      title.textContent = slides[active].dataset.title;
    }
    function go(i) { active = Math.max(0, Math.min(slides.length - 1, i)); render(); }
    slides.forEach(function (s, i) {
      s.addEventListener("click", function () {
        if (i === active) openLightbox(s.dataset.full, s.dataset.title); else go(i);
      });
    });
    rootEl.querySelector(".prev").addEventListener("click", function () { go(active - 1); });
    rootEl.querySelector(".next").addEventListener("click", function () { go(active + 1); });
    rootEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(active - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { go(active + 1); e.preventDefault(); }
    });
    var x0 = null;
    rootEl.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    rootEl.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
    });
    render();
  });

  /* ---- footer year ---- */
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();
