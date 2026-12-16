(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const progress = document.querySelector(".progress");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
      toggle.querySelector("span").textContent = open ? "－" : "＋";
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.querySelector("span").textContent = "＋";
    }));
  }

  let scrollQueued = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateScroll);
      scrollQueued = true;
    }
  }, { passive: true });
  updateScroll();

  const revealItems = document.querySelectorAll(".reveal, .project, .approach-grid article, .stack-grid > div");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  if (window.gsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray(".project-visual").forEach((visual) => {
      gsap.fromTo(visual, { clipPath: "inset(8% 5% 8% 5%)" }, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1,
        ease: "power2.out",
        scrollTrigger: { trigger: visual, start: "top 82%", once: true }
      });
    });
    gsap.utils.toArray(".section-heading, .about-left, .contact-section h2").forEach((item) => {
      gsap.from(item, {
        y: 32, opacity: 0, duration: .85, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 88%", once: true }
      });
    });
  }

  // Keep the decorative motion subtle and disable it on touch/reduced-motion devices.
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".button, .project-links a, .contact-email").forEach(link => {
      link.addEventListener("pointerenter", () => link.classList.add("is-hovered"));
      link.addEventListener("pointerleave", () => link.classList.remove("is-hovered"));
    });
  }
})();
