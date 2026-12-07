# Portfolio monorepo tasks. Run `just` to list them.

set windows-shell := ["pwsh.exe", "-NoLogo", "-NoProfile", "-Command"]

app := "apps/portfolio"

default:
    @just --list

# Install all workspace dependencies and the Playwright browser
install:
    bun install
    just e2e-install

# Download Chromium into apps/portfolio/.playwright (CI passes --with-deps)
e2e-install *args:
    bun run --cwd {{app}} e2e:install {{args}}

# Run the portfolio app in dev mode
dev:
    bun run --cwd {{app}} dev

# Production build of the portfolio app
build:
    bun run --cwd {{app}} build

# Component previews for @portfolio/ui
storybook:
    bun run --cwd packages/ui storybook

# Unit and component tests (Vitest)
test:
    bunx vitest run

# End-to-end and accessibility tests against the built app
e2e:
    bun run --cwd {{app}} e2e

# Biome lint + format check
lint:
    bunx biome check .

# Type-check every workspace
typecheck:
    bun run --filter '*' typecheck

# Repository guard scripts (raw colours, asset sizes)
guards:
    bun scripts/check-hex.ts
    bun scripts/check-assets.ts

# The full gate: run before every commit
check: lint typecheck guards test build e2e
