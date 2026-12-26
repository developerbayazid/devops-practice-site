"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const stages = [
  {
    name: "Commit",
    text: "Push your change to the main branch.",
    command: "git push origin main",
  },
  {
    name: "Build",
    text: "Install packages and build the static site into out/.",
    command: "npm ci && npm run build",
  },
  {
    name: "Test",
    text: "Type-check the code before it goes anywhere.",
    command: "npx tsc --noEmit",
  },
  {
    name: "Deploy",
    text: "Copy the new files to the folder Nginx serves.",
    command: "sudo cp -r out/* /var/www/devops-practice-site/",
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
    <div className="pipeline" ref={root}>
      <div className="pipeline-head">
        <span className={`pipeline-state${done ? " ok" : ""}`}>
          {running ? "Running…" : done ? "Deployed" : "Idle"}
        </span>
        <button
          type="button"
          className="btn primary small"
          onClick={run}
          disabled={running}
        >
          {done ? "Run again" : "Run pipeline"}
        </button>
      </div>

      <div className="pipeline-track" aria-hidden="true">
        <span
          style={{
            transform: `scaleX(${Math.max(0, reached) / (stages.length - 1)})`,
          }}
        />
      </div>

      <ol className="stages">
        {stages.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              className={`stage${i <= reached ? " reached" : ""}${
                i === current ? " current" : ""
              }`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            >
              <span className="stage-dot" aria-hidden="true">
                {i <= reached ? "✓" : i + 1}
              </span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="stage-detail" aria-live="polite">
        <p>{stage.text}</p>
        <div className="command">
          <code>{stage.command}</code>
          <button type="button" className="copy" onClick={copy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
