// Fills the download cards from latest.json; without it the buttons keep pointing at the Releases page.
(function () {
  "use strict";
  var DOWNLOADS = "https://github.com/salbalkhi/himma/releases/download/";

  function size(bytes) {
    var mb = bytes / (1024 * 1024);
    return (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + " ميغابايت";
  }

  function fill(card, release) {
    if (!release || typeof release.url !== "string" || release.url.indexOf(DOWNLOADS) !== 0) return;
    card.querySelector('[data-field="version"]').textContent =
      "النسخة " + release.versionName + " · " + size(release.size);
    var link = card.querySelector('[data-field="link"]');
    // The site mirror (dl/) holds the same file; it reaches networks that block GitHub's downloads.
    link.href = "dl/" + release.url.slice(DOWNLOADS.length).split("/").pop();
    link.setAttribute("download", "");
    var notes = card.querySelector('[data-field="notes"]');
    (release.notes || []).forEach(function (line) {
      var li = document.createElement("li");
      li.textContent = line;
      notes.appendChild(li);
    });
    notes.hidden = !notes.children.length;
  }

  fetch("latest.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (latest) {
      if (!latest) return;
      document.querySelectorAll("[data-app]").forEach(function (card) {
        fill(card, latest[card.getAttribute("data-app")]);
      });
    })
    .catch(function () { /* keep the Releases links */ });
})();
