# Holiday mode

Read this before changing a seasonal theme, its decorations, or the Settings
switch, or before adding a holiday.

Holiday mode is the name for the whole feature in code and docs. People only see
each theme's own name: Halloween mode or Christmas mode.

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
into the holiday in season, from one table of start and end days. Halloween runs
from October 1 through October 31. Christmas runs from November 1 through
January 1, and January 1 belongs to the season that started the year before. The
Settings **Seasonal** section exists only while a holiday is in season, and
takes its title, description, and icon from the theme.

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
headline, the celebration layer, the fall of its pieces (`falling-pieces.ts`
holds their paths), and the sheet edge.

## Theme

`AppShell` sets `data-holiday` to the theme's id on `.app-frame`. Rules that
must reach portaled sheets, menus, toasts, or the outgoing copy of a month slide
key off `:root:has(.app-frame[data-holiday])`; the sign-in page and app icon
never change.

- Blue becomes evergreen for Christmas and deep purple for Halloween through the
  `--blue*` tokens. Translucent brand blue is written
  `rgb(var(--blue-rgb) / x%)`, never as a literal, so it follows.
- Pale blue tints are literals in their own files, and `base.css` lists each
  selector that needs the holiday's tint. Add a new tinted surface there too.
- Colors that carry money meaning stay: Over budget red, income green, and each
  category's tone. Planned is dark gold at Christmas, because evergreen beside
  the green Available was hard to tell apart; Halloween keeps it purple.
- The page background is frosted at Christmas, so white snow shows, and pale
  lavender at Halloween, whose hills and house stay light enough for the section
  labels that scroll over them. The header stays white, which leaves the iOS
  status bar area alone.
- The budget, transaction, and income lists become white cards, because their
  opaque rows would otherwise read as strips over the backdrop. Their overflow
  is `clip`, not `hidden`, so they never become scroll containers.

## Header scenes

`HolidayHeaderScene` draws `TopBarScene` in the main top bar and
`PageHeaderScene` in a slide-in page's header, from each holiday's
`header-scenes.tsx`. Both stand on the header's bottom edge, behind its text and
buttons, and are still images.

- A slide-in page's scene moves up by the collapse distance, on the same scroll
  timeline as the trim, or from `--navigation-detail-header-collapse-y` while
  script drives the motion, as in a rename. What stands within 44 px of the
  ground therefore stays in the collapsed bar, and anything higher slides off
  the top. The scroll-driven rule sets `--holiday-header-collapse: 0` as its
  resting value, because a page too short to scroll has no active timeline and
  would otherwise show its scene already collapsed.
- The header background stays white. The hill is darker than the page below it
  and dips in the middle, so the countdown stays on white.
- Characters are solid so the hill does not show through them, except the ghost
  and the snowman, which are slightly see-through.
- `PineTree` takes a `snowOutline` here, because white snow vanishes on the
  white header.

## Christmas decorations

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

## Halloween decorations

Halloween is inline SVG and CSS in `src/components/holiday/halloween/`, and its
tone is cute rather than frightening. It fills the same slots as Christmas, so
the placement and motion rules above hold for it too.

- **Backdrop** (`backdrop.tsx`): two tiled layers of drifting leaves around a
  moon, a small house, and hills. The two ghosts are separate elements rather
  than part of the hills' SVG, so bobbing moves a layer and never redraws it.
- **Pumpkin patch** (`pumpkins.tsx`): one jack-o'-lantern for each day of
  October, up to 31.
- **Bunting** (`bunting.tsx`): pumpkins, ghosts, and candy corn. The base string
  draws all of them unlit, and one lit layer for each kind fades over it in
  turn.
- **Summary cards** have a cobweb in the top corner. Budget's arc is candy corn,
  and faint bats cross behind it for 9 s of every 45 s.
- **Witch hats** sit on the logo and on Better Buddy, who also wears a cape. A
  cauldron replaces his spaceship's hull.
- **Celebration**: falling candy, when left to budget reaches zero and when the
  app opens on October 31.
- **Pull to refresh** shows a pumpkin, and three ghosts peek over each sheet's
  top edge.

Reduce Motion holds the leaves and ghosts still, keeps the bunting lit, and
hides the bats and the celebration.
