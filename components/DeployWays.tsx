"use client";

import { useState } from "react";

const ways = [
  {
    id: "nginx",
    name: "EC2 + Nginx",
    text: "Build once and let Nginx serve the static files. The lightest way to run it.",
    commands: [
      "npm ci && npm run build",
      "sudo cp -r out/* /var/www/devops-practice-site/",
      "sudo nginx -t && sudo systemctl reload nginx",
    ],
  },
  {
    id: "pm2",
    name: "EC2 + PM2",
    text: "Run it as a Node server under PM2, with Nginx in front as a reverse proxy.",
    commands: [
      '# first remove output: "export" from next.config.ts',
      "npm ci && npm run build",
      "pm2 start npm --name devops-practice-site -- start",
      "pm2 save && pm2 startup",
    ],
  },
  {
    id: "docker",
    name: "Docker",
    text: "Build an image from the Dockerfile in this repo and run it anywhere.",
    commands: [
      "docker build -t devops-practice-site --build-arg NEXT_PUBLIC_APP_VERSION=v2 .",
      "docker run -d --name practice -p 80:80 devops-practice-site",
    ],
  },
  {
    id: "vercel",
    name: "Vercel",
    text: "Import the repo in Vercel. Every push to main deploys a new version.",
    commands: [
      "# in Vercel: Add New → Project → import this repo",
      "# set NEXT_PUBLIC_APP_VERSION in Project Settings → Environment Variables",
      "git push origin main",
    ],
  },
];

export default function DeployWays() {
  const [active, setActive] = useState(ways[0].id);
  const [copied, setCopied] = useState(false);
  const way = ways.find((w) => w.id === active) ?? ways[0];

  async function copy() {
    const text = way.commands.filter((c) => !c.startsWith("#")).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="deploy-ways gsap-in">
      <div className="tabs" role="tablist" aria-label="Ways to deploy">
        {ways.map((w) => (
          <button
            key={w.id}
            type="button"
            role="tab"
            id={`tab-${w.id}`}
            className="tab"
            aria-selected={w.id === active}
            aria-controls="deploy-panel"
            tabIndex={w.id === active ? 0 : -1}
            onClick={() => {
              setActive(w.id);
              setCopied(false);
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const i = ways.findIndex((x) => x.id === active);
              const n =
                (i + (e.key === "ArrowRight" ? 1 : -1) + ways.length) %
                ways.length;
              setActive(ways[n].id);
              document.getElementById(`tab-${ways[n].id}`)?.focus();
            }}
          >
            {w.name}
          </button>
        ))}
      </div>
      <div
        className="deploy-panel"
        id="deploy-panel"
        role="tabpanel"
        aria-labelledby={`tab-${way.id}`}
        key={way.id}
      >
        <p>{way.text}</p>
        <div className="terminal">
          <div className="terminal-bar">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <button type="button" className="copy" onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre>
            {way.commands.map((c) => (
              <code key={c} className={c.startsWith("#") ? "comment" : undefined}>
                {c.startsWith("#") ? c : `$ ${c}`}
                {"\n"}
              </code>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}
