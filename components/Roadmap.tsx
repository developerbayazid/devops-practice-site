"use client";

import { useEffect, useState } from "react";

const steps = [
  { title: "Foundations", items: "Linux, Bash, Git and how networks and DNS work." },
  { title: "Your first server", items: "EC2, SSH and deploy keys, Nginx and PM2." },
  { title: "Networks and domains", items: "VPC, security groups, Route 53 and HTTPS." },
  { title: "Automation", items: "GitHub Actions, Jenkins and Ansible." },
  { title: "Containers", items: "Docker, Compose, Kubernetes and Helm." },
  { title: "Infrastructure as code", items: "Terraform, then GitOps with Argo CD." },
  { title: "Run it well", items: "Prometheus, Grafana, logs, CloudWatch and incidents." },
];

const KEY = "roadmap-done";

export default function Roadmap() {
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) {
        setDone(steps.map((_, i) => Boolean(saved[i])));
      }
    } catch {
      // Ignore broken or blocked storage.
    }
  }, []);

  function toggle(i: number) {
    setDone((prev) => {
      const next = prev.map((d, j) => (j === i ? !d : d));
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Progress still shows for this visit.
      }
      return next;
    });
  }

  const count = done.filter(Boolean).length;
  const pct = Math.round((count / steps.length) * 100);

  return (
    <div className="grid items-start gap-10 md:grid-cols-[300px_minmax(0,1fr)]">
      <div className="rounded-2xl bg-surface p-6 shadow-lift md:sticky md:top-22">
        <div className="mb-3 flex items-baseline justify-between">
          <span>Your progress</span>
          <span className="font-display text-lead font-[650] tabular-nums">
            {count} / {steps.length}
          </span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={count}
          aria-label="Roadmap steps done"
        >
          <span
            className="block h-full rounded-full bg-accent-2 transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-3 text-small text-muted">Tick a step when you finish it. It is saved in this browser.</p>
      </div>

      <ol className="roadmap relative grid gap-2">
        <span className="absolute top-7 bottom-7 left-[25px] w-[3px] bg-line" aria-hidden="true">
          <span className="roadmap-fill block h-full origin-top bg-accent" />
        </span>
        {steps.map((s, i) => (
          <li className="roadmap-step" key={s.title}>
            <label className="relative flex cursor-pointer items-start gap-4 rounded-2xl py-3 pr-4 pl-2 transition-colors hover:bg-surface">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={done[i]}
                onChange={() => toggle(i)}
              />
              <span
                className={`relative z-1 grid size-9.5 flex-none place-items-center rounded-full border-3 font-bold transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent ${
                  done[i] ? "border-accent-2 bg-accent-2 text-on-accent" : "border-line-strong bg-bg"
                }`}
                aria-hidden="true"
              >
                {done[i] ? "✓" : i + 1}
              </span>
              <span className="flex flex-col">
                <span className="font-display text-lead font-[650]">{s.title}</span>
                <span className="text-muted">{s.items}</span>
              </span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}
