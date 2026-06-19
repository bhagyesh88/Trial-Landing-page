const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav__toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const mobileLinks = mobileMenu.querySelectorAll("a");

toggle.addEventListener("click", () => {
  const isOpen = mobileMenu.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", isOpen);
  mobileMenu.hidden = !isOpen;
});

mobileLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("is-open");
    mobileMenu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  });
});

const revealElements = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

revealElements.forEach((el) => observer.observe(el));

let lastScroll = 0;
window.addEventListener(
  "scroll",
  () => {
    const currentScroll = window.scrollY;
    if (currentScroll > 80) {
      header.style.borderBottomColor = "rgba(255, 255, 255, 0.1)";
    } else {
      header.style.borderBottomColor = "";
    }
    lastScroll = currentScroll;
  },
  { passive: true }
);

const carousel = document.querySelector(".testimonial-carousel");
if (carousel) {
  const viewport = carousel.querySelector(".testimonial-carousel__viewport");
  const track = carousel.querySelector(".testimonial-carousel__track");
  const slides = [...carousel.querySelectorAll(".testimonial-carousel__slide")];
  const prevBtn = carousel.querySelector(".carousel-btn--prev");
  const nextBtn = carousel.querySelector(".carousel-btn--next");
  const dotsContainer = carousel.querySelector(".carousel-dots");
  const gap = 16;
  const slideRatio = 1;
  let currentIndex = 0;
  let autoplayTimer = null;
  const autoplayDelay = 6000;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot" + (index === 0 ? " is-active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show testimonial ${index + 1} of ${slides.length}`);
    dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
    dot.addEventListener("click", () => goTo(index));
    dotsContainer.appendChild(dot);
  });

  const dots = [...dotsContainer.querySelectorAll(".carousel-dot")];

  function getSlideWidth() {
    return Math.round(viewport.offsetWidth * slideRatio);
  }

  function setSlideSizes() {
    const width = getSlideWidth();
    slides.forEach((slide) => {
      slide.style.width = `${width}px`;
      slide.style.flexBasis = `${width}px`;
    });
  }

  function goTo(index, animate = true) {
    currentIndex = (index + slides.length) % slides.length;

    if (!animate || prefersReducedMotion) {
      track.style.transition = "none";
    }

    const slideWidth = getSlideWidth();
    const offset = currentIndex * (slideWidth + gap);
    const translateX = offset - (viewport.offsetWidth - slideWidth) / 2;
    track.style.transform = `translateX(-${translateX}px)`;

    if (!animate || prefersReducedMotion) {
      track.offsetHeight;
      track.style.transition = "";
    }

    slides.forEach((slide, i) => {
      const isActive = i === currentIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex - 1);
  }

  function startAutoplay() {
    if (prefersReducedMotion) return;
    stopAutoplay();
    autoplayTimer = setInterval(next, autoplayDelay);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function refreshCarousel() {
    setSlideSizes();
    goTo(currentIndex, false);
  }

  prevBtn.addEventListener("click", () => {
    prev();
    startAutoplay();
  });

  nextBtn.addEventListener("click", () => {
    next();
    startAutoplay();
  });

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", startAutoplay);

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
      startAutoplay();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
      startAutoplay();
    }
  });

  slides.forEach((slide, i) => {
    if (i !== 0) slide.setAttribute("aria-hidden", "true");
  });

  refreshCarousel();
  window.addEventListener("resize", refreshCarousel);
  startAutoplay();
}
