/* Stay Well — own code. Lenis smooth scroll + canvas line-draw hero + GSAP reveals. */
(function () {
  "use strict";

  /* ---------- Lenis ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        document.body.classList.remove("menu-open");
        if (lenis) lenis.scrollTo(id, { offset: 0, duration: 1.6 });
        else document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ---------- menu ---------- */
  var burger = document.getElementById("burger");
  burger.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
    document.getElementById("menu").setAttribute("aria-hidden", !open);
  });

  /* ---------- canvas: deep-green world + scroll-drawn flowing lines ---------- */
  var canvas = document.getElementById("bg-canvas"), ctx = canvas.getContext("2d");
  var W, H, DPR;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size(); window.addEventListener("resize", size);

  // Contour "landscape" lines — drawn progressively with hero scroll (like the reference stroke draw)
  var LINES = 26;
  function drawLines(progress, t) {
    ctx.clearRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#002c1c"); g.addColorStop(0.55, "#003c26"); g.addColorStop(1, "#002c1c");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    for (var i = 0; i < LINES; i++) {
      var frac = i / (LINES - 1);
      var baseY = H * (0.16 + frac * 0.78);
      var local = Math.max(0, Math.min(1, progress * 1.35 - frac * 0.35)); // lines draw in sequence
      if (local <= 0) continue;
      var amp = 14 + frac * 46;
      ctx.beginPath();
      var steps = 90, upto = Math.floor(steps * local);
      for (var s = 0; s <= upto; s++) {
        var x = (s / steps) * (W + 40) - 20;
        var wave = Math.sin(s * 0.16 + frac * 5.2 + t * 0.00035) * amp * 0.06 * 10 * 0.1
                 + Math.sin(s * 0.045 + frac * 9.0 - t * 0.00022) * amp * 0.55;
        var y = baseY + wave + Math.sin(frac * Math.PI) * -18;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      var alpha = 0.05 + frac * 0.16;
      ctx.strokeStyle = i % 6 === 0 ? "rgba(201,174,130," + (alpha + 0.10) + ")" : "rgba(243,229,222," + alpha + ")";
      ctx.lineWidth = i % 6 === 0 ? 1.3 : 1;
      ctx.stroke();
    }
    // One bright "thread" — the line being woven
    var ty = H * 0.52 + Math.sin(t * 0.0004) * 16;
    ctx.beginPath();
    for (var s2 = 0; s2 <= 100; s2++) {
      var x2 = (s2 / 100) * W;
      var y2 = ty + Math.sin(s2 * 0.11 + t * 0.0005) * 22 + Math.sin(s2 * 0.03 - t * 0.0003) * 30;
      var drawTo = progress * 1.15;
      if (s2 / 100 > drawTo) break;
      if (s2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
    }
    ctx.strokeStyle = "rgba(243,229,222,0.55)"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  function loop(t) {
    var progress = Math.min(1, window.scrollY / (window.innerHeight * 1.05));
    drawLines(progress, t || 0);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- header + sections-nav colour switching ---------- */
  var header = document.getElementById("header");
  var secNav = document.querySelector(".sections-nav");
  var darkSections = ["mv", "philosophy", "introduction"];
  function onScrollColour() {
    var probe = window.scrollY + window.innerHeight * 0.35;
    var current = "mv";
    document.querySelectorAll("section[id]").forEach(function (s) {
      if (s.offsetTop <= probe) current = s.id;
    });
    var dark = darkSections.indexOf(current) !== -1;
    header.classList.toggle("on-blush", !dark);
    secNav.classList.toggle("on-blush", !dark);
    secNav.querySelectorAll("a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-sec") === current);
    });
  }
  window.addEventListener("scroll", onScrollColour, { passive: true });
  onScrollColour();

  /* ---------- copy phone ---------- */
  var copyBtn = document.getElementById("copy-phone");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText("+16478915272").then(function () {
        copyBtn.querySelector(".copy-state").textContent = "Copied";
        setTimeout(function () { copyBtn.querySelector(".copy-state").textContent = "Copy"; }, 2000);
      });
    });
  }

  /* ---------- contact form -> WhatsApp (general enquiry only) ---------- */
  document.getElementById("contact-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(e.target);
    var msg = "Hello Stay Well Physiotherapy, my name is " + (f.get("name") || "") + ". " + (f.get("message") || "") + " (Contact: " + (f.get("contact") || "") + ")";
    window.open("https://wa.me/16478915272?text=" + encodeURIComponent(msg), "_blank");
  });

  /* ---------- GSAP reveals + parallax + process pin ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);

    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
    gsap.utils.toArray(".reveal-img").forEach(function (el) {
      gsap.to(el, {
        clipPath: "inset(0px 0px 0px 0px)", opacity: 1, duration: 0.9, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 85%" }
      });
      var img = el.querySelector("img");
      if (img) gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    // Philosophy lines drift up gently as you scroll (parallax feel of the reference)
    gsap.to(".philosophy__contents", {
      yPercent: -14, ease: "none",
      scrollTrigger: { trigger: ".philosophy", start: "top bottom", end: "bottom top", scrub: true }
    });
    // Process: service list activates one by one while pinned
    var items = gsap.utils.toArray(".process__list li");
    ScrollTrigger.create({
      trigger: ".process", start: "top top", end: "bottom bottom",
      onUpdate: function (self) {
        var idx = Math.min(items.length - 1, Math.floor(self.progress * items.length));
        items.forEach(function (li, i) { li.classList.toggle("active", i === idx); });
      }
    });
  } else {
    document.querySelectorAll(".reveal,.reveal-img").forEach(function (el) {
      el.style.opacity = 1; el.style.transform = "none"; el.style.clipPath = "none";
    });
  }
})();
