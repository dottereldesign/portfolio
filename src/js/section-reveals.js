const workSection = document.querySelector("#work[data-section-reveal]");

if (workSection) {
  const workHeading = workSection.querySelector(".work-heading");

  workSection.classList.add("work--reveal-ready");

  if ("IntersectionObserver" in window) {
    const revealWorkHeading = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      workSection.classList.add("is-visible");
      revealWorkHeading.disconnect();
    }, { threshold: 0.3, rootMargin: "0px 0px -8% 0px" });

    if (workHeading) revealWorkHeading.observe(workHeading);
  } else {
    workSection.classList.add("is-visible");
  }
}

const study = document.querySelector("[data-study-reveal]");

if (study) {
  const bounds = study.getBoundingClientRect();
  const visibleHeight = Math.max(0, Math.min(window.innerHeight, bounds.bottom) - Math.max(0, bounds.top));
  const isVisibleOnLoad = window.scrollY < 10 && visibleHeight >= bounds.height * 0.25;

  if (isVisibleOnLoad) study.classList.add("hero__study--initial-reveal");
  study.classList.add("hero__study--reveal-ready");

  const revealStudy = () => study.classList.add("is-visible");

  if ("IntersectionObserver" in window) {
    const studyVisibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      revealStudy();
      studyVisibility.disconnect();
    }, { threshold: 0.2, rootMargin: "0px 0px -4% 0px" });

    window.requestAnimationFrame(() => studyVisibility.observe(study));
  } else {
    revealStudy();
  }
}
