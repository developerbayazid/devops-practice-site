"use client";

import dynamic from "next/dynamic";

// Three.js loads only in the browser, after the page itself has loaded.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export default function HeroSceneLazy() {
  return <HeroScene />;
}
