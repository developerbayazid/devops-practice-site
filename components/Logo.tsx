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
    <Link className="logo" href="/" onClick={onClick} aria-label="DevOps Practice, home">
      <span className="logo-mark" aria-hidden="true" />
      DevOps Practice
    </Link>
  );
}
