import type { Group } from "@/lib/topics";

// Small line icons, one per area. Each one moves a little when its card is
// hovered or focused (see .ti-* rules in globals.css).
export default function TopicIcon({ group }: { group: Group }) {
  const common = {
    viewBox: "0 0 40 40",
    width: 36,
    height: 36,
    "aria-hidden": true,
    className: `ti ti-${group.replace(/\W+/g, "").toLowerCase()}`,
  } as const;

  switch (group) {
    case "Linux":
      return (
        <svg {...common}>
          <rect x="4" y="7" width="32" height="26" rx="4" className="ti-frame" />
          <path d="M10 16 L15 20 L10 24" className="ti-line" />
          <rect x="18" y="23" width="9" height="2.5" rx="1" className="ti-fill ti-cursor" />
        </svg>
      );
    case "AWS":
      return (
        <svg {...common}>
          <path d="M11 29 a7 7 0 0 1 0 -14 a10 10 0 0 1 19 3 a6 6 0 0 1 0 11 z" className="ti-frame" />
          <path d="M20 26 V18 M16.5 21.5 L20 18 L23.5 21.5" className="ti-line ti-up" />
        </svg>
      );
    case "Containers":
      return (
        <svg {...common}>
          <rect x="6" y="24" width="12" height="9" rx="2" className="ti-frame" />
          <rect x="21" y="24" width="12" height="9" rx="2" className="ti-frame" />
          <rect x="13.5" y="12" width="12" height="9" rx="2" className="ti-frame ti-top" />
          <path d="M4 36 H36" className="ti-line" />
        </svg>
      );
    case "CI/CD":
      return (
        <svg {...common}>
          <g className="ti-spin">
            <path d="M29 14 A11 11 0 0 0 10 16" className="ti-line" />
            <path d="M11 26 A11 11 0 0 0 30 24" className="ti-line" />
            <path d="M8 11 V17 H14 M32 29 V23 H26" className="ti-line" />
          </g>
        </svg>
      );
    case "IaC":
      return (
        <svg {...common}>
          <path d="M10 5 H24 L31 12 V35 H10 Z" className="ti-frame" />
          <path d="M15 18 H26 M15 23 H23 M15 28 H26" className="ti-line ti-draw" />
        </svg>
      );
    case "Observability":
      return (
        <svg {...common}>
          <path d="M5 33 H35 M5 33 V6" className="ti-frame" />
          <path d="M8 27 L15 20 L20 24 L27 13 L33 17" className="ti-line ti-draw" />
        </svg>
      );
    case "Security":
      return (
        <svg {...common}>
          <path d="M20 5 L32 10 V19 C32 27 26 32 20 35 C14 32 8 27 8 19 V10 Z" className="ti-frame" />
          <path d="M14.5 20 L18.5 24 L26 16" className="ti-line ti-draw" />
        </svg>
      );
  }
}
