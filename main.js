/* Stay Well — Lifecare UI + motion system: Lenis smooth scroll, GSAP hero
   timeline, scroll reveals, parallax, counters, magnetic buttons, notes slider. */
(function () {
  "use strict";

  /* ---------- preloader: % counter + bar (Fitosauna) ---------- */
  var pre = document.getElementById("preloader");
  var barEl = document.getElementById("preloader-bar");
  var pctEl = document.getElementById("preloader-pct");
  var p0 = null;
  function pctStep(ts) {
    if (!p0) p0 = ts;
    var p = Math.min(1, (ts - p0) / 1150);
    var v = Math.round(p * 100);
    pctEl.textContent = v + "%";
    barEl.style.width = v + "%";
    if (p < 1) requestAnimationFrame(pctStep);
    else setTimeout(function () { pre.classList.add("done"); }, 250);
  }
  requestAnimationFrame(pctStep);
  setTimeout(function () { pre.classList.add("done"); }, 4000);

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  function scrollToTarget(sel) {
    var el = document.querySelector(sel);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -84, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- header + menu ---------- */
  var header = document.getElementById("header");
  var menuBtn = document.getElementById("menu-button");
  var menu = document.getElementById("menu");
  function onScrollState() { header.classList.toggle("scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScrollState, { passive: true });
  onScrollState();
  function closeMenu() {
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.classList.remove("open");
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    menu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.classList.toggle("open", open);
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  });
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

  /* ---------- notes slider (auto + arrows + dots) ---------- */
  var notes = Array.prototype.slice.call(document.querySelectorAll(".note"));
  var dotsWrap = document.getElementById("note-dots");
  var ni = 0, noteTimer = null;
  notes.forEach(function (_, i) {
    var d = document.createElement("button");
    d.className = "notes__dot" + (i === 0 ? " is-active" : "");
    d.setAttribute("aria-label", "Note " + (i + 1));
    d.addEventListener("click", function () { showNote(i); restartNotes(); });
    dotsWrap.appendChild(d);
  });
  var dots = Array.prototype.slice.call(dotsWrap.children);
  function showNote(n) {
    ni = (n + notes.length) % notes.length;
    notes.forEach(function (el, i) { el.classList.toggle("is-active", i === ni); });
    dots.forEach(function (el, i) { el.classList.toggle("is-active", i === ni); });
  }
  function restartNotes() {
    if (noteTimer) clearInterval(noteTimer);
    noteTimer = setInterval(function () { showNote(ni + 1); }, 5500);
  }
  document.getElementById("note-prev").addEventListener("click", function () { showNote(ni - 1); restartNotes(); });
  document.getElementById("note-next").addEventListener("click", function () { showNote(ni + 1); restartNotes(); });
  restartNotes();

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

  /* ---------- info carousel 01/07 (Fitosauna) ---------- */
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

  /* ---------- accordion (Fitosauna) ---------- */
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

  /* ---------- GSAP motion system ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });

    // scroll progress bar
    gsap.to("#progress", { scaleX: 1, ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 } });

    // hero entrance timeline
    gsap.set(".hero__title .line", { yPercent: 115 });
    gsap.set("[data-hero]", { y: 34, autoAlpha: 0 });
    gsap.set(".hero__img", { clipPath: "inset(0 0 100% 0 round 2rem)" });
    gsap.set(".hero__img img", { scale: 1.25 });
    var tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.15 });
    tl.to(".hero__title .line", { yPercent: 0, duration: 1.15, stagger: 0.13 })
      .to(".hero__img", { clipPath: "inset(0 0 0% 0 round 2rem)", duration: 1.25, ease: "power4.out" }, 0.1)
      .to(".hero__img img", { scale: 1, duration: 1.6, ease: "power3.out" }, 0.1)
      .to("[data-hero]", { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09 }, 0.45);

    // section reveals — the section-to-section transition feel
    gsap.utils.toArray("[data-reveal]").forEach(function (el) {
      gsap.fromTo(el, { y: 46, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.05, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    gsap.utils.toArray("[data-reveal-group]").forEach(function (group) {
      gsap.fromTo(group.children, { y: 52, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.95, ease: "power3.out", stagger: 0.09,
        scrollTrigger: { trigger: group, start: "top 86%" } });
    });

    // image parallax everywhere
    gsap.utils.toArray(".parallax-img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Fitosauna pinned text block: statements crossfade + bg parallax
    var tbLines = document.querySelectorAll(".tb-line");
    ScrollTrigger.create({
      trigger: ".text-blocks", start: "top top", end: "bottom bottom",
      onUpdate: function (self) {
        var idx = Math.min(tbLines.length - 1, Math.floor(self.progress * tbLines.length));
        tbLines.forEach(function (l, i) { l.classList.toggle("is-active", i === idx); });
      }
    });
    gsap.fromTo("#tb-bg", { yPercent: -5 }, { yPercent: 5, ease: "none",
      scrollTrigger: { trigger: ".text-blocks", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo("#vb-bg", { yPercent: -6 }, { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".video-block", start: "top bottom", end: "bottom top", scrub: true } });

    // counters
    gsap.utils.toArray("[data-count]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () {
          gsap.to(obj, { v: target, duration: 1.6, ease: "power2.out",
            onUpdate: function () { el.textContent = Math.round(obj.v); } });
        }
      });
    });

    // magnetic buttons (fine pointers only)
    if (window.matchMedia("(pointer:fine)").matches) {
      document.querySelectorAll(".magnetic").forEach(function (btn) {
        btn.addEventListener("mousemove", function (e) {
          var r = btn.getBoundingClientRect();
          gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.4, ease: "power3.out" });
        });
        btn.addEventListener("mouseleave", function () {
          gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
        });
      });
    }
  }
})();
