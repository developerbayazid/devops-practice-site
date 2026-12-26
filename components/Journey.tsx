"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import type { NodeId } from "@/lib/scene-layout";
import Architecture3D from "./Architecture3D";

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
    <div className="journey flex flex-col gap-4 bg-bg md:grid md:grid-cols-[0.8fr_1.2fr] md:items-start md:gap-10" ref={root}>
      <ol className="grid gap-1">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              className={`journey-step flex w-full scroll-mt-[55vw] gap-4 rounded-2xl px-4 py-3 text-left transition-colors ${i === step ? "active bg-surface shadow-lift" : "hover:bg-surface-2"}`}
              aria-pressed={i === step}
              onClick={() => setStep(i)}
            >
              <span className={`font-display font-bold ${i === step ? "text-accent" : i < step ? "text-accent-2" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="flex flex-col">
                <span className="journey-title font-[650]">{s.title}</span>
                <span className={`overflow-hidden text-muted transition-[max-height,opacity] duration-500 ${i === step ? "max-h-36 opacity-100" : "max-h-0 opacity-0"}`}>{s.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="journey-diagram field overflow-hidden rounded-2xl max-md:sticky max-md:top-21 max-md:z-2 max-md:order-first max-md:shadow-lift sm:rounded-field [@media(max-height:520px)]:static">
        <Architecture3D id="journey" lit={steps[step].lit} />
      </div>
    </div>
  );
}
