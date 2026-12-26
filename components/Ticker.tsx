"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const tools = [
  "Linux", "Bash", "Git", "GitHub Actions", "Nginx", "PM2", "Docker",
  "Kubernetes", "Helm", "Terraform", "Ansible", "AWS", "EC2", "S3",
  "CloudFront", "Route 53", "Prometheus", "Grafana", "Argo CD", "Jenkins",
];

// A slow, endless row of tool names. Hover to pause it.
export default function Ticker() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.to(".ticker-track", {
          xPercent: -50,
          ease: "none",
          duration: 45,
          repeat: -1,
        });
        const el = root.current!;
        const slow = () => gsap.to(tween, { timeScale: 0, duration: 0.6 });
        const go = () => gsap.to(tween, { timeScale: 1, duration: 0.6 });
        el.addEventListener("mouseenter", slow);
        el.addEventListener("mouseleave", go);
        return () => {
          el.removeEventListener("mouseenter", slow);
          el.removeEventListener("mouseleave", go);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="ticker" ref={root} aria-label="Tools covered">
      <div className="ticker-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {tools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
