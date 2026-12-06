import type { Metadata } from "next";

// Temporary review page for phase 1. Removed at launch (phase 6).
export const metadata: Metadata = {
  title: "Tokens",
  robots: { index: false },
};

const colors = [
  { name: "bg", className: "bg-bg", note: "Page background" },
  { name: "surface", className: "bg-surface", note: "Cards, leaves, secondary buttons" },
  { name: "surface-raised", className: "bg-surface-raised", note: "Panels on surfaces" },
  { name: "text", className: "bg-text", note: "Body text" },
  { name: "muted", className: "bg-muted", note: "Secondary text, 6.5:1 on bg" },
  { name: "primary", className: "bg-primary", note: "Clay: primary buttons, pills, nodes" },
  { name: "primary-hover", className: "bg-primary-hover", note: "Primary hover" },
  { name: "primary-active", className: "bg-primary-active", note: "Primary pressed" },
  { name: "accent", className: "bg-accent", note: "Olive: lines, rings. ~3.6:1, no small text" },
  { name: "accent-soft", className: "bg-accent-soft", note: "Leaflets, secondary borders" },
  { name: "accent-text", className: "bg-accent-text", note: "Olive text, 4.5:1+ on cream" },
] as const;

const radii = [
  { name: "sm", className: "rounded-sm" },
  { name: "button", className: "rounded-button" },
  { name: "card", className: "rounded-card" },
  { name: "full", className: "rounded-full" },
] as const;

const fonts = [
  { name: "display", className: "font-display", sample: "Bitcount Grid Double" },
  { name: "ui", className: "font-ui", sample: "Bitcount Grid Double" },
  { name: "prose", className: "font-prose", sample: "Neuton" },
] as const;

const sizes = [
  { name: "xs", px: "12", className: "text-xs" },
  { name: "sm", px: "14", className: "text-sm" },
  { name: "base", px: "15", className: "text-base" },
  { name: "md", px: "17", className: "text-md" },
  { name: "lg", px: "22", className: "text-lg" },
  { name: "xl", px: "28", className: "text-xl" },
  { name: "2xl", px: "40", className: "text-2xl" },
  { name: "3xl", px: "56", className: "text-3xl" },
  { name: "hero", px: "clamp", className: "text-hero" },
] as const;

const durations = [
  { name: "fast", className: "duration-fast" },
  { name: "base", className: "duration-base" },
  { name: "slow", className: "duration-slow" },
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-xl">{title}</h2>
      {children}
    </section>
  );
}

export default function TokensPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12">
      <h1 className="font-display text-3xl">Design tokens</h1>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {colors.map((c) => (
            <li key={c.name} className="flex flex-col gap-2">
              <div className={`h-16 rounded-card border border-accent-soft ${c.className}`} />
              <code className="font-ui text-sm">{c.name}</code>
              <span className="text-sm text-muted">{c.note}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Radius">
        <ul className="flex flex-wrap gap-6">
          {radii.map((r) => (
            <li key={r.name} className="flex flex-col items-center gap-2">
              <div className={`size-20 border-2 border-accent bg-surface ${r.className}`} />
              <code className="font-ui text-sm">{r.name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Font">
        <ul className="flex flex-col gap-3">
          {fonts.map((f) => (
            <li key={f.name} className={`text-lg ${f.className}`}>
              <code className="mr-3 font-ui text-sm text-muted">{f.name}</code>
              {f.sample}: The quick brown fox jumps over the lazy dog
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type scale">
        <ul className="flex flex-col gap-3">
          {sizes.map((s) => (
            <li key={s.name} className="flex items-baseline gap-4">
              <code className="w-20 shrink-0 font-ui text-sm text-muted">
                {s.name} · {s.px}
              </code>
              <span className={`font-display ${s.className}`}>Aa Bb Cc</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Motion">
        <p className="text-muted">Hover a box to see its duration with ease-out.</p>
        <ul className="flex flex-wrap gap-6">
          {durations.map((d) => (
            <li key={d.name} className="flex flex-col items-center gap-2">
              <div
                className={`size-16 rounded-card bg-primary transition-transform ease-out hover:translate-x-6 ${d.className}`}
              />
              <code className="font-ui text-sm">{d.name}</code>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
