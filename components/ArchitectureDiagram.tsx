"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useEffect, useRef, useState, type FocusEvent } from "react";

gsap.registerPlugin(useGSAP, MotionPathPlugin);

// A hand-drawn cloud architecture: you → internet/DNS → load balancer in a
// public subnet → two EC2 servers (Nginx + Docker) in a private subnet, plus
// S3 for static files. In the hero, requests travel through it on a loop:
// the load balancer sends them to server A, then B, and some go to S3.
// In the "how a request travels" section, `lit` highlights one part at a time.

export type NodeId =
  | "user"
  | "dns"
  | "lb"
  | "ec2a"
  | "ec2b"
  | "nginx"
  | "app"
  | "s3"
  | "vpc";

type Props = {
  animate?: boolean;
  interactive?: boolean;
  lit?: NodeId[];
  id: string;
};

// What each part does, shown when you hover or focus it.
const info: Partial<Record<NodeId, [string, string]>> = {
  user: ["You", "Your browser sends a request for the page."],
  dns: ["Internet and DNS", "Route 53 turns the domain name into the load balancer's address."],
  lb: ["Load balancer", "Sits in the public subnet and sends each request to a healthy server."],
  ec2a: ["EC2 server A", "Nginx serves the site. With the Docker option the app runs in a container."],
  ec2b: ["EC2 server B", "A second server, so one can fail or be updated while the site stays up."],
  s3: ["S3", "Stores static files such as images, often served through CloudFront."],
};

// The path a request takes to reach each part.
const pathTo: Partial<Record<NodeId, NodeId[]>> = {
  user: ["user"],
  dns: ["user", "dns"],
  lb: ["user", "dns", "lb", "vpc"],
  ec2a: ["user", "dns", "lb", "ec2a", "nginx", "app", "vpc"],
  ec2b: ["user", "dns", "lb", "ec2b", "vpc"],
  s3: ["user", "dns", "s3"],
};

