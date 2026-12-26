// The 3D architecture scene. Plain Three.js, loaded in the browser only
// (Architecture3D imports it on demand, so it doesn't slow the first paint).

import gsap from "gsap";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { fitDistance, focusFor, layoutFor, type NodeId, type Vec3 } from "@/lib/scene-layout";

export type Scene = {
  setLit: (lit: NodeId[]) => void;
  send: () => void;
  dispose: () => void;
};

type Options = {
  // Draggable, hoverable, and sends requests by itself on a loop.
  interactive: boolean;
  portrait: boolean;
  onHover: (id: NodeId | null) => void;
  onContextLost: () => void;
};

const FOV = 30;
// Resting angle, so the parts read as solid objects and not a flat drawing.
const REST_WIDE = { x: 0.34, y: -0.24 };
const REST_TALL = { x: 0.24, y: -0.14 };

type Tone = "model" | "dark" | "brand" | "accent" | "second" | "wire";

export function createScene(host: HTMLElement, options: Options): Scene {
  // Throws when WebGL isn't available; the caller keeps the flat diagram.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  const layout = layoutFor(options.portrait);
  const at3 = layout.positions;
  const REST = options.portrait ? REST_TALL : REST_WIDE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 300);
  const world = new THREE.Group();
  world.rotation.set(REST.x, REST.y, 0);
  scene.add(world);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2470, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-5, 8, 10);
  const rim = new THREE.DirectionalLight(0x8b6dff, 1.6);
  rim.position.set(8, -3, 4);
  scene.add(sun, rim);

  let dirty = true;
  function invalidate() {
    dirty = true;
  }
  let lit: NodeId[] = [];

  // Everything that must be freed later.
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const keep = <T extends THREE.BufferGeometry>(g: T) => (geometries.push(g), g);
  const own = <T extends THREE.Material>(m: T) => (materials.push(m), m);

  // Colours come from the CSS variables. Each material remembers its tone.
  const tinted: { color: THREE.Color; tone: Tone }[] = [];
  const emissive: { color: THREE.Color; tone: Tone }[] = [];
  const toned = <T extends THREE.Material & { color: THREE.Color }>(m: T, tone: Tone) => {
    tinted.push({ color: m.color, tone });
    return own(m);
  };
  const standard = (tone: Tone, glow = 0, roughness = 0.35) => {
    const m = toned(new THREE.MeshStandardMaterial({ roughness, metalness: 0.2, emissiveIntensity: glow }), tone);
    if (glow) emissive.push({ color: m.emissive, tone });
    return m;
  };
  const mat = {
    model: standard("model"),
    dark: standard("dark", 0, 0.5),
    brand: standard("brand", 0.45),
    accent: standard("accent", 0.7),
    second: standard("second", 0.55),
    wire: toned(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8 }), "wire"),
  };

  // A soft round glow, used as a sprite around lights and packets.
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const ctx = dot.getContext("2d")!;
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.35, "rgba(255,255,255,0.45)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  const dotTexture = new THREE.CanvasTexture(dot);
  function glow(tone: Tone, size: number, opacity: number) {
    const material = toned(
      new THREE.SpriteMaterial({ map: dotTexture, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }),
      tone,
    );
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(size);
    return sprite;
  }

  function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, at: Vec3 = [0, 0, 0]) {
    const m = new THREE.Mesh(keep(geometry), material);
    m.position.set(...at);
    return m;
  }
  const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, r);
  const ring = (radius: number, tube: number) => new THREE.TorusGeometry(radius, tube, 10, 48);

  // ---- nodes: each has a group (lifts), a glow and a platform ring ----
  type Part = { group: THREE.Group; level: { v: number }; halo?: THREE.Sprite; ring?: THREE.MeshBasicMaterial };
  const parts = new Map<NodeId, Part>();
  const targets: THREE.Object3D[] = [];
  const ticks: ((time: number) => void)[] = [];
  const hidden = own(new THREE.MeshBasicMaterial({ visible: false }));

  function node(id: NodeId, hit: number, platform: { y: number; r: number; tone: Tone } | null, ...children: THREE.Object3D[]) {
    const group = new THREE.Group();
    group.position.set(...at3[id]);
    const part: Part = { group, level: { v: 0 } };
    // Invisible sphere that catches the pointer.
    const catcher = mesh(new THREE.SphereGeometry(hit, 12, 8), hidden);
    catcher.userData.id = id;
    targets.push(catcher);
    group.add(catcher, ...children);
    if (platform) {
      part.halo = glow(platform.tone, platform.r * 4.2, 0.16);
      part.halo.position.z = -0.6;
      part.ring = toned(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45 }), platform.tone);
      const edge = mesh(ring(platform.r, 0.035).rotateX(Math.PI / 2), part.ring, [0, platform.y, 0]);
      const disc = mesh(new THREE.CylinderGeometry(platform.r, platform.r, 0.08, 40), mat.dark, [0, platform.y - 0.05, 0]);
      group.add(part.halo, edge, disc);
    }
    parts.set(id, part);
    world.add(group);
  }

  // Gentle float, so the scene never looks frozen.
  function float(object: THREE.Object3D, phase: number) {
    const base = object.position.y;
    ticks.push((t) => (object.position.y = base + Math.sin(t * 1.6 + phase) * 0.07));
    return object;
  }
  function spin(object: THREE.Object3D, speed: number, axis: "x" | "y" | "z" = "z") {
    ticks.push((t) => (object.rotation[axis] = t * speed));
    return object;
  }

  // Laptop.
  const laptop = new THREE.Group();
  const lidScreen = mesh(box(1.3, 0.75, 0.03, 0.02), mat.accent, [0, 0, 0.06]);
  const lid = mesh(box(1.5, 0.95, 0.08), mat.model, [0, 0.2, -0.15]);
  lid.rotation.x = -0.12;
  lid.add(lidScreen);
  laptop.add(lid, mesh(box(1.7, 0.1, 0.9, 0.05), mat.model, [0, -0.33, 0.2]));
  node("user", 1.1, { y: -0.75, r: 1, tone: "accent" }, float(laptop, 0));

  // DNS: a wire globe around a bright core, with an orbit.
  const globe = new THREE.Group();
  const cage = toned(new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.7 }), "model");
  const orbit = mesh(ring(0.92, 0.028), mat.accent);
  orbit.rotation.x = 1.15;
  globe.add(
    spin(mesh(new THREE.IcosahedronGeometry(0.68, 1), cage), 0.5, "y"),
    mesh(new THREE.SphereGeometry(0.4, 24, 16), mat.brand),
    orbit,
  );
  node("dns", 1, { y: -0.95, r: 0.85, tone: "brand" }, float(globe, 1.3));

  // Load balancer: an eight-sided hub with a turning ring of ports.
  const hub = new THREE.Group();
  const ports = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    ports.add(mesh(new THREE.SphereGeometry(0.13, 12, 8), mat.accent, [Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.1]));
  }
  ports.add(mesh(ring(0.98, 0.025), mat.brand));
  hub.add(
    mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.45, 8).rotateX(Math.PI / 2), mat.brand),
    mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.55, 8).rotateX(Math.PI / 2), mat.dark),
    mesh(new THREE.OctahedronGeometry(0.25), mat.accent, [0, 0, 0.4]),
    spin(ports, 0.7),
  );
  node("lb", 1.15, { y: -1.15, r: 1, tone: "brand" }, float(hub, 2.6));

  // Servers: a case with drive slots and blinking lights.
  function server(phase: number) {
    const rack = new THREE.Group();
    rack.add(mesh(box(2.6, 1.3, 1, 0.14), mat.model), mesh(box(2.4, 1.1, 0.08, 0.04), mat.dark, [0, 0, 0.5]));
    for (let i = 0; i < 3; i++) {
      const led = mesh(new THREE.SphereGeometry(0.055, 8, 6), i === 0 ? mat.second : mat.accent, [-0.95 + i * 0.22, 0.46, 0.57]);
      ticks.push((t) => led.scale.setScalar(Math.sin(t * 4 + phase + i * 2) > -0.3 ? 1 : 0.45));
      rack.add(led);
    }
    rack.add(mesh(box(1.1, 0.05, 0.03, 0.01), mat.model, [0.5, 0.46, 0.55]));
    return rack;
  }
  node("ec2a", 1.5, { y: -0.82, r: 1.45, tone: "second" }, server(0));
  node("ec2b", 1.5, { y: -0.82, r: 1.45, tone: "second" }, server(3));
  // nginx and the app sit on the front of server A; B gets plain copies.
  node("nginx", 0.55, null, mesh(box(1.02, 0.56, 0.3), mat.second));
  node("app", 0.55, null, mesh(box(1.02, 0.56, 0.3), mat.brand));
  for (const [dx, material] of [[-0.7, mat.second], [0.7, mat.brand]] as const) {
    world.add(mesh(box(1.02, 0.56, 0.3), material, [at3.ec2b[0] + dx, at3.ec2b[1], 0.75]));
  }

  // S3: a bucket with stacked objects inside.
  const bucket = new THREE.Group();
  bucket.add(
    mesh(new THREE.CylinderGeometry(0.72, 0.52, 1.05, 32, 1, true), standard("second", 0.3)),
    mesh(ring(0.72, 0.07).rotateX(Math.PI / 2), mat.model, [0, 0.53, 0]),
    mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 32), mat.brand, [0, 0.2, 0]),
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 32), mat.accent, [0, -0.04, 0]),
  );
  (bucket.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>).material.side = THREE.DoubleSide;
  node("s3", 1, { y: -0.85, r: 0.85, tone: "second" }, float(bucket, 4));

  // ---- VPC and subnets: rounded glass panels with bright edges ----
  let vpcEdge: THREE.LineBasicMaterial | undefined;
  layout.zones.forEach(([w, h, x, y], i) => {
    const r = 0.4;
    const shape = new THREE.Shape()
      .moveTo(-w / 2 + r, -h / 2)
      .lineTo(w / 2 - r, -h / 2)
      .quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
      .lineTo(w / 2, h / 2 - r)
      .quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
      .lineTo(-w / 2 + r, h / 2)
      .quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
      .lineTo(-w / 2, -h / 2 + r)
      .quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const tone: Tone = i === 0 ? "brand" : i === 1 ? "accent" : "second";
    const fill = toned(new THREE.MeshBasicMaterial({ transparent: true, opacity: i === 0 ? 0.09 : 0.07, depthWrite: false }), tone);
    const line = own(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 }));
    tinted.push({ color: line.color, tone });
    if (i === 0) vpcEdge = line;
    const panel = mesh(new THREE.ShapeGeometry(shape, 8), fill, [x, y, i === 0 ? -1.15 : -0.98]);
    panel.add(new THREE.LineLoop(keep(new THREE.BufferGeometry().setFromPoints(shape.getPoints(8))), line));
    world.add(panel);
  });

  // A field of faint points behind everything, for depth.
  const stars: number[] = [];
  for (let i = 0; i < 180; i++) {
    // Fixed pseudo-random spread, the same on every visit.
    const a = Math.sin(i * 127.1) * 43758.5453;
    const b = Math.sin(i * 311.7) * 24634.6345;
    const c = Math.sin(i * 74.7) * 9631.357;
    stars.push(
      layout.center[0] + (a - Math.floor(a) - 0.5) * layout.halfW * 3,
      layout.center[1] + (b - Math.floor(b) - 0.5) * layout.halfH * 3,
      -2.5 - (c - Math.floor(c)) * 5,
    );
  }
  const starGeometry = keep(new THREE.BufferGeometry());
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(stars, 3));
  const starMaterial = toned(new THREE.PointsMaterial({ size: 0.07, transparent: true, opacity: 0.55 }), "model");
  world.add(new THREE.Points(starGeometry, starMaterial));

  // ---- wires, the traffic on them, and the request packet ----
  const curves = layout.routes.map((route) => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < route.points.length; i++) {
      const a = new THREE.Vector3(...route.points[i - 1]);
      const b = new THREE.Vector3(...route.points[i]);
      path.add(new THREE.LineCurve3(a, b));
      world.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.035, 8), mat.wire));
      world.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat.wire, route.points[i]));
    }
    return path;
  });
  curves.forEach((curve, r) => {
    for (let i = 0; i < 3; i++) {
      const spark = glow(r === 2 ? "second" : "brand", 0.34, 0.9);
      ticks.push((t) => curve.getPointAt((t * 0.12 + i / 3 + r * 0.11) % 1, spark.position));
      curve.getPointAt(i / 3, spark.position);
      world.add(spark);
    }
  });

  const packetCore = standard("accent", 1);
  const packet = new THREE.Group();
  const packetGlow = glow("accent", 1.5, 0.95);
  packet.add(mesh(new THREE.SphereGeometry(0.19, 16, 12), packetCore), packetGlow);
  packet.visible = false;
  world.add(packet);
  const trail = Array.from({ length: 7 }, (_, i) => {
    const s = glow("accent", 0.75 - i * 0.08, 0.6 - i * 0.07);
    s.visible = false;
    world.add(s);
    return s;
  });

  // ---- colours ----
  function readColors() {
    const css = getComputedStyle(host);
    const names: Record<Tone, string> = {
      model: "--model",
      dark: "--model-dark",
      brand: "--brand",
      accent: "--accent",
      second: "--accent-2",
      wire: "--line-strong",
    };
    const read = (tone: Tone) => css.getPropertyValue(names[tone]).trim();
    for (const { color, tone } of tinted) color.set(read(tone));
    for (const { color, tone } of emissive) color.set(read(tone));
    invalidate();
  }

  // ---- camera ----
  const look = focusFor([]);
  const aim = () => {
    const whole = fitDistance(layout.halfW, layout.halfH, FOV, camera.aspect);
    const x = options.interactive ? layout.center[0] : look.x;
    const y = options.interactive ? layout.center[1] : look.y;
    camera.position.set(x, y - 0.6, whole * look.zoom);
    camera.lookAt(x, y, 0);
    invalidate();
  };

  function setLit(next: NodeId[]) {
    lit = next;
    const still = reduce.matches;
    for (const [id, part] of parts) {
      const on = next.includes(id);
      gsap.to(part.level, { v: on ? 1 : 0, duration: still ? 0 : 0.4, overwrite: true, onUpdate: invalidate, onComplete: invalidate });
      gsap.to(part.group.position, {
        z: at3[id][2] + (on ? 0.35 : 0),
        duration: still ? 0 : 0.6,
        ease: "back.out(2)",
        onUpdate: invalidate,
        onComplete: invalidate,
      });
    }
    if (vpcEdge) vpcEdge.opacity = next.includes("vpc") ? 1 : 0.55;
    invalidate();
    // The hero always shows everything; the journey camera follows the step.
    if (options.interactive) return;
    gsap.to(look, { ...focusFor(next), duration: still ? 0 : 1, ease: "power3.inOut", overwrite: true, onUpdate: aim, onComplete: aim });
  }

  // ---- requests ----
  let flight: gsap.core.Timeline | null = null;
  let turn = 0;

  function flash(id: NodeId) {
    const part = parts.get(id)!;
    gsap.fromTo(part.level, { v: 1.4 }, { v: lit.includes(id) ? 1 : 0, duration: 0.9, onUpdate: invalidate, onComplete: invalidate });
    gsap.fromTo(part.group.scale, { x: 1.14, y: 1.14, z: 1.14 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: "elastic.out(1, 0.4)", onUpdate: invalidate });
  }

  function paint(tone: "accent" | "second") {
    const color = getComputedStyle(host).getPropertyValue(tone === "accent" ? "--accent" : "--accent-2").trim();
    packetCore.color.set(color);
    packetCore.emissive.set(color);
    packetGlow.material.color.set(color);
    trail.forEach((s) => s.material.color.set(color));
  }

  function send() {
    const index = turn++ % layout.routes.length;
    const route = layout.routes[index].id;
    const end: NodeId = ({ a: "ec2a", b: "ec2b", s3: "s3" } as const)[route];
    flight?.kill();
    if (reduce.matches) {
      // No travelling dot: just show which parts the request used.
      setLit(route === "s3" ? ["user", "dns", "s3"] : ["user", "dns", "lb", end]);
      return;
    }
    const at = { t: 0 };
    let back = false;
    const move = () => {
      curves[index].getPointAt(at.t, packet.position);
      packet.position.z += 0.45;
      trail.forEach((s, i) => {
        const t = THREE.MathUtils.clamp(at.t + (back ? 1 : -1) * (i + 1) * 0.022, 0, 1);
        curves[index].getPointAt(t, s.position);
        s.position.z += 0.45;
      });
    };
    const show = (on: boolean) => {
      packet.visible = on;
      trail.forEach((s) => (s.visible = on));
      invalidate();
    };
    flight = gsap
      .timeline()
      .call(() => {
        paint("accent");
        move();
        show(true);
        flash("user");
      })
      .to(at, { t: 1, duration: 1.9, ease: "power1.inOut", onUpdate: move })
      .call(() => flash(end))
      .call(() => {
        back = true;
        paint("second");
      }, [], "+=0.35")
      .to(at, { t: 0, duration: 1.5, ease: "power1.inOut", onUpdate: move })
      .call(() => {
        flash("user");
        show(false);
      });
  }

  // ---- rendering: only while on screen ----
  let frame = 0;
  let visible = true;
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (!visible) return;
    if (!reduce.matches) {
      for (const tick of ticks) tick(now / 1000);
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    for (const { level, halo, ring: edge } of parts.values()) {
      if (halo) halo.material.opacity = 0.16 + level.v * 0.6;
      if (edge) edge.opacity = 0.45 + Math.min(level.v, 1) * 0.55;
    }
    renderer.render(scene, camera);
  }

  const auto = options.interactive
    ? window.setInterval(() => {
        if (visible && !document.hidden && !reduce.matches && !flight?.isActive()) send();
      }, 1200)
    : 0;

  // ---- drag to rotate, hover or tap a part ----
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let drag: { x: number; y: number } | null = null;

  function pick(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return (hit?.object.userData.id as NodeId | undefined) ?? null;
  }

  function tilt(x: number, y: number) {
    gsap.to(world.rotation, { x: REST.x + x, y: REST.y + y, duration: reduce.matches ? 0 : 0.6, overwrite: true, onUpdate: invalidate, onComplete: invalidate });
  }

  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    options.onHover(pick(e));
  };
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const clamp = THREE.MathUtils.clamp;
    if (drag) {
      tilt(clamp(((e.clientY - drag.y) / r.height) * 0.9, -0.35, 0.35), clamp(((e.clientX - drag.x) / r.width) * 1.6, -0.65, 0.65));
    } else if (e.pointerType === "mouse") {
      const id = pick(e);
      canvas.style.cursor = id ? "pointer" : "grab";
      options.onHover(id);
      // The scene leans a little toward the cursor.
      if (!reduce.matches) {
        tilt(((e.clientY - r.top) / r.height - 0.5) * 0.12, ((e.clientX - r.left) / r.width - 0.5) * 0.2);
      }
    }
  };
  const up = () => {
    if (!drag) return;
    drag = null;
    tilt(0, 0);
  };
  const leave = () => {
    if (!drag) tilt(0, 0);
  };
  if (options.interactive) {
    // Vertical swipes still scroll the page on touch screens.
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
  }

  const lost = (e: Event) => {
    e.preventDefault();
    options.onContextLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  // ---- labels follow their nodes ----
  const labels = [...host.querySelectorAll<HTMLElement>("[data-node]")];
  const point = new THREE.Vector3();
  // Name sits under the node; nginx and docker sit on their own boxes.
  const drop: Record<NodeId, number> = { user: -1.2, dns: -1.35, lb: -1.55, ec2a: 1.05, ec2b: -1.2, s3: -1.3, nginx: -0.6, app: -0.6, vpc: 3.1 };
  scene.onAfterRender = () => {
    for (const el of labels) {
      const id = el.dataset.node as NodeId;
      point.set(...at3[id]);
      point.y += drop[id];
      if (id === "nginx" || id === "app") point.z += 0.2;
      world.localToWorld(point).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((point.x + 1) / 2) * host.clientWidth}px, ${((1 - point.y) / 2) * host.clientHeight}px)`;
    }
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    aim();
  });
  resize.observe(host);

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  seen.observe(host);

  const theme = new MutationObserver(readColors);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  readColors();
  frame = requestAnimationFrame(loop);

  return {
    setLit,
    send,
    dispose() {
      cancelAnimationFrame(frame);
      window.clearInterval(auto);
      flight?.kill();
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
      gsap.killTweensOf([look, world.rotation, ...[...parts.values()].flatMap((p) => [p.level, p.group.position, p.group.scale])]);
      canvas.removeEventListener("webglcontextlost", lost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      dotTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
