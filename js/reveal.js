const revealTargets = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");

  document.querySelectorAll(".reveal-stagger").forEach((group) => {
    [...group.children]
      .filter((target) => target.hasAttribute("data-reveal"))
      .forEach((target, index) => {
        target.style.setProperty("--reveal-delay", `${Math.min(index * 85, 425)}ms`);
      });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });

  revealTargets.forEach((target) => revealObserver.observe(target));
}
