// Lists the question packages from store.json. Packages are downloaded inside the teacher app only, so no links here.
(function () {
  "use strict";
  var list = document.getElementById("store-list");
  var empty = document.getElementById("store-empty");
  var loading = document.getElementById("store-loading");
  var error = document.getElementById("store-error");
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

  // "2026-12-08" -> "8/12" (the design rules' date format); the year is added only when it is not this year.
  function day(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(s));
    if (!m) return "";
    var d = +m[3] + "/" + +m[2];
    return +m[1] === new Date().getFullYear() ? d : d + "/" + m[1];
  }

  // One of the four states: loading, empty, error, or the list.
  function show(state) {
    loading.hidden = state !== "loading";
    empty.hidden = state !== "empty";
    error.hidden = state !== "error";
    list.hidden = state !== "list";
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
      if (day(p.date)) { v.appendChild(document.createTextNode(" · ")); v.appendChild(el("bdi", null, day(p.date))); }
      c.appendChild(v);
    }
    return c;
  }

  function load() {
    show("loading");
    while (list.firstChild) list.removeChild(list.firstChild);
    fetch("store.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (store) {
        if (!store || store.format !== "himma-store" || !store.packages) throw new Error("bad store.json");
        var shown = 0;
        store.packages.forEach(function (p) {
          if (!p || (p.status !== "available" && p.status !== "soon") || !text(p.title)) return;
          list.appendChild(card(p));
          shown++;
        });
        show(shown ? "list" : "empty");
      })
      .catch(function () { show("error"); });
  }

  document.getElementById("store-retry").addEventListener("click", load);
  load();
})();
