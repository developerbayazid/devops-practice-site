"use client";

import { useEffect, useState } from "react";

import { groups, topics, type Group } from "@/lib/topics";
import { tab, tabRow } from "@/lib/ui";
import TopicIcon from "./TopicIcon";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Topics() {
  const [active, setActive] = useState<"All" | Group>("All");
  const [open, setOpen] = useState<string | null>(null);

  // Card heights change with the filter, so scroll positions below need a refresh.
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => window.clearTimeout(id);
  }, [active, open]);

  const shown =
    active === "All" ? topics : topics.filter((t) => t.group === active);

  return (
    <>
      <div className={tabRow} role="toolbar" aria-label="Filter topics">
        {groups.map((g) => {
          const count =
            g === "All"
              ? topics.length
              : topics.filter((t) => t.group === g).length;
          return (
            <button
              key={g}
              type="button"
              className={`tab ${tab}`}
              aria-pressed={active === g}
              onClick={() => {
                setActive(g);
                setOpen(null);
              }}
            >
              {g}
              <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] items-start gap-4" aria-live="polite">
        {shown.map((t, i) => {
          const isOpen = open === t.name;
          const panelId = `idea-${t.name.replace(/\W+/g, "-").toLowerCase()}`;
          return (
            <article
              className={`topic-card animate-fade-in rounded-2xl border bg-[color-mix(in_srgb,var(--hue)_7%,var(--surface))] transition-[border-color,box-shadow] hover:border-(--hue) hover:shadow-lift ${
                isOpen ? "border-(--hue) shadow-lift" : "border-[color-mix(in_srgb,var(--hue)_24%,var(--line))]"
              }`}
              key={`${active}-${t.name}`}
              style={
                {
                  animationDelay: `${i * 25}ms`,
                  "--hue": `var(--hue-${t.group.replace(/\W+/g, "").toLowerCase()})`,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                className="w-full rounded-2xl px-6 pt-6 pb-4 text-left"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : t.name)}
              >
                <span className="mb-4 flex items-start justify-between">
                  <TopicIcon group={t.group} />
                  <span
                    className={`grid size-7 place-items-center rounded-full border leading-none transition-[rotate,background-color] ${
                      isOpen ? "rotate-45 border-(--hue) bg-(--hue) text-surface" : "border-line-strong"
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </span>
                <span className="block text-small font-semibold text-(--hue)">{t.group}</span>
                <h3>{t.name}</h3>
                <p className="mt-1 text-muted">{t.text}</p>
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-400 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                id={panelId}
              >
                <div className={`overflow-hidden px-6 transition-[visibility] duration-400 ${isOpen ? "visible pb-6" : "invisible"}`}>
                  <span className="text-small font-bold text-(--hue)">Practice idea</span>
                  <p className="mt-0.5">{t.idea}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
