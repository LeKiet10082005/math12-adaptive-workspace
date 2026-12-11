# Phase 1 — Design system specification

## Visual principles

- Keep a quiet, light canvas for sustained study. Use blue for primary action and navigation; reserve green, amber and red for semantic status.
- Group by task: page heading, action/filter row, content section, then supporting detail. Use whitespace and borders before adding decorative surfaces.
- Preserve long Vietnamese course/chapter/topic names with wrapping; never truncate the only identifying label.
- Use one visible status label plus an icon/shape; color alone must not carry meaning.
- Reduce or remove nonessential motion under `prefers-reduced-motion`.

## Tokens

The values below are design targets. Keep the canonical CSS custom properties in one stylesheet and expose matching Tailwind aliases only where JSX utility classes need them.

| Token | Value | Use |
| --- | --- | --- |
| `--color-canvas` | `#F6F8FB` | App background |
| `--color-surface` | `#FFFFFF` | Cards, panels and menus |
| `--color-surface-muted` | `#F1F5F9` | Secondary panel/header |
| `--color-ink` | `#142033` | Main text |
| `--color-muted` | `#526174` | Secondary text (verify contrast in context) |
| `--color-line` | `#D8E0EA` | Borders and dividers |
| `--color-primary` | `#2457C5` | Main action and active navigation |
| `--color-primary-hover` | `#19469F` | Hover/pressed primary |
| `--color-success` | `#18794E` | Submitted/saved/success |
| `--color-warning` | `#8A4B08` | Incomplete/attention |
| `--color-danger` | `#B42318` | Error/destructive |
| `--font-sans` | Inter, then system sans-serif | All UI and Vietnamese copy |
| `--text-xs / sm / base / lg / xl / 2xl` | 12 / 14 / 16 / 18 / 22 / 30 px | Metadata through page headings; primary text ≥14 px |
| `--space-1…8` | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 px | Consistent 4px-based spacing |
| `--radius-control / card / panel` | 8 / 12 / 16 px | Inputs, cards and larger regions |
| `--shadow-card` | `0 1px 3px rgb(20 32 51 / 8%)` | Subtle elevation only |
| `--focus-ring` | 3px primary outline + 2px offset | Keyboard focus |

Numeric values (score, completion, percentage, views, duration) use tabular numerals. Text uses a comfortable line-height around 1.5; math expressions use KaTeX if already rendered by the content, and are not inserted as raw HTML.

## Component catalogue

| Component | Variants / states | Usage rule |
| --- | --- | --- |
| Button | primary, secondary, quiet, danger; default, hover, focus, disabled, loading | One primary action per region; show busy text and prevent double submission. |
| Text input / select | default, focus, invalid, disabled, populated | Persistent label; error connected by `aria-describedby`; preserve entered values on error. |
| Breadcrumb | links + current page | Include strand/course ID before repeated chapter labels. |
| Course tree item | default, hover, active, expanded, selected | Clearly expose disclosure state; use actual course tree. |
| Tabs | idle, hover, focus, selected, disabled/locked | Use tab semantics when panels switch in place; explain lock in visible text. |
| Badge | neutral, progress, submitted, locked, error | Icon/text accompanies color; do not represent missing values as zero. |
| KPI card | value, label, sample/denominator, optional action | Value is prominent; note its source and observation count. |
| Data table | sorting, filter, pagination, empty, loading, error | Mobile labels persist. Export only the visible filtered result set. |
| Dialog | confirmation, alert; open/closed, busy | Focus enters dialog, Escape handling is explicit, focus returns to trigger. |
| Toast/inline alert | success, info, warning, error | Important submission outcomes remain inline until understood; toast is supplemental. |
| Skeleton / empty state | loading, no data, not configured, failed | Each state has distinct copy and a next action when one is possible. |
| Progress indicator | 0–100%, indeterminate | Has a text label/value; distinguish completion from score. |
| Chart | populated (≥3 comparable values), insufficient data, empty | Label metric, source, period/sample. Avoid a line chart for 1–2 data points. |
| PDF panel | selected, loading, unavailable, failed, locked answer | Error and missing-file states do not silently embed the application HTML. |
| Answer item | unanswered, selected, invalid, disabled/submitted | Labels and touch targets are large enough; selection is keyboard operable. |

