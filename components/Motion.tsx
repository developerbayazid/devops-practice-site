"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Page-wide scroll animations. Everything here runs only when the visitor
// has not asked for reduced motion; otherwise the page stays still.
export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Sections and cards fade up as they come into view, in small groups.
      gsap.set(".gsap-in", { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch(".gsap-in", {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.08,
            overwrite: true,
          }),
      });

      // Numbers in the hero count up.
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const to = Number(el.dataset.to ?? 0);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: to,
          duration: 1.4,
          delay: 0.4,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v));
          },
        });
      });

      // The roadmap line fills as you scroll through it.
      gsap.fromTo(
        ".roadmap-fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".roadmap",
            start: "top 70%",
            end: "bottom 60%",
            scrub: 0.6,
          },
        },
      );

      // The 3D scene drifts up a little and fades as the hero scrolls away.
      gsap.to(".hero-scene-wrap", {
        yPercent: -12,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  });

  return null;
}
