/* Stay Well — own code v2. Lenis + canvas thread scene + GSAP reveals + process scrub. */
(function () {
  "use strict";

  /* ---------- Lenis smooth scroll ---------- */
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
        closeMenu();
        if (lenis) lenis.scrollTo(id, { duration: 1.6 });
        else document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ---------- overlay menu ---------- */
  var header = document.getElementById("header");
  var menuBtn = document.getElementById("menu-button");
  function closeMenu() {
    header.removeAttribute("data-menu");
    menuBtn.setAttribute("aria-expanded", "false");
    document.getElementById("menu").setAttribute("aria-hidden", "true");
  }
  menuBtn.addEventListener("click", function () {
    var open = header.getAttribute("data-menu") === "open";
    if (open) closeMenu();
    else {
      header.setAttribute("data-menu", "open");
      menuBtn.setAttribute("aria-expanded", "true");
      document.getElementById("menu").setAttribute("aria-hidden", "false");
    }
  });

  /* ---------- canvas: deep-green world + scroll-drawn thread loops ---------- */
  var canvas = document.getElementById("bg-canvas"), ctx = canvas.getContext("2d");
  var W, H, DPR;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size(); window.addEventListener("resize", size);

  var THREADS = [
    { cx: 0.50, cy: 0.15, rx: 0.040, ry: 0.055, a: 1, b: 2, ph: 0.4 },
    { cx: 0.045, cy: 0.50, rx: 0.032, ry: 0.115, a: 1, b: 3, ph: 1.7 },
    { cx: 0.90, cy: 0.72, rx: 0.055, ry: 0.080, a: 2, b: 3, ph: 3.1 },
    { cx: 0.22, cy: 0.85, rx: 0.075, ry: 0.045, a: 1, b: 2, ph: 5.0 },
    { cx: 0.72, cy: 0.32, rx: 0.036, ry: 0.065, a: 3, b: 2, ph: 2.3 },
    { cx: 0.96, cy: 0.20, rx: 0.028, ry: 0.070, a: 1, b: 3, ph: 4.2 }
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
      var local = Math.max(0, Math.min(1, 0.38 + progress * 1.1 - i * 0.07));
      var steps = 140, upto = Math.floor(steps * local);
      if (upto < 2) return;
      ctx.beginPath();
      for (var s = 0; s <= upto; s++) {
        var p = threadPoint(th, s / steps, t);
        if (s === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = "rgba(226,240,228,0.34)"; ctx.lineWidth = 1; ctx.stroke();
      [0, 0.25, 0.5, 0.75, local].forEach(function (u) {
        if (u > local) return;
        var p = threadPoint(th, u, t);
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.1, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill();
      });
    });
  }
  function loop(t) {
    var vh = window.innerHeight;
    var progress = Math.min(1, window.scrollY / (vh * 1.05));
    drawLines(progress, t || 0);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- header + sections-nav colour / visibility ---------- */
  var secNav = document.getElementById("sections-nav");
  var processWhite = false;
  var whiteZones = Array.prototype.slice.call(document.querySelectorAll("[data-header='white']"));
  var allSections = Array.prototype.slice.call(document.querySelectorAll("section[id]"));
  function onScrollColour() {
    var probe = window.scrollY + window.innerHeight * 0.35;
    var white = processWhite;
    whiteZones.forEach(function (el) {
      var top = el.getBoundingClientRect().top + window.scrollY;
      if (probe >= top && probe <= top + el.offsetHeight) white = true;
    });
    header.setAttribute("data-color", white ? "white" : "green");
    secNav.setAttribute("data-color", white ? "white" : "green");
    secNav.setAttribute("data-visible", window.scrollY > window.innerHeight * 0.7 ? "true" : "false");
    var current = "";
    allSections.forEach(function (s) {
      var top = s.getBoundingClientRect().top + window.scrollY;
      if (probe >= top) current = s.id;
    });
    if (current === "how-we-work") current = "process";
    secNav.querySelectorAll("a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-sec") === current);
    });
  }
  window.addEventListener("scroll", onScrollColour, { passive: true });
  onScrollColour();

  /* sections toggle */
  var secToggle = document.getElementById("sections-toggle");
  secToggle.addEventListener("click", function () {
    var open = secNav.getAttribute("data-open") === "true";
    secNav.setAttribute("data-open", open ? "false" : "true");
    secToggle.setAttribute("aria-expanded", open ? "false" : "true");
  });
  secNav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { secNav.setAttribute("data-open", "false"); });
  });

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
    var status = document.getElementById("contact-status");
    status.className = "contact__status success";
    status.innerHTML = "<span>Thank you, " + (f.get("name") || "") + ".</span>Your enquiry is ready — we are opening WhatsApp so you can send it to the clinic.<span class='note' style='display:block;margin-top:8rem;font-size:11rem'>If WhatsApp does not open, call or text +1 647 891 5272.</span>";
    var msg = "Hello Stay Well Physiotherapy, my name is " + (f.get("name") || "") + ". " + (f.get("message") || "") + " (Contact: " + (f.get("contact") || "") + ")";
    window.open("https://wa.me/16478915272?text=" + encodeURIComponent(msg), "_blank");
  });

  /* ---------- GSAP: reveals, parallax, process scrub ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });

    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    gsap.utils.toArray(".reveal-img").forEach(function (el) {
      gsap.to(el, { clipPath: "inset(0px 0px 0px 0px)", opacity: 1, duration: 0.9, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 85%" } });
      var img = el.querySelector("img");
      if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    // collective hero + document bg + footer water parallax
    [["#collective-hero-img", ".collective__hero"], ["#document-bg-img", ".document"], ["#footer-water", ".footer__video"]].forEach(function (pair) {
      var img = document.querySelector(pair[0]);
      if (img) gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none",
        scrollTrigger: { trigger: pair[1], start: "top bottom", end: "bottom top", scrub: true } });
    });
    // philosophy copy drifts gently (reference parallax feel)
    gsap.to(".philosophy__contents", { yPercent: -12, ease: "none",
      scrollTrigger: { trigger: ".philosophy", start: "top bottom", end: "bottom top", scrub: true } });

    // PROCESS — pinned: window expands to full-bleed media, before fades, after sweeps in
    var media = document.getElementById("process-media");
    var after = document.getElementById("process-after");
    ScrollTrigger.create({
      trigger: ".process", start: "top top", end: "bottom bottom",
      onLeave: function () { if (processWhite) { processWhite = false; onScrollColour(); } },
      onLeaveBack: function () { if (processWhite) { processWhite = false; onScrollColour(); } },
      onUpdate: function (self) {
        var p = self.progress;
        var ex = Math.max(0, Math.min(1, (p - 0.12) / 0.45));      // expansion phase
        var top = 50 - ex * 50, side = 44 - ex * 44, bot = 50 - ex * 50;
        media.style.clipPath = "inset(" + top + "% " + side + "% " + bot + "% " + side + "%)";
        var before = document.querySelector(".process__before");
        before.style.opacity = 1 - Math.max(0, Math.min(1, (p - 0.3) / 0.3));
        var aIn = Math.max(0, Math.min(1, (p - 0.62) / 0.25));     // after layer
        after.style.opacity = aIn;
        after.style.visibility = aIn > 0 ? "visible" : "hidden";
        after.style.transform = "translateY(" + (1 - aIn) * 30 + "px)";
        var pw = p > 0.5;
        if (pw !== processWhite) { processWhite = pw; onScrollColour(); }
      }
    });
  } else {
    document.querySelectorAll(".reveal,.reveal-img").forEach(function (el) {
      el.style.opacity = 1; el.style.transform = "none"; el.style.clipPath = "none";
    });
    document.getElementById("process-media").style.clipPath = "inset(0%)";
    document.getElementById("process-after").style.opacity = 1;
    document.getElementById("process-after").style.visibility = "visible";
  }
})();
