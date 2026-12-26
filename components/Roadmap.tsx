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
    <div className="roadmap-wrap">
      <div className="progress gsap-in">
        <div className="progress-text">
          <span>Your progress</span>
          <span className="value">
            {count} / {steps.length}
          </span>
        </div>
        <div
          className="progress-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={count}
          aria-label="Roadmap steps done"
        >
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="hint">Tick a step when you finish it. It is saved in this browser.</p>
      </div>

      <ol className="roadmap">
        <span className="roadmap-line" aria-hidden="true">
          <span className="roadmap-fill" />
        </span>
        {steps.map((s, i) => (
          <li className={`roadmap-step gsap-in${done[i] ? " done" : ""}`} key={s.title}>
            <label>
              <input
                type="checkbox"
                checked={done[i]}
                onChange={() => toggle(i)}
              />
              <span className="roadmap-dot" aria-hidden="true">
                {done[i] ? "✓" : i + 1}
              </span>
              <span className="roadmap-body">
                <span className="roadmap-title">{s.title}</span>
                <span className="roadmap-items">{s.items}</span>
              </span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}
