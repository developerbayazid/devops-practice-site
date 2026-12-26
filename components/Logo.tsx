"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

export default function Logo() {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    // Already on the home page: scroll back to the top instead of reloading.
    if (window.location.pathname === "/") {
      e.preventDefault();
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", "/");
    }
  }

  return (
    <Link className="group mr-auto inline-flex items-center gap-3 font-display text-[1.05rem] font-bold whitespace-nowrap" href="/" onClick={onClick} aria-label="DevOps Practice, home">
      <span className="size-4.5 rounded-md bg-violet shadow-[6px_6px_0_-2px_var(--color-cyan)] transition-transform duration-500 group-hover:rotate-90" aria-hidden="true" />
      DevOps Practice
    </Link>
  );
}
