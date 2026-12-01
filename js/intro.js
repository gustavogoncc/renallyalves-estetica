const brandIntro = document.querySelector(".brand-intro");
const heroRevealTargets = document.querySelectorAll("[data-intro-hero]");
const particleCanvas = document.querySelector(".brand-intro__particles");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (brandIntro && heroRevealTargets.length && !reducedMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("intro-motion-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-intro-visible");
      entry.target.querySelectorAll(".hero__content, .hero__visual").forEach((element) => {
        element.classList.add("is-intro-visible");
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  heroRevealTargets.forEach((target) => revealObserver.observe(target));

  let scrollProgress = 0;
  let scrollFrame = 0;
  const updateIntro = () => {
    const bounds = brandIntro.getBoundingClientRect();
    const travel = Math.max(1, bounds.height * 0.9);
    scrollProgress = Math.max(0, Math.min(1, -bounds.top / travel));
    brandIntro.style.setProperty("--intro-opacity", String(1 - scrollProgress));
    brandIntro.style.setProperty("--intro-y", `${-scrollProgress * 52}px`);
    brandIntro.style.setProperty("--intro-scale", String(1 + scrollProgress * 0.035));
    scrollFrame = 0;
  };
  const queueIntroUpdate = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(updateIntro);
  };

  window.addEventListener("scroll", queueIntroUpdate, { passive: true });
  window.addEventListener("resize", queueIntroUpdate, { passive: true });
  updateIntro();

  if (particleCanvas) {
    const context = particleCanvas.getContext("2d", { alpha: true });
    if (context && "Path2D" in window) {
      const symbolPath = new Path2D("M4.170 0.000L33.820 0.000Q42.613 0 49.783 2.491Q56.700 4.893 61.658 9.439Q66.440 13.823 68.938 19.756Q71.350 25.483 71.350 31.970Q71.350 38.467 68.923 44.081Q66.414 49.884 61.586 54.109Q56.643 58.436 49.709 60.700Q47.076 61.559 44.213 62.100C66.935 69.990 83.480 91.386 85.710 118.150C55.540 115.487 32.159 94.121 26.987 63.020L8.340 63.020L8.340 111.660Q8.340 112.489 8.022 113.256Q7.705 114.022 7.119 114.609Q6.532 115.195 5.766 115.513Q4.999 115.830 4.170 115.830Q3.340 115.830 2.574 115.513Q1.808 115.195 1.221 114.609Q0.635 114.022 0.317 113.256Q0 112.489 0 111.660L0 4.170Q0 3.341 0.317 2.574Q0.635 1.808 1.221 1.221Q1.808 0.635 2.574 0.317Q3.340 0 4.170 0ZM8.340 54.680L33.820 54.680Q41.275 54.680 47.121 52.771Q52.433 51.037 56.094 47.833Q59.505 44.847 61.267 40.772Q63.010 36.741 63.010 31.970Q63.010 27.168 61.252 22.992Q59.461 18.739 56.022 15.586Q52.335 12.206 47.047 10.369Q41.206 8.340 33.820 8.340L8.340 8.340L8.340 54.680ZM58.764 88.568Q45.748 75.552 34.591 66.255Q34.407 66.101 34.178 66.030Q33.949 65.959 33.711 65.980Q33.472 66.002 33.260 66.113Q33.048 66.225 32.895 66.409Q32.819 66.500 32.762 66.604Q32.705 66.708 32.670 66.822Q32.635 66.935 32.622 67.053Q32.610 67.171 32.620 67.289Q32.631 67.407 32.665 67.521Q32.698 67.635 32.753 67.740Q32.809 67.845 32.883 67.937Q32.958 68.029 33.049 68.105Q44.122 77.333 57.061 90.272Q65.348 98.559 78.350 112.482Q78.513 112.657 78.731 112.756Q78.949 112.856 79.189 112.864Q79.428 112.872 79.653 112.788Q79.877 112.704 80.052 112.540Q80.139 112.459 80.208 112.363Q80.277 112.267 80.326 112.159Q80.375 112.051 80.403 111.935Q80.430 111.820 80.434 111.701Q80.438 111.583 80.419 111.466Q80.399 111.348 80.358 111.237Q80.316 111.126 80.254 111.025Q80.191 110.925 80.110 110.838Q67.082 96.886 58.764 88.568Z");
      const sampleContext = document.createElement("canvas").getContext("2d");
      const width = () => brandIntro.getBoundingClientRect().width;
      const height = () => brandIntro.getBoundingClientRect().height;
      const count = window.innerWidth < 600 ? 190 : 360;
      const targetPoints = [];
      for (let attempt = 0; attempt < count * 24 && targetPoints.length < count; attempt += 1) {
        const x = Math.random() * 86;
        const y = Math.random() * 116;
        if (sampleContext.isPointInPath(symbolPath, x, y)) targetPoints.push({ x: x / 86 - 0.5, y: y / 116 - 0.5 });
      }
      while (targetPoints.length < count) targetPoints.push({ x: (Math.random() - 0.5) * 0.72, y: (Math.random() - 0.5) * 0.72 });

      const particles = Array.from({ length: count }, (_, index) => ({
        latitude: Math.acos(2 * Math.random() - 1),
        longitude: Math.random() * Math.PI * 2,
        target: targetPoints[index],
        scatter: Math.random(),
        tone: Math.random() > 0.84 ? "clay" : "olive",
        size: 0.75 + Math.random() * 1.5,
      }));

      let canvasWidth = 0;
      let canvasHeight = 0;
      let pixelRatio = 1;
      let animationFrame = 0;
      let lastFrame = 0;
      let isVisible = false;
      const smooth = (from, to, value) => {
        const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
        return t * t * (3 - 2 * t);
      };
      const resizeCanvas = () => {
        const rect = brandIntro.getBoundingClientRect();
        pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
        canvasWidth = rect.width;
        canvasHeight = rect.height;
        particleCanvas.width = Math.round(canvasWidth * pixelRatio);
        particleCanvas.height = Math.round(canvasHeight * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      };
      const drawParticles = (time) => {
        if (!isVisible) { animationFrame = 0; return; }
        if (time - lastFrame < 30) { animationFrame = requestAnimationFrame(drawParticles); return; }
        lastFrame = time;
        if (!canvasWidth || !canvasHeight) resizeCanvas();
        context.clearRect(0, 0, canvasWidth, canvasHeight);

        const form = smooth(0.12, 0.52, scrollProgress);
        const dissolve = smooth(0.68, 0.98, scrollProgress);
        const radius = Math.min(canvasWidth, canvasHeight) * (window.innerWidth < 600 ? 0.23 : 0.25);
        const centerX = canvasWidth * (window.innerWidth < 600 ? 0.72 : 0.73);
        const centerY = canvasHeight * 0.57;
        const spin = time * 0.00012 + scrollProgress * 0.85;
        const markHeight = radius * 1.62;
        const markWidth = markHeight * (86 / 116);

        particles.forEach((particle) => {
          const sinLatitude = Math.sin(particle.latitude);
          const sphereX = sinLatitude * Math.cos(particle.longitude + spin);
          const sphereY = Math.cos(particle.latitude);
          const sphereZ = sinLatitude * Math.sin(particle.longitude + spin);
          const perspective = 0.84 + (sphereZ + 1) * 0.08;
          const startX = centerX + sphereX * radius * perspective;
          const startY = centerY + sphereY * radius * perspective;
          const targetX = centerX + particle.target.x * markWidth;
          const targetY = centerY + particle.target.y * markHeight;
          const scatterX = (sphereX * 0.58 + particle.scatter - 0.5) * radius * 1.45 * dissolve;
          const scatterY = (sphereY * 0.5 + 0.5 - particle.scatter) * radius * 1.35 * dissolve;
          const x = startX * (1 - form) + targetX * form + scatterX;
          const y = startY * (1 - form) + targetY * form + scatterY;
          const alpha = (0.15 + (sphereZ + 1) * 0.09) * (1 - dissolve);
          const size = particle.size * (0.72 + (sphereZ + 1) * 0.22);
          context.beginPath();
          context.fillStyle = particle.tone === "clay"
            ? `rgba(176,138,116,${alpha * 0.72})`
            : `rgba(83,92,67,${alpha})`;
          context.arc(x, y, size, 0, Math.PI * 2);
          context.fill();
        });
        animationFrame = requestAnimationFrame(drawParticles);
      };
      const startParticles = () => {
        if (!animationFrame) animationFrame = requestAnimationFrame(drawParticles);
      };
      const particleObserver = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startParticles();
        else if (animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      }, { rootMargin: "80px 0px" });

      resizeCanvas();
      particleObserver.observe(brandIntro);
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }
  }
}
