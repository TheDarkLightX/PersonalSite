/* Site integration only. The original geometry bundle remains unchanged. */
(function () {
  "use strict";
  if (!window.KineticGeometry) return;
  var root = document.documentElement;
  var regions = Array.from(document.querySelectorAll("[data-kinetic-region]"));
  var toggle = document.querySelector("[data-kinetic-toggle]");
  if (!toggle || !regions.length) return;
  var visible = true;
  function redraw() {
    document.querySelectorAll("dual-lattice-bg, harmonic-witness-field").forEach(function (el) {
      // Refresh the original renderer's palette, including static reduced-motion frames.
      el.setAttribute("opacity", el.getAttribute("opacity"));
    });
  }
  function setVisible(next) {
    visible = next;
    regions.forEach(function (el) { el.hidden = !next; });
    toggle.textContent = next ? "Hide geometry" : "Show geometry";
    if (next) redraw();
  }
  toggle.hidden = false;
  toggle.addEventListener("click", function () { setVisible(!visible); });
  new MutationObserver(function () { if (visible) redraw(); }).observe(root, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });
  setVisible(true);
})();
