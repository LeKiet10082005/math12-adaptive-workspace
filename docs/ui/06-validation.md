# UI validation record

## Automated validation

- Backend: 5/5 tests passed.
- Frontend production build: passed.
- Playwright: 18/18 tests passed.
- Axe: 0 serious/critical violations across primary screens.
- Lighthouse production login: Accessibility 100, Performance 100.

## Strong route coverage

Tested at 1440, 1024, 768 and 390px:

- `/`
- `/progress`
- `/course/K`
- `/chapter/K/KA`
- `/chapter/I/IA`
- `/topic/IA1/I/IA`
- Teacher dashboard `/class`

The suite verifies horizontal overflow, overlap across text and interactive elements, clipping, sticky-header coverage, login validation, account-menu keyboard behavior, workspace tabs and display titles.

## Screenshot review

Final screenshots are in `docs/ui/screenshots/final-fix/`. The login, student home, progress, course, chapter, workspace and teacher dashboard images were opened at 1440px and 390px. No remaining account/sidebar overlap or unintended text cut was observed.

## Uncertain areas

- Lighthouse was run for the login route only. Authenticated student and teacher routes require live API/session setup not available in the Lighthouse process.
- The static display-title map covers the taxonomy IDs present in the repository seed/sync data. Newly added unknown API IDs fall back to the raw API name and must receive an explicit display title mapping.
- PDF load failure is detected by iframe `onError`; a browser may report an HTTP 404 differently, so production PDF URL monitoring should be verified against the real backend.
