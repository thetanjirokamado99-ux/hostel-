/* Runs first (in <head>) so the right theme shows with no flash.
   Also stops the site being shown inside someone else's frame (clickjacking). */
(function () {
  "use strict";
  var theme = "light";
  try { if (localStorage.getItem("pg-theme") === "dark") theme = "dark"; } catch (e) {}
  document.documentElement.dataset.theme = theme;
  try {
    if (window.top !== window.self) {
      document.documentElement.style.display = "none";
      window.top.location = window.self.location;
    }
  } catch (e) {
    document.documentElement.style.display = "none";
  }
})();
