(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const nav = document.querySelector("nav");
  const updateNav = () => nav && nav.classList.toggle("scrolled", window.scrollY > 28);
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  let lenis = null;
  if (!reduceMotion && window.Lenis && hasGsap) {
    lenis = new Lenis({
      duration: 1.12,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 0.86,
      touchMultiplier: 1.15,
      anchors: false
    });
    lenis.on("scroll", () => window.ScrollTrigger.update());
    window.gsap.ticker.add((time) => lenis.raf(time * 1000));
    window.gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, { offset: -82, duration: 1.05 });
      });
    });
  }

  if (!hasGsap) {
    document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  if (reduceMotion) {
    document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
    return;
  }

  // Cinematic but quick first impression: stagger the headline, then reveal context.
  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
  intro.fromTo("#h1 .wd i",
    { yPercent: 115, autoAlpha: 0 },
    { yPercent: 0, autoAlpha: 1, duration: 1.05, stagger: 0.075, clearProps: "transform,opacity,visibility" }
  );
  intro.fromTo(["#home .hero-mantra", "#home .sub", "#home .cta", "#home .meta"],
    { y: 24, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: .75, stagger: .12, clearProps: "transform,opacity,visibility" },
    "-=.5"
  );

  // Reveal each section as it enters view; keep motion short and readable.
  gsap.utils.toArray(".rv").forEach((el) => {
    gsap.fromTo(el, { y: 28, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: .8, ease: "power3.out",
      clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: el, start: "top 86%", once: true }
    });
  });
  gsap.utils.toArray(".proj, .cap, #why .stats > div, #journey .ev, #journey .ach li, #about .lm").forEach((el, i) => {
    gsap.fromTo(el, { y: 30, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: .75, delay: (i % 3) * .035,
      ease: "power3.out", clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  const arch = document.querySelector("#home > .arch");
  if (arch) {
    gsap.to(arch, {
      yPercent: -10, ease: "none",
      scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: .6 }
    });
  }

  // Keep ScrollTrigger in sync after fonts and responsive layouts settle.
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
