"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

const links = [
  ["journey", "How it works"],
  ["pipeline", "Pipeline"],
  ["topics", "Topics"],
  ["learn", "Learn"],
  ["deploy", "Deploy"],
  ["faq", "FAQ"],
];

// Section links with a highlight that slides to the section being read.
// A row on wide screens, a drop-down card on narrow ones.
export default function NavLinks() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // The current section is the last one whose top has passed the upper third.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "";
      for (const [id] of links) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < window.innerHeight * 0.35) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Slide the highlight under the active link, or under the one pointed at.
  function moveTo(link: HTMLElement | null) {
    if (!pill.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(pill.current, {
      ...(link ? { x: link.offsetLeft, width: link.offsetWidth } : {}),
      autoAlpha: link ? 1 : 0,
      duration: still ? 0 : 0.45,
      ease: "power3.out",
      overwrite: true,
    });
  }
  const activeLink = () =>
    nav.current?.querySelector<HTMLElement>('[aria-current="true"]') ?? null;

  useEffect(() => {
    const place = () => moveTo(activeLink());
    place();
    // Link widths change once the web font arrives.
    document.fonts.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="group order-last grid size-10 flex-none place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 lg:hidden"
        aria-expanded={open}
        aria-controls="section-links"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <span
          className="relative h-0.5 w-4.5 bg-ink before:absolute before:inset-x-0 before:h-0.5 before:-translate-y-1.5 before:bg-ink before:transition-all after:absolute after:inset-x-0 after:h-0.5 after:translate-y-1.5 after:bg-ink after:transition-all group-aria-expanded:bg-transparent group-aria-expanded:before:translate-y-0 group-aria-expanded:before:rotate-45 group-aria-expanded:after:translate-y-0 group-aria-expanded:after:-rotate-45"
          aria-hidden="true"
        />
      </button>
      <nav
        ref={nav}
        id="section-links"
        aria-label="Sections"
        onPointerLeave={() => moveTo(activeLink())}
        className={`text-small font-medium max-lg:absolute max-lg:inset-x-0 max-lg:top-[calc(100%+8px)] max-lg:max-h-[calc(100dvh-100px)] max-lg:flex-col max-lg:gap-1 max-lg:overflow-y-auto max-lg:rounded-3xl max-lg:border max-lg:border-white/10 max-lg:bg-bg max-lg:p-2 max-lg:text-lead max-lg:shadow-lift lg:relative lg:flex ${
          open ? "flex max-lg:animate-fade-in" : "hidden"
        }`}
      >
        <span
          ref={pill}
          className="invisible absolute inset-y-0 left-0 rounded-full bg-white/10 max-lg:hidden!"
          aria-hidden="true"
        />
        {links.map(([id, name]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id}
            className="relative rounded-full px-3.5 py-2 text-muted transition-colors hover:text-ink aria-[current=true]:text-ink max-lg:rounded-2xl max-lg:px-4 max-lg:py-3 max-lg:hover:bg-white/10 max-lg:aria-[current=true]:bg-white/10"
            onPointerEnter={(e) => moveTo(e.currentTarget)}
            onFocus={(e) => moveTo(e.currentTarget)}
            onClick={() => setOpen(false)}
          >
            {name}
          </a>
        ))}
      </nav>
    </>
  );
}
