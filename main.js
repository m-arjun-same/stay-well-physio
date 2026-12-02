/* Stay Well — Fitosauna UI (exact): preloader %, Lenis, GSAP reveals/parallax,
   pinned rotating statements, info carousel 01/07, accordion, notes slider. */
(function () {
  "use strict";

  /* ---------- preloader: percentage counter + bar ---------- */
  var pre = document.getElementById("preloader");
  var bar = document.getElementById("preloader-bar");
  var pct = document.getElementById("preloader-pct");
  var p0 = null;
  function pctStep(ts) {
    if (!p0) p0 = ts;
    var p = Math.min(1, (ts - p0) / 1150);
    var v = Math.round(p * 100);
    pct.textContent = v + "%";
    bar.style.width = v + "%";
    if (p < 1) requestAnimationFrame(pctStep);
    else setTimeout(function () { pre.classList.add("done"); }, 250);
  }
  requestAnimationFrame(pctStep);
  setTimeout(function () { pre.classList.add("done"); }, 4000); // safety

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  function scrollToTarget(sel) {
    var el = document.querySelector(sel);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- header state + menu ---------- */
  var header = document.getElementById("header");
  var menuBtn = document.getElementById("menu-button");
  var menu = document.getElementById("menu");
  function onScrollState() { header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollState, { passive: true });
  onScrollState();
  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "Menu";
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    menu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  });

  /* ---------- anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        closeMenu();
        scrollToTarget(id);
      }
    });
  });

  /* ---------- info carousel (01 / 07) ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".info-card"));
  var infoCur = document.getElementById("info-cur");
  var ci = 0;
  function showCard(n) {
    ci = (n + cards.length) % cards.length;
    cards.forEach(function (c, i) { c.classList.toggle("is-active", i === ci); });
    if (infoCur) infoCur.textContent = "0" + (ci + 1);
  }
  var ip = document.getElementById("info-prev"), inx = document.getElementById("info-next");
  if (ip) ip.addEventListener("click", function () { showCard(ci - 1); });
  if (inx) inx.addEventListener("click", function () { showCard(ci + 1); });
  var stage = document.getElementById("info-stage");
  if (stage && "ontouchstart" in window) {
    var tx = null;
    stage.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 48) showCard(ci + (dx < 0 ? 1 : -1));
      tx = null;
    }, { passive: true });
  }

  /* ---------- facts track ---------- */
  (function () {
    var track = document.getElementById("facts-track");
    if (!track) return;
    function step(dir) {
      var card = track.querySelector(":scope > *");
      var w = card ? card.getBoundingClientRect().width + 24 : 400;
      track.scrollBy({ left: dir * w, behavior: "smooth" });
    }
    var prev = document.getElementById("facts-prev"), next = document.getElementById("facts-next");
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  })();

  /* ---------- accordion ---------- */
  document.querySelectorAll(".acc__item").forEach(function (item) {
    var head = item.querySelector(".acc__head");
    var body = item.querySelector(".acc__body");
    head.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".acc__item.open").forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".acc__body").style.maxHeight = "0px";
        o.querySelector(".acc__head").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
        head.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- notes slider ---------- */
  var notes = Array.prototype.slice.call(document.querySelectorAll(".note"));
  var noteCur = document.getElementById("note-cur");
  var ni = 0;
  function showNote(n) {
    ni = (n + notes.length) % notes.length;
    notes.forEach(function (el, i) { el.classList.toggle("is-active", i === ni); });
    if (noteCur) noteCur.textContent = "0" + (ni + 1);
  }
  var np = document.getElementById("note-prev"), nn = document.getElementById("note-next");
  if (np) np.addEventListener("click", function () { showNote(ni - 1); });
  if (nn) nn.addEventListener("click", function () { showNote(ni + 1); });

  /* ---------- contact form -> WhatsApp ---------- */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("f-name").value.trim();
    var contact = document.getElementById("f-contact").value.trim();
    var msg = document.getElementById("f-msg").value.trim();
    if (!name || !contact || !msg) {
      status.textContent = "Please complete your name, contact details, and a short message.";
      return;
    }
    var text = "Hello Stay Well, I am " + name + ". " + msg + " (Reach me at: " + contact + ")";
    status.textContent = "Opening WhatsApp…";
    window.open("https://wa.me/16478915272?text=" + encodeURIComponent(text), "_blank");
  });

  /* ---------- GSAP motion ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });

    gsap.fromTo(".hero__title .line",
      { y: 46, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.15, ease: "power3.out", stagger: 0.12, delay: 0.9 });
    gsap.to("#hero-bg-img", { yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.05, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    });

    // pinned text block: statements crossfade + bg parallax
    var lines = document.querySelectorAll(".tb-line");
    ScrollTrigger.create({
      trigger: ".text-blocks", start: "top top", end: "bottom bottom",
      onUpdate: function (self) {
        var idx = Math.min(lines.length - 1, Math.floor(self.progress * lines.length));
        lines.forEach(function (l, i) { l.classList.toggle("is-active", i === idx); });
      }
    });
    gsap.fromTo("#tb-bg", { yPercent: -5 }, { yPercent: 5, ease: "none",
      scrollTrigger: { trigger: ".text-blocks", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo("#vb-bg", { yPercent: -6 }, { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".video-block", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo("#cta-bg", { yPercent: -7 }, { yPercent: 7, ease: "none",
      scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.utils.toArray(".parallax-img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.style.opacity = 1; el.style.transform = "none";
    });
  }
})();
