"use client";

/**
 * The game-mode on/off switch: a real <button role="switch"> with its label
 * inside, so the whole pill is one 44px-tall target. Styled from aria-checked,
 * not React state: a sunken clay track with an embossed thumb that slides
 * across when on.
 */
export function GameSwitch({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      data-hover-silent
      aria-checked={checked}
      onClick={onToggle}
      className="group inline-flex min-h-11 items-center gap-3 rounded-button bg-surface-raised/85 px-3 font-ui text-sm text-text shadow-emboss-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className="relative h-6 w-11 shrink-0 rounded-full border border-primary-active bg-surface shadow-emboss-pressed transition-colors duration-fast group-aria-checked:border-primary-deep group-aria-checked:bg-primary"
      >
        <span className="absolute top-0.5 left-0.5 size-[1.125rem] rounded-full bg-surface-raised shadow-emboss-soft transition-transform duration-fast ease-out group-aria-checked:translate-x-5 motion-reduce:transition-none" />
      </span>
    </button>
  );
}
