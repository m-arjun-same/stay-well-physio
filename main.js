/* Stay Well — Fitosauna UI rebuild: Lenis + GSAP reveals/parallax, carousels, accordion, notes slider. */
(function () {
  "use strict";

  /* ---------- preloader bar ---------- */
  var pre = document.getElementById("preloader");
  var bar = document.getElementById("preloader-bar");
  requestAnimationFrame(function () { bar.style.width = "82%"; });
  window.addEventListener("load", function () {
    bar.style.width = "100%";
    setTimeout(function () { pre.classList.add("done"); }, 450);
  });
  setTimeout(function () { pre.classList.add("done"); }, 3500); // safety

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
    header.classList.remove("menu-open");
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    header.classList.toggle("menu-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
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

  /* ---------- carousels (info + facts) ---------- */
  function wireTrack(trackId, barId, prevId, nextId) {
    var track = document.getElementById(trackId);
    if (!track) return;
    var barEl = barId ? document.getElementById(barId) : null;
    function update() {
      if (!barEl) return;
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      barEl.style.width = (15 + p * 85) + "%";
    }
    track.addEventListener("scroll", update, { passive: true });
    update();
    function step(dir) {
      var card = track.querySelector(":scope > *");
      var w = card ? card.getBoundingClientRect().width + 24 : 400;
      track.scrollBy({ left: dir * w, behavior: "smooth" });
    }
    var prev = document.getElementById(prevId), next = document.getElementById(nextId);
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  }
  wireTrack("info-track", "info-progress-bar", "info-prev", "info-next");
  wireTrack("facts-track", null, "facts-prev", "facts-next");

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

    // hero title lines rise in
    gsap.fromTo(".hero__title .line",
      { y: 46, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.15, ease: "power3.out", stagger: 0.12, delay: 0.35 });
    gsap.to("#hero-bg-img", { yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.05, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    // full-bleed section backgrounds drift (140% / 160% tall images)
    gsap.utils.toArray(".parallax-bg").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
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
