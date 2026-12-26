"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { btn, copyButton } from "@/lib/ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const stages = [
  {
    name: "Commit",
    text: "Push your change to the main branch.",
    command: "git push origin main",
  },
  {
    name: "Build",
    text: "Install packages and build the app.",
    command: "npm ci && npm run build",
  },
  {
    name: "Test",
    text: "Type-check the code before it goes anywhere.",
    command: "npx tsc --noEmit",
  },
  {
    name: "Deploy",
    text: "Restart the app so PM2 serves the new build.",
    command: "pm2 restart devops-practice-site",
  },
  {
    name: "Live",
    text: "Check the server answers, then look at the version on this page.",
    command: "curl -I http://YOUR_SERVER_IP",
  },
];

const STEP_MS = 700;

export default function Pipeline() {
  const [current, setCurrent] = useState(0);
  const [reached, setReached] = useState(-1);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const timers = useRef<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const runRef = useRef<() => void>(() => {});

  // Run the pipeline once by itself when it scrolls into view.
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 70%",
        once: true,
        onEnter: () => runRef.current(),
      });
    },
    { scope: root },
  );

  useEffect(() => {
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  function run() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setReached(stages.length - 1);
      setCurrent(stages.length - 1);
      return;
    }
    setRunning(true);
    setReached(-1);
    stages.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setReached(i);
          setCurrent(i);
          if (i === stages.length - 1) setRunning(false);
        }, (i + 1) * STEP_MS),
      );
    });
  }

  runRef.current = run;

  async function copy() {
    try {
      await navigator.clipboard.writeText(stages[current].command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  const stage = stages[current];
  const done = reached === stages.length - 1 && !running;

  return (
    <div ref={root}>
      <div className="mb-6 flex items-center justify-between">
        <span className={`font-semibold ${done ? "text-accent-2" : "text-muted"}`}>
          {running ? "Running…" : done ? "Deployed" : "Idle"}
        </span>
        <button
          type="button"
          className={btn.primarySmall}
          onClick={run}
          disabled={running}
        >
          {done ? "Run again" : "Run pipeline"}
        </button>
      </div>

      <div className="mb-4 h-1 overflow-hidden rounded bg-line" aria-hidden="true">
        <span
          className="block h-full origin-left bg-accent transition-transform duration-500"
          style={{
            transform: `scaleX(${Math.max(0, reached) / (stages.length - 1)})`,
          }}
        />
      </div>

      <ol className="grid gap-3 sm:grid-cols-3 md:grid-cols-5">
        {stages.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-semibold transition-colors ${
                i === current ? "border-accent bg-surface" : "border-transparent bg-surface-2"
              }`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            >
              <span
                className={`grid size-7 flex-none place-items-center rounded-full border text-small ${
                  i <= reached ? "border-accent bg-accent text-on-accent" : "border-line-strong"
                }`}
                aria-hidden="true"
              >
                {i <= reached ? "✓" : i + 1}
              </span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-6" aria-live="polite">
        <p className="mb-3 text-muted">{stage.text}</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-terminal py-3.5 pr-4 pl-5 font-mono text-small text-terminal-text">
          <code className="min-w-0 overflow-x-auto whitespace-nowrap">{stage.command}</code>
          <button type="button" className={copyButton} onClick={copy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
