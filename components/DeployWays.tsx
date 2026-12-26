"use client";

import { useState } from "react";

import { copyButton, tab, tabRow } from "@/lib/ui";

const ways = [
  {
    id: "pm2",
    name: "EC2 + PM2",
    text: "Build the app and let PM2 run it on port 3000. PM2 restarts it if it crashes and after a reboot.",
    commands: [
      "npm ci && npm run build",
      "sudo npm install -g pm2",
      "pm2 start npm --name devops-practice-site -- start",
      "pm2 save && pm2 startup",
    ],
  },
  {
    id: "nginx",
    name: "Nginx in front",
    text: "Nginx listens on ports 80 and 443 and passes requests to the app on localhost:3000.",
    commands: [
      "# location / { proxy_pass http://localhost:3000; }",
      "sudo nginx -t && sudo systemctl reload nginx",
      "sudo certbot --nginx -d your-domain.com",
    ],
  },
  {
    id: "docker",
    name: "Docker",
    text: "Write a Dockerfile for this site, build the image and run it anywhere.",
    commands: [
      "docker build -t devops-practice-site --build-arg NEXT_PUBLIC_APP_VERSION=v2 .",
      "docker run -d --name practice -p 80:3000 devops-practice-site",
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
    <div>
      <div className={tabRow} role="tablist" aria-label="Ways to deploy">
        {ways.map((w) => (
          <button
            key={w.id}
            type="button"
            role="tab"
            id={`tab-${w.id}`}
            className={tab}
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
        className="animate-fade-in"
        id="deploy-panel"
        role="tabpanel"
        aria-labelledby={`tab-${way.id}`}
        key={way.id}
      >
        <p className="mb-4 max-w-[40em] text-muted">{way.text}</p>
        <div className="overflow-hidden rounded-2xl bg-terminal text-terminal-text shadow-lift">
          <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5">
            <span className="size-3 rounded-full bg-[#ff6b6b]" aria-hidden="true" />
            <span className="size-3 rounded-full bg-[#ffc24b]" aria-hidden="true" />
            <span className="size-3 rounded-full bg-[#4be3c1]" aria-hidden="true" />
            <button type="button" className={`ml-auto ${copyButton}`} onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto px-5 pt-4 pb-6 font-mono text-small leading-loose">
            {way.commands.map((c) => (
              <code key={c} className={c.startsWith("#") ? "text-[#9298c4]" : undefined}>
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