export default function ArchitectureDiagram({
  animate = false,
  interactive = false,
  lit = [],
  id,
}: Props) {
  const root = useRef<SVGSVGElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);
  const [hover, setHover] = useState<NodeId | null>(null);
  const shown = hover ? (pathTo[hover] ?? [hover]) : lit;
  const on = (n: NodeId) => (shown.includes(n) ? " lit" : "");

  // Pause the request loop while someone is looking at one part.
  useEffect(() => {
    if (!loop.current) return;
    if (hover) loop.current.pause();
    else loop.current.play();
  }, [hover]);

  const bind = (n: NodeId) =>
    interactive
      ? {
          tabIndex: 0,
          role: "button",
          "aria-label": info[n]?.join(": "),
          onMouseEnter: () => setHover(n),
          onMouseLeave: () => setHover(null),
          onFocus: () => setHover(n),
          onBlur: (e: FocusEvent) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(null);
          },
          onClick: () => setHover((h) => (h === n ? null : n)),
        }
      : {};

  useGSAP(
    () => {
      if (!animate) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const req = root.current!.querySelector(".packet-req")!;
        const res = root.current!.querySelector(".packet-res")!;
        const flash = (sel: string) => {
          const tl = gsap.timeline();
          tl.to(sel, { opacity: 1, duration: 0.15 }).to(sel, {
            opacity: 0,
            duration: 0.6,
          });
          return tl;
        };
        const routes = [
          { path: `#${id}-route-a`, hits: [[".h-dns", 0.16], [".h-lb", 0.5]], end: [".h-ec2a", ".h-nginx-a", ".h-app-a"] },
          { path: `#${id}-route-b`, hits: [[".h-dns", 0.14], [".h-lb", 0.46]], end: [".h-ec2b", ".h-nginx-b", ".h-app-b"] },
          { path: `#${id}-route-s3`, hits: [[".h-dns", 0.38]], end: [".h-s3"] },
        ] as const;

        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
        loop.current = tl;
        const D = 1.6;
        routes.forEach((r) => {
          const start = tl.duration();
          tl.set([req, res], { opacity: 0 });
          tl.set(req, { opacity: 1 }, start);
          tl.to(
            req,
            {
              duration: D,
              ease: "power1.inOut",
              motionPath: { path: r.path, align: r.path, alignOrigin: [0.5, 0.5] },
            },
            start,
          );
          r.hits.forEach(([sel, at]) => tl.add(flash(sel), start + D * at));
          r.end.forEach((sel, i) => tl.add(flash(sel), start + D + i * 0.18));
          tl.set(req, { opacity: 0 }, start + D + 0.1);
          tl.set(res, { opacity: 1 }, start + D + 0.5);
          tl.to(
            res,
            {
              duration: D * 0.8,
              ease: "power1.inOut",
              motionPath: {
                path: r.path,
                align: r.path,
                alignOrigin: [0.5, 0.5],
                start: 1,
                end: 0,
              },
            },
            start + D + 0.5,
          );
          tl.add(flash(".h-user"), start + D + 0.5 + D * 0.8);
          tl.set(res, { opacity: 0 }, start + D + 0.6 + D * 0.8);
        });
        return () => {
          loop.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [animate] },
  );

  const current = hover ? info[hover] : null;

  const svg = (
    <svg
      ref={root}
      className={`arch${animate ? " arch-live" : ""}${interactive ? " arch-hover" : ""}${
        shown.length ? " has-focus" : ""
      }`}
      viewBox="0 0 700 430"
      role="img"
      aria-labelledby={`${id}-title`}
    >
      <title id={`${id}-title`}>
        A request goes from your browser through DNS to a load balancer, then to
        Nginx and a Docker app on EC2 servers in a VPC, with static files in S3.
      </title>

      {/* Routes the packets follow (not drawn) */}
      <path id={`${id}-route-a`} d="M88 200 H418 V122 H496" fill="none" stroke="none" />
      <path id={`${id}-route-b`} d="M88 200 H418 V286 H496" fill="none" stroke="none" />
      <path id={`${id}-route-s3`} d="M88 200 H160 V330" fill="none" stroke="none" />

      {/* VPC and subnets */}
      <g className={`vpc${on("vpc")}`}>
        <rect x="252" y="22" width="438" height="392" rx="14" className="zone" />
        <text x="268" y="44" className="zone-label">VPC</text>
        <rect x="270" y="58" width="124" height="340" rx="10" className="subnet" />
        <text x="282" y="78" className="sub-label">Public subnet</text>
        <rect x="430" y="58" width="244" height="340" rx="10" className="subnet" />
        <text x="442" y="78" className="sub-label">Private subnet</text>
      </g>

      {/* Connectors */}
      <g className="wires">
        <path d="M88 200 H128" className={`wire${on("dns")}`} />
        <path d="M196 200 H302" className={`wire${on("lb")}`} />
        <path d="M366 200 H418 V122 H496" className={`wire${on("ec2a")}`} />
        <path d="M366 200 H418 V286 H496" className={`wire${on("ec2b")}`} />
        <path d="M160 226 V318" className={`wire dashed${on("s3")}`} />
      </g>

      {/* You */}
      <g className={`node${on("user")}`} {...bind("user")} transform="translate(56 200)">
        <rect className="halo h-user" x="-34" y="-34" width="68" height="74" rx="12" />
        <rect className="shape" x="-24" y="-18" width="48" height="30" rx="4" />
        <path className="stroke" d="M-30 18 H30" />
        <path className="accent-stroke" d="M-14 -4 H6 M-14 3 H0" />
        <text y="38" className="label">You</text>
      </g>

      {/* Internet + DNS */}
      <g className={`node${on("dns")}`} {...bind("dns")} transform="translate(162 200)">
        <rect className="halo h-dns" x="-40" y="-32" width="80" height="74" rx="12" />
        <path
          className="shape"
          d="M-26 12 a14 14 0 0 1 2 -27 a18 18 0 0 1 33 -4 a13 13 0 0 1 18 14 a10 10 0 0 1 -3 17 z"
        />
        <text y="5" className="mini">DNS</text>
        <text y="38" className="label">Internet</text>
      </g>

      {/* Load balancer */}
      <g className={`node${on("lb")}`} {...bind("lb")} transform="translate(334 200)">
        <rect className="halo h-lb" x="-38" y="-36" width="76" height="86" rx="12" />
        <circle className="shape" r="26" />
        <path className="accent-stroke" d="M-14 0 H0 M0 0 L12 -10 M0 0 L12 10 M0 0 H14" />
        <circle className="dot" cx="-14" cy="0" r="3" />
        <text y="44" className="label">Load balancer</text>
      </g>

      {/* EC2 A */}
      <g className={`node${on("ec2a")}`} {...bind("ec2a")} transform="translate(496 92)">
        <rect className="halo h-ec2a" x="-6" y="-6" width="168" height="72" rx="12" />
        <rect className="shape" width="156" height="60" rx="8" />
        <text x="10" y="17" className="tag">EC2 · A</text>
        <g className={`part${on("nginx")}`}>
          <rect className="halo h-nginx-a" x="8" y="24" width="64" height="26" rx="5" />
          <rect className="chip" x="10" y="26" width="60" height="22" rx="4" />
          <text x="40" y="41" className="chip-text">nginx</text>
        </g>
        <g className={`part${on("app")}`}>
          <rect className="halo h-app-a" x="78" y="24" width="70" height="26" rx="5" />
          <rect className="box" x="80" y="26" width="30" height="22" rx="3" />
          <rect className="box" x="114" y="26" width="32" height="22" rx="3" />
          <text x="113" y="41" className="chip-text">docker</text>
        </g>
      </g>

      {/* EC2 B */}
      <g className={`node${on("ec2b")}`} {...bind("ec2b")} transform="translate(496 256)">
        <rect className="halo h-ec2b" x="-6" y="-6" width="168" height="72" rx="12" />
        <rect className="shape" width="156" height="60" rx="8" />
        <text x="10" y="17" className="tag">EC2 · B</text>
        <g className="part">
          <rect className="halo h-nginx-b" x="8" y="24" width="64" height="26" rx="5" />
          <rect className="chip" x="10" y="26" width="60" height="22" rx="4" />
          <text x="40" y="41" className="chip-text">nginx</text>
        </g>
        <g className="part">
          <rect className="halo h-app-b" x="78" y="24" width="70" height="26" rx="5" />
          <rect className="box" x="80" y="26" width="30" height="22" rx="3" />
          <rect className="box" x="114" y="26" width="32" height="22" rx="3" />
          <text x="113" y="41" className="chip-text">docker</text>
        </g>
      </g>

      {/* S3 */}
      <g className={`node${on("s3")}`} {...bind("s3")} transform="translate(160 352)">
        <rect className="halo h-s3" x="-40" y="-36" width="80" height="80" rx="12" />
        <path className="shape" d="M-22 -16 L-16 22 H16 L22 -16 Z" />
        <ellipse className="shape" cx="0" cy="-16" rx="22" ry="7" />
        <text y="10" className="mini">S3</text>
        <text y="40" className="label">Static files</text>
      </g>

      {/* Packets */}
      <circle className="packet-req" r="6" cx="0" cy="0" opacity="0" />
      <circle className="packet-res" r="6" cx="0" cy="0" opacity="0" />
    </svg>
  );

  if (!interactive) return svg;

  return (
    <>
      {svg}
      <p className={`art-info${current ? " active" : ""}`} aria-live="polite">
        {current ? (
          <>
            <strong>{current[0]}</strong>
            {current[1]}
          </>
        ) : (
          "Hover or tap a part of the diagram to see what it does."
        )}
      </p>
    </>
  );
}
