"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// A light 3D "network of servers": dots joined by thin lines that slowly turn
// and lean toward the pointer. It pauses when off screen or in a hidden tab,
// draws one still frame for reduced motion, and shows nothing without WebGL.

const NODE_COUNT = 70;
const LINK_DISTANCE = 1.45;

function cssColor(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(32, 32, 32, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

export default function HeroScene() {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = holder.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the hero simply has no 3D layer.
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(0, 0, 7.5);

    // Nodes spread through a flattened sphere.
    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const v = new THREE.Vector3().randomDirection();
      v.multiplyScalar(1.4 + Math.random() * 1.6);
      v.y *= 0.65;
      positions.push(v);
    }

    const pointGeo = new THREE.BufferGeometry().setFromPoints(positions);
    const texture = dotTexture();
    const pointMat = new THREE.PointsMaterial({
      size: 0.11,
      map: texture,
      transparent: true,
      depthWrite: false,
    });
    const points = new THREE.Points(pointGeo, pointMat);

    const linkPts: THREE.Vector3[] = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        if (positions[i].distanceTo(positions[j]) < LINK_DISTANCE) {
          linkPts.push(positions[i], positions[j]);
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linkPts);
    const lineMat = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0.28,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);

    const group = new THREE.Group();
    group.add(lines, points);
    scene.add(group);

    function applyColors() {
      pointMat.color.set(cssColor("--accent", "#2f6f5e"));
      lineMat.color.set(cssColor("--muted", "#5d6472"));
    }
    applyColors();
    const themeWatch = new MutationObserver(() => {
      applyColors();
      if (reduce) renderer.render(scene, camera);
    });
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    function resize() {
      const w = el!.clientWidth;
      const h = el!.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const pointer = { x: 0, y: 0 };
    function onPointer(e: PointerEvent) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }

    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();

    function frame() {
      raf = requestAnimationFrame(frame);
      const t = clock.getElapsedTime();
      group.rotation.y = t * 0.08 + pointer.x * 0.25;
      group.rotation.x += (pointer.y * 0.15 - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
    }
    function start() {
      if (!raf && visible && !document.hidden) {
        clock.start();
        frame();
      }
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    let io: IntersectionObserver | null = null;
    const onVisibility = () => (document.hidden ? stop() : start());

    if (reduce) {
      group.rotation.set(0.15, 0.6, 0);
      renderer.render(scene, camera);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      });
      io.observe(el);
      start();
    }

    return () => {
      stop();
      io?.disconnect();
      ro.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      pointGeo.dispose();
      lineGeo.dispose();
      pointMat.dispose();
      lineMat.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={holder} className="hero-scene" aria-hidden="true" />;
}
