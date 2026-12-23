"use client";

import { useEffect } from "react";

/** Progressive enhancement: sections remain visible without JS or when motion is reduced. */
export function AtelierMotion() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section:not(.luxury-hero)"));
    if (!sections.length) return;
    root.classList.add("atelier-motion-ready");

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("atelier-in-view");
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      root.classList.remove("atelier-motion-ready");
    };
  }, []);

  return null;
}
