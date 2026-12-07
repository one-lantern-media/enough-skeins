/* Enough Skeins homepage sentence. Runs in the browser only; nothing is sent or saved. https://enoughskeins.com */
// Enough Skeins homepage sentence: "I'm making a [project] and I [craft]." Draws itself into
// [data-tool="yarn-hero"] (set by the footer loader from class es-slot-yarn-hero). On submit it sets up the
// calculator on the same page and scrolls to it; with no calculator on the page it opens the homepage with
// ?project=&craft=, which the calculator reads. Runs in the browser only; nothing is sent or saved.
(function () {
  var P = [["blanket", "blanket"], ["baby", "baby blanket"], ["throw", "throw"], ["scarf", "scarf"], ["sweater", "sweater"], ["hat", "hat"]];
  var C = [["knit", "knit"], ["crochet", "crochet"]];
  function opts(list, sel) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sel ? " selected" : "") + ">" + o[1] + "</option>"; }).join(""); }
  function calc() { return document.querySelector('[data-tool="yarn-calculator"][data-es-ready]'); }
  function apply(p, c) {
    var h = calc();
    if (!h) { location.href = "/?project=" + encodeURIComponent(p) + "&craft=" + encodeURIComponent(c); return; }
    var s = h.querySelector("select");
    if (s && s.value !== p) { s.value = p; s.dispatchEvent(new Event("change", { bubbles: true })); }
    var b = h.querySelector('[data-craft="' + c + '"]'); if (b) b.click();
    var m = h.querySelector('[data-mode="size"]'); if (m && m.getAttribute("aria-pressed") !== "true") m.click();
    h.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    var f = h.querySelector("select"); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 400);
  }
  function draw(host) {
    if (host.getAttribute("data-es-ready")) return;
    host.setAttribute("data-es-ready", "1");
    var q = {}; try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) {}
    var p0 = P.some(function (o) { return o[0] === q.project; }) ? q.project : "throw";
    var c0 = q.craft === "crochet" ? "crochet" : "knit";
    host.innerHTML = '<form class="es-sent" novalidate>I’m making a <span class="es-pick"><select aria-label="Project">' + opts(P, p0) +
      '</select></span> and I <span class="es-pick"><select aria-label="Knit or crochet">' + opts(C, c0) +
      '</select></span>.<button class="es-go" type="submit">Show my estimate</button></form>';
    var f = host.querySelector("form"), sel = f.querySelectorAll("select");
    f.addEventListener("submit", function (e) { e.preventDefault(); apply(sel[0].value, sel[1].value); });
  }
  document.querySelectorAll('[data-tool="yarn-hero"]').forEach(draw);
})();
