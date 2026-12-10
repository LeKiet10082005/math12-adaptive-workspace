# ADR 0001: Vietnamese typography and UI validation tools

- Status: Accepted
- Date: 2026-12-10

## Context

The product is Vietnamese-first, and the current display font causes stacked
diacritics to feel crowded in headings. The visual refresh also needs repeatable
responsive layout, accessibility, and performance checks across the core routes.

## Decisions

- Use the self-hosted **Be Vietnam Pro** package and import only its Vietnamese
  subset at the weights the interface uses. Keep a system sans-serif fallback.
- Add **Playwright Test** for route and viewport checks and screenshots,
  **@axe-core/playwright** for automated WCAG rule checks, and **Lighthouse** for
  the requested accessibility and performance audits. These are development
  tools only and do not enter the production bundle.

## Consequences

- The font files are part of the frontend build; this avoids a third-party font
  request and keeps layout metrics available to Lighthouse on first load.
- UI checks run against deterministic API fixtures so they do not need a live
  SQL Server or alter backend behavior.
- Lighthouse numbers depend on the local browser and machine. Keep the recorded
  command, viewport, and scores with the audit output rather than treating them
  as a production guarantee.
