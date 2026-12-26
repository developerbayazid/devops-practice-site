// Class lists shared by several components.

const button =
  "inline-flex items-center justify-center rounded-full border-2 font-semibold transition-colors disabled:cursor-default disabled:opacity-55";

export const btn = {
  primary: `${button} min-h-13 border-transparent bg-btn px-6.5 text-btn-text hover:bg-btn-hover`,
  primarySmall: `${button} min-h-10.5 border-transparent bg-btn px-4.5 text-small text-btn-text enabled:hover:bg-btn-hover`,
  ghost: `${button} min-h-13 border-line-strong px-6.5 hover:border-ink`,
  ghostSmall: `${button} min-h-10.5 border-line-strong px-4.5 text-small hover:border-ink`,
};

export const tab =
  "inline-flex min-h-10.5 flex-none items-center gap-2 rounded-full border border-line-strong bg-surface px-4.5 text-small font-semibold transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg aria-selected:border-ink aria-selected:bg-ink aria-selected:text-bg";

// One swipeable row on phones, wrapping from there up.
export const tabRow =
  "mb-6 flex gap-2 max-sm:-mx-gutter max-sm:overflow-x-auto max-sm:px-gutter max-sm:py-1 max-sm:[scrollbar-width:none] sm:flex-wrap";

export const copyButton =
  "flex-none rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-small text-terminal-text hover:bg-white/20";
