"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import ArchitectureDiagram, { type NodeId } from "./ArchitectureDiagram";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps: { title: string; text: string; lit: NodeId[] }[] = [
  { title: "You open the site", text: "Your browser asks for the page by its domain name.", lit: ["user"] },
  { title: "DNS finds the address", text: "Route 53 (or any DNS) turns the domain into the load balancer's address.", lit: ["user", "dns"] },
  { title: "The load balancer picks a server", text: "It sits in the public subnet and sends each request to a healthy EC2 server.", lit: ["dns", "lb", "vpc"] },
  { title: "Nginx answers on EC2", text: "The servers live in a private subnet. Nginx passes the request to the Next.js app on port 3000.", lit: ["lb", "ec2a", "nginx", "vpc"] },
  { title: "The app runs in Docker", text: "PM2 keeps the app running, or with the Docker option it runs in a container.", lit: ["ec2a", "nginx", "app"] },
  { title: "Static files come from S3", text: "Images and other files can live in an S3 bucket, often behind CloudFront.", lit: ["dns", "s3"] },
  { title: "The page comes back", text: "The response travels back to you. Check the version on this page to see which deploy answered.", lit: ["user", "dns", "lb", "ec2a"] },
];

export default function Journey() {
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 960px) and (prefers-reduced-motion: no-preference)",
        () => {
          ScrollTrigger.create({
            trigger: root.current,
            start: "top 96px",
            end: `+=${steps.length * 260}`,
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const i = Math.min(
                steps.length - 1,
                Math.floor(self.progress * steps.length),
              );
              if (i !== last.current) {
                last.current = i;
                setStep(i);
              }
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="journey" ref={root}>
      <ol className="journey-steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              className={`journey-step${i === step ? " active" : ""}${i < step ? " past" : ""}`}
              aria-pressed={i === step}
              onClick={() => setStep(i)}
            >
              <span className="journey-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="journey-body">
                <span className="journey-title">{s.title}</span>
                <span className="journey-text">{s.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="journey-diagram">
        <ArchitectureDiagram id="journey" lit={steps[step].lit} />
      </div>
    </div>
  );
}
