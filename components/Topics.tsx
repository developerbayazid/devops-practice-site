"use client";

import { useEffect, useState } from "react";

import { groups, topics, type Group } from "@/lib/topics";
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
      <div className="tabs" role="toolbar" aria-label="Filter topics">
        {groups.map((g) => {
          const count =
            g === "All"
              ? topics.length
              : topics.filter((t) => t.group === g).length;
          return (
            <button
              key={g}
              type="button"
              className="tab"
              aria-pressed={active === g}
              onClick={() => {
                setActive(g);
                setOpen(null);
              }}
            >
              {g}
              <span className="tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid" aria-live="polite">
        {shown.map((t, i) => {
          const isOpen = open === t.name;
          const panelId = `idea-${t.name.replace(/\W+/g, "-").toLowerCase()}`;
          return (
            <article
              className={`card topic-card${isOpen ? " is-open" : ""}`}
              key={`${active}-${t.name}`}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <button
                type="button"
                className="card-button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : t.name)}
              >
                <span className="card-top">
                  <TopicIcon group={t.group} />
                  <span className="card-plus" aria-hidden="true">
                    +
                  </span>
                </span>
                <span className="card-tag">{t.group}</span>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </button>
              <div className="idea" id={panelId}>
                <div className="idea-inner">
                  <span className="idea-label">Practice idea</span>
                  <p>{t.idea}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
