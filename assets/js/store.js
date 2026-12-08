// Lists the question packages from store.json. Packages are downloaded inside the teacher app only, so no links here.
(function () {
  "use strict";
  var list = document.getElementById("store-list");
  var empty = document.getElementById("store-empty");
  if (!list) return;

  function text(s) { return typeof s === "string" ? s : ""; }
  function int(n) { return typeof n === "number" && n >= 0 && n % 1 === 0 ? n : null; }

  function el(tag, cls, content) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (content) e.textContent = content;
    return e;
  }

  // Two lines: where the package comes from in the book, and how many questions it holds.
  function facts(p) {
    var where = [], mcq = int(p.mcq), essay = int(p.essay);
    if (p.units && p.units.length) where.push("الوحدات: " + p.units.length);
    if (p.pages && int(p.pages[0]) !== null && int(p.pages[1]) !== null) where.push("الصفحات: من " + p.pages[0] + " إلى " + p.pages[1]);
    var lines = where.length ? [where.join(" · ")] : [];
    if (mcq !== null && essay !== null) {
      lines.push("الأسئلة: " + (mcq + essay) + " (اختيار من متعدد " + mcq + " · إنشائي " + essay + ")");
    }
    return lines;
  }

  function card(p) {
    var soon = p.status === "soon";
    var c = el("article", "card pkg");
    var top = el("div", "pkg-top");
    top.appendChild(el("h3", null, text(p.title)));
    top.appendChild(el("span", soon ? "chip soon" : "chip free", soon ? "قريباً" : "مجاناً"));
    c.appendChild(top);
    if (soon) {
      if (text(p.details)) c.appendChild(el("p", "meta", p.details));
      return c;
    }
    facts(p).forEach(function (line) { c.appendChild(el("p", "meta", line)); });
    if (p.units && p.units.length) {
      var ul = el("ul", "units");
      p.units.forEach(function (u) { var li = el("li"); li.appendChild(el("bdi", null, text(u))); ul.appendChild(li); });
      c.appendChild(ul);
    }
    if (int(p.version) !== null) {
      var v = el("p", "meta ver", "الإصدار " + p.version);
      if (text(p.date)) { v.appendChild(document.createTextNode(" · ")); v.appendChild(el("bdi", null, p.date)); }
      c.appendChild(v);
    }
    return c;
  }

  fetch("store.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (store) {
      if (!store || store.format !== "himma-store" || !store.packages) return;
      var shown = 0;
      store.packages.forEach(function (p) {
        if (!p || (p.status !== "available" && p.status !== "soon") || !text(p.title)) return;
        list.appendChild(card(p));
        shown++;
      });
      if (shown) { list.hidden = false; empty.hidden = true; }
    })
    .catch(function () {});
})();
