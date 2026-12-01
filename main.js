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

  // Thread-like cursive loops with node dots — drawn progressively with hero scroll,
  // matching the reference WebGL stroke scene (thin pale threads, loops, dots at nodes)
  var THREADS = [
    { cx: 0.50, cy: 0.16, rx: 0.055, ry: 0.075, a: 1, b: 2, ph: 0.4 },
    { cx: 0.035, cy: 0.52, rx: 0.045, ry: 0.16, a: 1, b: 3, ph: 1.7 },
    { cx: 0.88, cy: 0.74, rx: 0.075, ry: 0.11, a: 2, b: 3, ph: 3.1 },
    { cx: 0.24, cy: 0.84, rx: 0.10, ry: 0.06, a: 1, b: 2, ph: 5.0 },
    { cx: 0.70, cy: 0.34, rx: 0.05, ry: 0.09, a: 3, b: 2, ph: 2.3 },
    { cx: 0.97, cy: 0.22, rx: 0.04, ry: 0.10, a: 1, b: 3, ph: 4.2 }
  ];
  function threadPoint(th, u, t) {
    var ang = u * Math.PI * 2;
    var drift = t * 0.00006;
    var x = th.cx * W + Math.sin(ang * th.a + th.ph + drift) * th.rx * W + Math.sin(ang * 3 + th.ph) * th.rx * W * 0.32;
    var y = th.cy * H + Math.sin(ang * th.b + th.ph * 1.3 + drift) * th.ry * H;
    return [x, y];
  }
  function drawLines(progress, t) {
    ctx.clearRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#002c1c"); g.addColorStop(0.55, "#003c26"); g.addColorStop(1, "#002c1c");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    THREADS.forEach(function (th, i) {
      var local = Math.max(0, Math.min(1, 0.38 + progress * 1.1 - i * 0.07)); // threads already partly woven on first screen, complete as you scroll
      var steps = 140, upto = Math.floor(steps * local);
      if (upto < 2) return;
      ctx.beginPath();
      for (var s = 0; s <= upto; s++) {
        var p = threadPoint(th, s / steps, t);
        if (s === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = "rgba(226,240,228,0.5)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      // node dots at start, loop crossings and the drawing tip
      [0, 0.25, 0.5, 0.75, local].forEach(function (u) {
        if (u > local) return;
        var p = threadPoint(th, u, t);
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.1, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill();
      });
    });
    // The long diagonal thread rising toward the title
    ctx.beginPath();
    var diag = Math.max(0, Math.min(1, progress * 1.2));
    for (var s2 = 0; s2 <= 100 * diag; s2++) {
      var u2 = s2 / 100;
      var x2 = W * (0.06 + u2 * 0.42);
      var y2 = H * (0.94 - u2 * 0.62) + Math.sin(u2 * 9 + t * 0.0004) * 14;
      if (s2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
    }
    ctx.strokeStyle = "rgba(226,240,228,0.4)"; ctx.lineWidth = 1.1; ctx.stroke();
  }
  var heroPhoto = document.querySelector(".mv__photo");
  var heroFade = document.querySelectorAll(".mv__contents,.mv__wordmark,.mv__symbol");
  function loop(t) {
    var vh = window.innerHeight;
    var progress = Math.min(1, window.scrollY / (vh * 1.05));
    drawLines(progress, t || 0);
    // Reference behaviour: pinned hero dissolves into bright nature photo, title fades out
    var dissolve = Math.max(0, Math.min(1, (window.scrollY - vh * 0.45) / (vh * 0.55)));
    if (heroPhoto) heroPhoto.style.opacity = dissolve * 0.92;
    heroFade.forEach(function (el) { if (el) el.style.opacity = 1 - dissolve; });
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
