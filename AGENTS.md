# AGENTS.md

## Stack (do not add tools outside this list)

Next.js App Router, @base-ui/react, Tailwind CSS v4, three + @react-three/fiber + drei,
zod, Biome, Vitest, Playwright + axe, Storybook, bun workspaces, just.

## Boundaries

- apps/* import packages/_. packages/_ never import apps/*.
- Only packages/ui imports @base-ui/react.
- Personal text lives only in packages/content. No text literals in components.

## Styling

- Raw values only in packages/tokens/src/tokens.css. No hex, px radius, or font names elsewhere.
- Use semantic Tailwind classes: bg-primary, text-muted, rounded-button.
- Style Base UI state with data variants (data-[open]:), not React state.
- Olive (#6B7A3A) is for lines and rings only, never text under 24px.

## Components

- One folder per component: .tsx, .stories.tsx, .test.tsx, index.ts.
- "use client" at the top of every file that imports Base UI.
- Use the render prop for element changes. Never asChild. Never forwardRef.
- Variants with cva. className merged with cn().
- Add a component to packages/ui only when two or more sections need it.

## Accessibility

- Real <button> and <a href>. Never onClick on a div.
- Visible :focus-visible on every control. Touch targets 44px minimum.
- Respect prefers-reduced-motion everywhere, including the 3D scene.
- Every canvas has an HTML alternative.

## Workflow

- Run `just check` before every commit. Do not commit if it fails.
- One component or one section per commit.
- Stop and ask before: adding a dependency, changing a token value,
  changing a schema, or deleting a file you did not create.
