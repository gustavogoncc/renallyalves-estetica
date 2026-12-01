const motionScenes = document.querySelectorAll("[data-tilt]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (motionScenes.length && !motionPreference.matches && finePointer.matches) {
  motionScenes.forEach((motionScene) => {
    let frame = 0;

    motionScene.addEventListener("pointermove", (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = motionScene.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        motionScene.style.setProperty("--tilt-x", `${-y * 7}deg`);
        motionScene.style.setProperty("--tilt-y", `${x * 9}deg`);
        frame = 0;
      });
    });

    motionScene.addEventListener("pointerleave", () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      motionScene.style.setProperty("--tilt-x", "0deg");
      motionScene.style.setProperty("--tilt-y", "0deg");
    });
  });
}
