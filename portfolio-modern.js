(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("pf-pending");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -24px 0px" });

  for (const heading of document.querySelectorAll("main > .section .section-title-wrap")) {
    if (heading.getBoundingClientRect().top < innerHeight) continue;
    heading.classList.add("pf-animate", "pf-pending");
    observer.observe(heading);
  }
})();
(() => {
  const carousel = document.querySelector("[data-pf-carousel]");
  if (!carousel) return;

  const viewport = carousel.querySelector(".pf-gallery-window");
  const tiles = Array.from(carousel.querySelectorAll(".pf-tile"));
  const controls = carousel.querySelector(".pf-gallery-controls");
  const toggle = controls.querySelector("[data-pf-toggle]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !motion.matches;
  let pointerInside = false;
  let visible = false;

  function move(direction) {
    const current = viewport.scrollLeft;
    const max = viewport.scrollWidth - viewport.clientWidth;
    const edge = viewport.getBoundingClientRect().left;
    const stops = tiles.map(tile => Math.min(max, current + tile.getBoundingClientRect().left - edge));
    const next = direction > 0
      ? stops.find(offset => offset > current + 3) ?? 0
      : stops.findLast(offset => offset < current - 3) ?? max;
    viewport.scrollTo({ left: next, behavior: motion.matches ? "instant" : "smooth" });
  }

  function updateToggle() {
    toggle.textContent = playing ? "Пауза" : "Пуск";
    toggle.setAttribute("aria-label", playing ? "Остановить автопрокрутку" : "Включить автопрокрутку");
  }

  controls.hidden = false;
  updateToggle();
  controls.querySelector("[data-pf-prev]").addEventListener("click", () => move(-1));
  controls.querySelector("[data-pf-next]").addEventListener("click", () => move(1));
  toggle.addEventListener("click", () => {
    playing = !playing;
    updateToggle();
  });
  carousel.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") pointerInside = true; });
  carousel.addEventListener("pointerleave", () => { pointerInside = false; });
  carousel.addEventListener("focusin", event => {
    if (viewport.contains(event.target) && playing) {
      playing = false;
      updateToggle();
    }
  });
  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" && playing) {
      playing = false;
      updateToggle();
    }
  });
  motion.addEventListener("change", event => {
    if (event.matches) {
      playing = false;
      updateToggle();
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(viewport);
  } else {
    visible = true;
  }
  setInterval(() => {
    if (playing && visible && !pointerInside && !document.hidden) move(1);
  }, 4200);
})();
