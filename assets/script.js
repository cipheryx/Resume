// Theme toggle, CVE scroll reveals, and the cert lightbox.
(function () {
  "use strict";

  const root = document.documentElement;
  const body = document.body;

  // ── Theme ─────────────────────────────────────────
  const stored = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  root.dataset.theme = stored || (prefersLight ? "light" : "dark");

  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      body.classList.add("theme-switching");
      setTimeout(() => {
        root.dataset.theme = next;
        localStorage.setItem("theme", next);
        requestAnimationFrame(() => body.classList.remove("theme-switching"));
      }, 150);
    });
  }

  // ── CVE records reveal on scroll ──────────────────
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".cve").forEach((cve) => io.observe(cve));
  } else {
    document.querySelectorAll(".cve").forEach((cve) => cve.classList.add("in-view"));
  }

  // ── Lightbox ──────────────────────────────────────
  const lightbox = document.getElementById("lightbox");
  const lbImg = lightbox && lightbox.querySelector(".lightbox-img");
  const lbCap = lightbox && lightbox.querySelector(".lightbox-cap");
  const lbClose = lightbox && lightbox.querySelector(".lightbox-close");

  let lastFocus = null;

  function openLightbox(src, caption) {
    if (!lightbox || !lbImg) return;
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = caption || "";
    lbCap.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => lbClose && lbClose.focus());
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lbImg.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.querySelectorAll("[data-cert]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.preventDefault();
      openLightbox(el.dataset.cert, el.dataset.caption || "");
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox) closeLightbox();
    });
    lbClose && lbClose.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }
})();
