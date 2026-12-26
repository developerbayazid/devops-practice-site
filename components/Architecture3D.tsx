"use client";

import { useEffect, useRef, useState } from "react";

import { NODES, type NodeId } from "@/lib/scene-layout";
import { btn } from "@/lib/ui";
import ArchitectureDiagram from "./ArchitectureDiagram";
import type { Scene } from "./scene";

type Props = {
  id: string;
  lit?: NodeId[];
  interactive?: boolean;
};

const ids = Object.keys(NODES) as NodeId[];
const NONE: NodeId[] = [];

// The architecture diagram in 3D. The flat SVG shows until Three.js has
// loaded, and stays if the browser has no WebGL.
export default function Architecture3D({ id, lit = NONE, interactive = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [picked, setPicked] = useState<NodeId | null>(null);

  // Phones get a top-to-bottom arrangement in the hero.
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    if (!interactive) return;
    const query = window.matchMedia("(max-width: 640px)");
    const update = () => setPortrait(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [interactive]);

  useEffect(() => {
    const el = host.current!;
    let cancelled = false;
    // Load only when the diagram is close to the screen.
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { createScene } = await import("./scene");
          if (cancelled) return;
          scene.current = createScene(el, {
            interactive,
            portrait,
            onHover: setPicked,
            onContextLost: () => setReady(false),
          });
          setReady(true);
        } catch (error) {
          console.warn("3D diagram unavailable, showing the flat one.", error);
        }
      },
      { rootMargin: "200px" },
    );
    near.observe(el);
    return () => {
      cancelled = true;
      near.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [interactive, portrait]);

  // In the hero the picked part lights up; in the journey the current step does.
  useEffect(() => {
    if (ready) scene.current?.setLit(interactive ? (picked ? [picked] : NONE) : lit);
  }, [ready, interactive, picked, lit]);

  const active = interactive ? (picked ? [picked] : NONE) : lit;

  return (
    <div className={`arch3d${ready ? " ready" : ""}`}>
      <div
        className={`arch3d-view relative ${interactive ? "aspect-[3/4.3] sm:aspect-[2.35]" : ""}`}
      >
        {/* In the hero the box sets the size, so the flat diagram must not stretch it. */}
        <div
          className={`${interactive ? "absolute inset-0 [&>svg]:h-full" : ""} ${ready ? "opacity-0" : ""}`}
        >
          <ArchitectureDiagram id={id} lit={lit} animate={interactive && !ready} />
        </div>
        <div
          className={`arch3d-stage absolute inset-0 overflow-hidden [&>canvas]:block [&>canvas]:size-full ${ready ? "visible" : "invisible"}`}
          ref={host} aria-hidden={interactive ? undefined : true}>
          {ids.map((n) => {
            const className = `arch3d-label${active.includes(n) ? " lit" : ""}`;
            return interactive ? (
              <button
                key={n}
                type="button"
                className={className}
                data-node={n}
                aria-label={`${NODES[n].label}: ${NODES[n].info}`}
                onPointerEnter={() => setPicked(n)}
                onFocus={() => setPicked(n)}
                onClick={() => setPicked(n)}
              >
                {NODES[n].label}
              </button>
            ) : (
              <span key={n} className={className} data-node={n}>
                {NODES[n].label}
              </span>
            );
          })}
        </div>
      </div>
      {interactive && ready && (
        <div className="arch3d-bar mt-2 flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch max-sm:text-center">
          <p className="text-small text-muted" aria-live="polite">
            {picked ? NODES[picked].info : "Drag to rotate. Hover or tap a part."}
          </p>
          <button type="button" className={btn.ghostSmall} onClick={() => scene.current?.send()}>
            Send request
          </button>
        </div>
      )}
    </div>
  );
}
