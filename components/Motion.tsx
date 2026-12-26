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
      // A bar under the nav shows how far down the page you are.
      gsap.to(".scroll-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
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
    });

    // Cards tilt toward the cursor. One delegated listener, so cards that
    // appear later (the topic filter re-renders them) tilt too.
    mm.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      () => {
        const cards = ".topic-card, .step, .learn-card";
        let current: HTMLElement | null = null;
        const flatten = () => {
          if (current) {
            gsap.to(current, { rotationX: 0, rotationY: 0, duration: 0.5, ease: "power3", overwrite: "auto" });
          }
          current = null;
        };
        const move = (e: PointerEvent) => {
          const card = (e.target as Element).closest<HTMLElement>(cards);
          if (card !== current) flatten();
          if (!card) return;
          current = card;
          const r = card.getBoundingClientRect();
          gsap.to(card, {
            rotationY: ((e.clientX - r.left) / r.width - 0.5) * 10,
            rotationX: (0.5 - (e.clientY - r.top) / r.height) * 10,
            transformPerspective: 700,
            duration: 0.3,
            ease: "power2",
            overwrite: "auto",
          });
        };
        document.addEventListener("pointermove", move);
        document.documentElement.addEventListener("pointerleave", flatten);
        return () => {
          document.removeEventListener("pointermove", move);
          document.documentElement.removeEventListener("pointerleave", flatten);
          flatten();
        };
      },
    );

    // Buttons lean a little toward the cursor.
    mm.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      () => {
        const cleanups: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>(".magnetic").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
          const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - (r.left + r.width / 2)) * 0.15);
            y((e.clientY - (r.top + r.height / 2)) * 0.2);
          };
          const leave = () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });
        return () => cleanups.forEach((c) => c());
      },
    );

    return () => mm.revert();
  });

  return null;
}
