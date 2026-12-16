# Holiday mode

Read this before changing a seasonal theme, its decorations, or the Settings
switch, or before adding a holiday.

## Rules

- A theme decorates and never changes what the app does. Decorations are hidden
  from assistive technology, take no pointers, and sit in a `HolidayBoundary`,
  so one that throws is replaced by the app's usual look.
- With the mode off the app must look exactly as it does without it, with
  nothing left in the document.
- App components name no holiday. They render a slot from
  `src/components/holiday/holiday-slot.tsx` or read `useHoliday()`, which is
  `null` when no theme is showing. Only the theme's own folder and stylesheet
  know which holiday it is.

## Season and preference

`holidaySeason` in `src/domain/holiday.ts` turns a date in `America/Chicago`
into the holiday in season, from one table of start and end days. Christmas runs
from November 1 through January 1, and January 1 belongs to the season that
started the year before. The Settings **Seasonal** section exists only while a
holiday is in season, and takes its title, description, and icon from the theme.

The choice is per device, in the `better-budget-holiday-v1` cookie. It holds the
season's key, such as `christmas-2026`, rather than "on", so a theme ends by
itself and is off again for the next holiday. The server passes the date and
cookie, so the first paint is already themed and every date-driven piece agrees
with it. `useHolidayMode` reads the date again each time the app returns to
view.

## Adding a holiday

1. Add its id to `HolidayId` and its days to `holidayCalendar`. The first
   matching entry wins if two overlap.
2. Create `src/components/holiday/<id>/index.ts` exporting a `HolidayTheme`
   (`theme.ts` documents each field), and list it in `themes.ts`. Every slot is
   optional; the app draws its usual self for any left out.
3. Create `src/app/styles/holiday/<id>.css`, imported after `base.css`. Set the
   `--blue*` and `--holiday-*` tokens on
   `:root:has(.app-frame[data-holiday='<id>'])`, and prefix its classes with the
   holiday's id.

`base.css` is shared by every holiday: which surfaces take the tint, the list
cards, where the backdrop and trim sit and how the trim follows the header, the
headline, the celebration layer, and the sheet edge.

## Theme

`AppShell` sets `data-holiday` to the theme's id on `.app-frame`. Rules that
must reach portaled sheets, menus, toasts, or the outgoing copy of a month slide
key off `:root:has(.app-frame[data-holiday])`; the sign-in page and app icon
never change.

- Blue becomes evergreen through the `--blue*` tokens. Translucent brand blue is
  written `rgb(var(--blue-rgb) / x%)`, never as a literal, so it follows.
- Pale blue tints are literals in their own files, and `base.css` lists each
  selector that needs a green one. Add a new tinted surface there too.
- Colors that carry money meaning stay: Over budget red, income green, and each
  category's tone. Planned is dark gold, because evergreen beside the green
  Available was hard to tell apart.
- The page background is frosted so white snow shows. The header stays white,
  which leaves the iOS status bar area alone.
- The budget, transaction, and income lists become white cards, because their
  opaque rows would otherwise read as strips over the snow. Their overflow is
  `clip`, not `hidden`, so they never become scroll containers.

## Decorations

Christmas is inline SVG and CSS in `src/components/holiday/christmas/`.

- **Snow and trees** (`backdrop.tsx`) sit in `.app-main` behind the scroll
  container, so they hold still under scrolling and month changes. Snow is two
  tiled layers moved only by `transform`, with no script per frame.
- **String lights** (`lights.tsx`) hang in front of the page content, so
  scrolling never hides them, from the lowest bar at the top: the header, or
  Budget's docked balance strip. On Budget the rail follows the strip's bottom
  edge from the same progress, through a named scroll timeline, or as a
  `follower` of `trackDockedSummary` where that is unsupported. The base strand
  draws every bulb unlit, and four groups of lit bulbs fade over it at different
  speeds, arranged so neighbors never blink together.
- **Summary cards** have a snow-capped top edge. Budget's arc is a candy cane,
  and a faint sleigh crosses behind it for 9 s of every 45 s.
- **Slide-in pages** (`NavigationDetail`: item, income source, and Organize)
  carry their own backdrop and lights. The lights hang from the header's drawn
  bottom edge through the title collapse, a rename, and the docked remaining
  strip, from the same scroll timeline and `--navigation-detail-header-drop`.
  The app's own snow and lights pause on phones while such a page covers them.
- **Santa hats** sit on the logo and on Better Buddy, who also wears a scarf.
  His are inside `.buddy-figure-art`, the element that floats and spins, so they
  turn with him. A sleigh replaces his spaceship's hull and keeps its beam, box,
  and timing, so the pickup works the same. His chat greeting and a few throw
  complaints are seasonal; his prompt and tools are not.
- **Countdown**: a line under the month counts down to Christmas, then greets.
  It is absolutely placed, so the header keeps its height.
- **Presents** (`presents.tsx`) gather under the decorated tree, one for each
  day of December up to 25.
- **Celebration**: a flurry of snowflakes, or gold confetti on December 31 and
  January 1. It plays when a change brings left to budget to exactly zero, once
  per visit to a month and never for a month that opens there, and when the app
  opens on December 25, December 31, or January 1.
- **Pull to refresh** shows a snowflake, which takes the ring's turn and spin.
- **Sheets** have a snow drift along the top edge, outside the sheet, so forms
  keep their layout.

Reduce Motion holds the snow still, keeps every bulb lit, and hides the sleigh
and the celebration.