## Responsive behavior

| Viewport | Layout behavior |
| --- | --- |
| 360 px | Single-column shell; navigation drawer; workspace switches between “Đề” and “Phiếu trả lời”; 44px controls; no page-level horizontal overflow. |
| 768 px | Compact navigation and two-column KPI grids; course/sidebar may collapse; workspace can switch panels if side-by-side becomes cramped. |
| 1280 px | Persistent navigation rail/sidebar; dashboard sections use 2–4 columns; workspace shows PDF/answer panels side-by-side. |
| 1920 px | Centered readable content width; do not stretch body copy or answer fields across the full viewport. |

## Accessibility and interaction states

- All interactive controls support keyboard access and a visible focus ring; focus is not suppressed.
- Inputs and answer controls have programmatic names. Validation identifies the field/part and offers a recovery action.
- Empty, loading, error, success and disabled states must remain distinguishable without color alone.
- Respect reduced-motion preference and use no animation as the sole loading signal.
- Confirm before irreversible submit; state unanswered item count. On failed submit, keep the local draft and restore an editable state.

The conservative color and consistent status guidance is informed by 08-UIDesign.pdf, pp. 9–11 and 29. The palette and numeric thresholds are product decisions to verify against the NFR contrast targets, not copied values from the lecture slides.

## Phase A/B visual tokens

The canonical implementation is in `frontend/src/design-system.css`. The visual refresh uses:

| Token | Value | Purpose |
|---|---:|---|
| `--canvas` | `#F6F8FF` | Page background |
| `--surface` | `#FFFFFF` | Cards and panels |
| `--ink` | `#0B1B4D` | Primary text |
| `--muted` | `#4D5D7A` | Secondary text, at least 13 px |
| `--line` | `#DBE4F3` | Thin borders |
| `--primary` | `#2447D6` | Main blue |
| `--blue-light` | `#3B82F6` | Blue gradient endpoint |
| `--navy` | `#0B1B4D` | Navy text and dark surfaces |
| `--amber` | `#FFB02E` | Secondary CTA and warm emphasis |
| `--radius-card` | `20px` | Cards and major panels |
| `--shadow-card` | Multi-layer soft blue shadow | Depth without heavy borders |

Blue is the only global brand color. Blue, violet, amber, cyan and red tones may identify separate course families, but success, warning and error must additionally use text and an icon. Green/red/yellow are reserved for state meaning.

Typography uses Be Vietnam Pro Vietnamese subset, with no negative heading tracking. Headings use at least `1.32` line-height and body copy `1.6`. Supporting text is at least `13px`; content text is at least `15px`. Interactive targets are at least `44px`.

Cards use 16–24px radii, 8px spacing rhythm, soft elevation and restrained 2–4px hover lift. Motion is disabled under `prefers-reduced-motion`. Login uses a blue mathematical SVG illustration drawn for this product, while the workspace uses a fixed sidebar that collapses into an icon rail and becomes a mobile two-tab document/answer switcher.

## Validation record

- Playwright: 8 tests passed, including 1440/1024/768/390px layout checks, logo lockup, serious/critical axe checks and screenshot capture.
- Axe: no serious or critical violations across the seven primary screens.
- Lighthouse production preview for login: Accessibility 100, Performance 100.
- Before/after screenshots are stored under `docs/ui/screenshots/before/` and `docs/ui/screenshots/after/`.

## Final-fix validation

- Playwright: 18 tests passed across login, account menu, sidebar, workspace tabs, display titles, four viewport sizes and axe.
- Strong overlap test checks text and interactive elements at 1440/1024/768/390px.
- Axe: 0 serious/critical violations.
- Lighthouse production login: Accessibility 100, Performance 100.
- Final real-route screenshots: `docs/ui/screenshots/final-fix/`.
