/* O2S demo kit (no dependencies). Markup it reads:
   [data-k-site]                 the website view
   section[data-k-nav="EN|AR"]   a section listed in the site sidebar and the mobile drawer
   [data-k-panel]                the owner / clinic panel; data-k-name="EN|AR" names it in the sidebar
   [data-k-block="EN|AR"]        optional: a panel card to list (otherwise every card with an h3 is listed) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("k-js");

  var lang = function () { return (root.getAttribute("lang") || "en").slice(0, 2) === "ar" ? "ar" : "en"; };
  var pick = function (s) { if (!s) return ""; var p = s.split("|"); return (lang() === "ar" ? p[1] || p[0] : p[0]).trim(); };
  var T = function (en, ar) { return lang() === "ar" ? ar : en; };
  var vis = function (el) { return !!(el && el.getClientRects().length); };
  var el = function (tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c.3 2 2.2 4.2 4.6 4.9l1-1.1 1.6.7c-.2 1-1 1.6-2 1.5-3-.4-6-3.4-6.3-6.3-.1-1 .5-1.8 1.5-2l.7 1.6z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12l9-8 9 8M5 10v10h14V10"/></svg>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    cal: '<path d="M4 6h16v14H4zM4 10h16M9 3v5M15 3v5"/>',
    users: '<path d="M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8"/>',
    msg: '<path d="M4 5h16v11H8l-4 4z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    box: '<path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10"/>',
    clock: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"/>',
    star: '<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6z"/>',
    dot: '<path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'
  };
  var KEYS = [
    ["cal", /book|appoint|schedul|today|calendar|slot|class|session|timetable|حجز|حجوزات|موعد|مواعيد|جدول|النهارده|كلاس|جلس/i],
    ["msg", /whatsapp|remind|message|follow|enquir|request|lead|واتساب|تذكير|رسائل|متابع|طلبات جديدة|استفسار/i],
    ["users", /patient|client|member|customer|owner|pet|record|مريض|مرضى|عملاء|عميل|أعضاء|مشترك|حيوان|أليف|ملف/i],
    ["chart", /report|revenue|week|month|trend|top|best|source|channel|sales|تقرير|إيراد|الأسبوع|الشهر|الأكثر|مصدر|مبيعات|أداء/i],
    ["box", /order|stock|box|deliver|pickup|batch|bake|طلب|مخزون|بوكس|توصيل|استلام|خبز|دفعة/i],
    ["star", /review|rating|vip|تقييم/i],
    ["clock", /queue|wait|time|hour|طابور|انتظار|ساعة|وقت/i]
  ];
  var iconFor = function (txt) { for (var i = 0; i < KEYS.length; i++) if (KEYS[i][1].test(txt)) return KEYS[i][0]; return "dot"; };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + "</svg>"; };

  /* ---------- colours from the demo ---------- */
  function transparent(c) { return !c || c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c); }
  function lum(c) { var m = (c || "").match(/[\d.]+/g); if (!m) return 1; var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(+m[0]) + .7152 * f(+m[1]) + .0722 * f(+m[2]); }
  function bgOf(n) { while (n && n !== doc) { var c = getComputedStyle(n).backgroundColor; if (!transparent(c)) return c; n = n.parentElement; } return "rgb(255,255,255)"; }
  function setColours() {
    var cs = getComputedStyle(root), set = function (k, v) { if (!cs.getPropertyValue(k).trim()) root.style.setProperty(k, v); };
    var body = getComputedStyle(doc.body), ink = body.color, bg = bgOf(doc.body);
    var acc = null, on = "#fff";
    var cands = doc.querySelectorAll("[data-k-site] .btn, [data-k-site] [class*='btn'], [data-k-site] button[type=submit], header .btn, [data-k-site] a[class]");
    for (var i = 0; i < cands.length && !acc; i++) { var c = getComputedStyle(cands[i]); if (!transparent(c.backgroundColor) && lum(c.backgroundColor) < .6 && Math.abs(lum(c.backgroundColor) - lum(bg)) > .15) { acc = c.backgroundColor; on = c.color; } }
    set("--k-ink", ink); set("--k-bg", bg); set("--k-accent", acc || ink); set("--k-on-accent", on);
    set("--k-line", "color-mix(in srgb," + ink + " 12%,transparent)");
  }

  /* ---------- reveal ---------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("k-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 }) : null;
  var SKIP = /^(SPAN|A|BUTTON|LABEL|B|I|SMALL|SVG|INPUT|SELECT|OPTION|BDI|STRONG|EM)$/;
  function mark(n, d) {
    if (n.classList.contains("k-rv") || n.closest(".k-rv")) return;
    var cs = getComputedStyle(n); if (cs.position === "fixed" || cs.position === "sticky") return;
    n.classList.add("k-rv"); n.style.setProperty("--k-d", d + "ms");
    if (n.matches("figure,.photo,.arch") && n.querySelector("img") && cs.overflow !== "visible") n.classList.add("k-img");
    if (io) io.observe(n); else n.classList.add("k-in");
  }
  function revealIn(scope) {
    if (reduce || !io) return;
    var secs = scope.matches("section") ? [scope] : Array.prototype.slice.call(scope.querySelectorAll("section, .k-main"));
    if (!secs.length) secs = [scope];
    secs.forEach(function (sec) {
      var count = 0;
      Array.prototype.forEach.call(sec.querySelectorAll("*"), function (g) {
        if (count > 18 || g.closest(".k-rv") || g.closest(".k-side")) return;
        var cs = getComputedStyle(g); if (!/grid|flex/.test(cs.display)) return;
        if (cs.display.indexOf("flex") > -1 && cs.flexDirection.indexOf("column") > -1) return;
        var kids = Array.prototype.filter.call(g.children, function (k) { return !SKIP.test(k.tagName) && k.offsetHeight >= 56 && k.offsetWidth >= 110; });
        if (kids.length < 2 || kids.length !== g.children.length) return;
        kids.forEach(function (k, i) { mark(k, Math.min(i, 6) * 70); count++; });
      });
      Array.prototype.forEach.call(sec.querySelectorAll("h1,h2,.s-h,.lead,.sub,figure,form,table,.photo,.arch"), function (n, i) {
        if (count > 24 || n.closest(".k-side")) return; mark(n, 0); count++;
      });
    });
  }

  /* ---------- buttons ---------- */
  function wireButtons(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll(".btn,[class*='btn'],button[type=submit],a[href*='wa.me'],.fab,.k-cta"), function (b) {
      if (b.matches("[aria-pressed],[aria-selected],[role=tab]") || b.closest(".k-side,.k-rail")) return; b.classList.add("k-btn");
    });
    Array.prototype.forEach.call(scope.querySelectorAll("button[aria-pressed],button[aria-selected],[role=tab],.chip,.tab,.day,.time,.slot,.seg button"), function (b) { b.classList.add("k-tog"); });
  }
  doc.addEventListener("pointerdown", function (e) {
    if (reduce) return;
    var b = e.target.closest && e.target.closest(".k-btn,.k-tog"); if (!b || b.disabled) return;
    var cs = getComputedStyle(b); if (cs.display === "inline") return;
    b.classList.add("k-inkhost"); if (cs.position === "static") b.classList.add("k-rel");
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, ink = el("span", "k-ink");
    ink.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (e.clientX - r.left - s / 2) + "px;top:" + (e.clientY - r.top - s / 2) + "px";
    b.appendChild(ink); setTimeout(function () { ink.remove(); }, 650);
  }, { passive: true });

  /* ---------- site: rail, drawer, progress, back to top ---------- */
  var site, secs = [], rail, drawer, prog, topBtn, active = null;
  function headH() { var h = doc.querySelector("header"); if (!h) return 0; var p = getComputedStyle(h).position; return (p === "sticky" || p === "fixed") ? h.getBoundingClientRect().height : 0; }
  function go(target, flash) {
    if (!target) return; var y = target.getBoundingClientRect().top + scrollY - headH() - 12;
    scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    if (flash && !reduce) { target.classList.remove("k-flash"); void target.offsetWidth; target.classList.add("k-flash"); }
  }
  function buildSite() {
    site = doc.querySelector("[data-k-site]"); if (!site) return;
    secs = Array.prototype.slice.call(site.querySelectorAll("section[data-k-nav]"));
    secs.forEach(function (s, i) { if (!s.id) s.id = "k-s" + i; });
    prog = el("div", "k-prog", "<i></i>"); doc.body.appendChild(prog);
    topBtn = el("button", "k-top", ICON.up); topBtn.type = "button"; doc.body.appendChild(topBtn);
    topBtn.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    if (secs.length >= 2) {
      rail = el("nav", "k-rail"); doc.body.appendChild(rail);
      var scrim = el("div", "k-scrim"); drawer = el("aside", "k-drawer"); drawer.setAttribute("aria-hidden", "true");
      doc.body.appendChild(scrim); doc.body.appendChild(drawer);
      scrim.addEventListener("click", closeDrawer);
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
      var lb = doc.getElementById("lang"), menu = el("button", "k-menu", ICON.menu); menu.type = "button";
      menu.addEventListener("click", openDrawer);
      if (lb && lb.parentNode) lb.parentNode.insertBefore(menu, lb); else { var hd = doc.querySelector("header"); if (hd) hd.appendChild(menu); }
      var spy = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: "-40% 0px -55% 0px" });
      secs.forEach(function (s) { spy.observe(s); });
    }
    labelSite();
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
  }
  function labelSite() {
    if (!rail) return;
    var html = secs.map(function (s) { return '<a href="#' + s.id + '">' + pick(s.getAttribute("data-k-nav")) + "</a>"; }).join("");
    rail.innerHTML = html; rail.setAttribute("aria-label", T("Sections", "الأقسام"));
    var wa = site.querySelector("a[href*='wa.me']");
    drawer.innerHTML = '<div class="k-dh"><b>' + T("Menu", "القائمة") + '</b><button type="button" class="k-x" aria-label="' + T("Close", "إغلاق") + '">' + ICON.x + "</button></div><nav>" +
      secs.map(function (s, i) { return '<a href="#' + s.id + '">' + pick(s.getAttribute("data-k-nav")) + "<small>" + String(i + 1).padStart(2, "0") + "</small></a>"; }).join("") + "</nav>" +
      (wa ? '<a class="k-cta" href="' + wa.getAttribute("href") + '" target="_blank" rel="noopener">' + ICON.wa + T("Message us on WhatsApp", "كلمنا على واتساب") + "</a>" : "");
    drawer.querySelector(".k-x").addEventListener("click", closeDrawer);
    [rail, drawer].forEach(function (box) {
      Array.prototype.forEach.call(box.querySelectorAll("a[href^='#']"), function (a) {
        a.addEventListener("click", function (e) { e.preventDefault(); closeDrawer(); go(doc.getElementById(a.getAttribute("href").slice(1))); });
      });
    });
    var m = doc.querySelector(".k-menu"); if (m) m.setAttribute("aria-label", T("Open menu", "افتح القائمة"));
    topBtn.setAttribute("aria-label", T("Back to top", "لفوق"));
    if (active) setActive(active);
  }
  function setActive(id) {
    active = id;
    [rail, drawer].forEach(function (box) { if (!box) return; Array.prototype.forEach.call(box.querySelectorAll("a[href^='#']"), function (a) { a.setAttribute("aria-current", a.getAttribute("href") === "#" + id ? "true" : "false"); }); });
    if (rail) { var s = doc.getElementById(id); rail.classList.toggle("k-dark", !!s && lum(bgOf(s)) < .2); }
  }
  function openDrawer() { doc.body.classList.add("k-open"); drawer.setAttribute("aria-hidden", "false"); var f = drawer.querySelector("nav a"); if (f) f.focus(); }
  function closeDrawer() { if (!drawer) return; doc.body.classList.remove("k-open"); drawer.setAttribute("aria-hidden", "true"); }
  var pend = false;
  function catchUp() { pend = false; Array.prototype.forEach.call(doc.querySelectorAll(".k-rv:not(.k-in)"), function (n) { if (n.getBoundingClientRect().bottom < 0) { n.classList.add("k-in"); if (io) io.unobserve(n); } }); }
  function onScroll() {
    if (!pend) { pend = true; requestAnimationFrame(catchUp); }
    if (!site) return;
    var max = doc.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    prog.style.setProperty("--k-p", p.toFixed(4));
    topBtn.classList.toggle("k-on", scrollY > innerHeight * 1.2 && vis(site));
    if (rail) {
      var wrap = site.querySelector(".wrap") || site, w = wrap.getBoundingClientRect().width, free = (innerWidth - Math.min(w, innerWidth)) / 2;
      var room = innerWidth >= 1320 && free >= 124;
      rail.style.setProperty("--k-rail-w", Math.min(124, free - 32) + "px");
      rail.classList.toggle("k-on", room && vis(site) && scrollY > innerHeight * .5);
      doc.body.classList.toggle("k-norail", !room);
    }
  }

  /* ---------- panel: app shell with sidebar ---------- */
  var panel, app, side, main, built = false, dirty = false, wasVis = false;
  function buildPanel() {
    panel = doc.querySelector("[data-k-panel]"); if (!panel) return;
    app = el("div", "k-app"); side = el("aside", "k-side"); main = el("div", "k-main");
    while (panel.firstChild) main.appendChild(panel.firstChild);
    app.appendChild(side); app.appendChild(main); panel.appendChild(app);
    var mo = new MutationObserver(checkPanel);
    mo.observe(doc.body, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    mo.observe(panel, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    if (site) mo.observe(site, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    checkPanel();
  }
  function cardOf(h) {
    var n = h.parentElement;
    while (n && n !== main) {
      var cs = getComputedStyle(n);
      if (!transparent(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0) return n;
      n = n.parentElement;
    }
    return h.parentElement;
  }
  function rowsIn(card) {
    var tb = card.querySelector("tbody"); if (tb) return tb.children.length;
    var best = 0;
    Array.prototype.forEach.call(card.querySelectorAll("*"), function (n) {
      var k = n.children; if (k.length < 3) return;
      var sig = k[0].tagName + "." + k[0].className, same = 0;
      for (var i = 0; i < k.length; i++) if (k[i].tagName + "." + k[i].className === sig) same++;
      if (same === k.length && same > best) best = same;
    });
    return best >= 3 ? best : 0;
  }
  function labelPanel() {
    var nm = pick(panel.getAttribute("data-k-name")) || doc.title;
    var cards = Array.prototype.slice.call(main.querySelectorAll("[data-k-block]"));
    if (!cards.length) {
      var seen = [];
      Array.prototype.forEach.call(main.querySelectorAll("h3"), function (h) {
        if (!vis(h)) return; var c = cardOf(h);
        if (c && seen.indexOf(c) < 0 && !seen.some(function (s) { return s.contains(c); })) seen.push(c);
      });
      cards = seen;
    }
    var items = [{ t: T("Overview", "نظرة عامة"), i: "grid", el: main }];
    cards.forEach(function (c) {
      var h = c.querySelector("h3,h2"), t = c.getAttribute("data-k-block") ? pick(c.getAttribute("data-k-block")) : (h ? h.innerText : "").split("\n")[0].trim();
      if (!t) return; if (t.length > 24 && t.indexOf(" · ") > 0) t = t.split(" · ")[0]; if (t.length > 30) t = t.slice(0, 28).trim() + "…";
      c.classList.add("k-blk"); items.push({ t: t, i: iconFor(t), el: c, n: rowsIn(c) });
    });
    side.innerHTML = '<div class="k-who"><i>' + (nm.trim()[0] || "•") + "</i><div><b>" + nm + "</b><small>" + T("Owner panel", "لوحة التحكم") + "</small></div></div>" +
      '<div class="k-lbl">' + T("Workspace", "مساحة العمل") + "</div>" +
      items.map(function (it, i) { return '<a href="#" data-i="' + i + '">' + svg(it.i) + "<span>" + it.t + "</span>" + (it.n ? '<span class="k-n">' + it.n + "</span>" : "") + "</a>"; }).join("") +
      '<div class="k-foot"><span class="k-live">' + T("Live demo data", "بيانات توضيحية مباشرة") + "</span>" +
      (doc.querySelector("[data-view=site]") ? '<button type="button" class="k-back">' + ICON.back + T("Back to website", "رجوع للموقع") + "</button>" : "") + "</div>";
    var links = side.querySelectorAll("a[data-i]");
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault(); var it = items[+a.getAttribute("data-i")];
        Array.prototype.forEach.call(links, function (x) { x.setAttribute("aria-current", x === a ? "true" : "false"); });
        if (it.el === main) scrollTo({ top: panel.getBoundingClientRect().top + scrollY - headH(), behavior: reduce ? "auto" : "smooth" }); else go(it.el, true);
      });
    });
    if (links[0]) links[0].setAttribute("aria-current", "true");
    var bk = side.querySelector(".k-back"); if (bk) bk.addEventListener("click", function () { var v = doc.querySelector("[data-view=site]"); if (v) v.click(); scrollTo({ top: 0 }); });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; var idx = items.findIndex(function (it) { return it.el === e.target; }); if (idx > 0) Array.prototype.forEach.call(links, function (x, j) { x.setAttribute("aria-current", j === idx ? "true" : "false"); }); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    items.slice(1).forEach(function (it) { spy.observe(it.el); });
  }
  function countUp() {
    if (reduce) return;
    var AR = "٠١٢٣٤٥٦٧٨٩";
    Array.prototype.forEach.call(main.querySelectorAll("b,strong,span,div,p,em"), function (n) {
      if (n.children.length || !vis(n)) return;
      var txt = n.textContent.trim(); if (txt.length > 14 || parseFloat(getComputedStyle(n).fontSize) < 22) return;
      var ar = /[٠-٩]/.test(txt), norm = txt.replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); });
      var m = norm.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/); if (!m) return;
      var end = parseFloat(m[2].replace(/,/g, "")), dec = (m[2].split(".")[1] || "").length, comma = m[2].indexOf(",") > -1, t0 = null;
      var fmt = function (v) { var s = v.toFixed(dec); if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); if (ar) s = s.replace(/\d/g, function (d) { return AR[d]; }); return m[1] + s + m[3]; };
      var step = function (ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - k, 3); n.textContent = fmt(end * e); if (k < 1) requestAnimationFrame(step); else n.textContent = txt; };
      requestAnimationFrame(step);
    });
  }
  function checkPanel() {
    var v = vis(panel); doc.body.classList.toggle("k-panel-on", v);
    root.style.setProperty("--k-head", headH() + "px");
    if (v && !wasVis) {
      setTimeout(function () {
        if (!built || dirty) { labelPanel(); built = true; dirty = false; }
        if (!panel.getAttribute("data-k-shown")) { panel.setAttribute("data-k-shown", "1"); revealIn(main); wireButtons(panel); countUp(); }
      }, 60);
    }
    wasVis = v; onScroll();
  }

  /* ---------- language changes ---------- */
  new MutationObserver(function () {
    if (site) labelSite();
    if (panel) { if (vis(panel)) labelPanel(); else dirty = true; }
  }).observe(root, { attributes: true, attributeFilter: ["lang", "dir"] });

  function init() {
    setColours(); buildSite(); buildPanel();
    var s = doc.querySelector("[data-k-site]"); if (s) { wireButtons(s); revealIn(s); }
    var h = doc.querySelector("header"); if (h) wireButtons(h);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();
