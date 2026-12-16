# Repository paths

Read this before working in an unfamiliar area of the codebase. It lists what
each high-impact file and directory owns; `AGENTS.md` holds the directory
overview and the navigation tips. Keep this list current when a file is added,
moved, renamed, or takes on a new responsibility.

- `src/domain/money.ts` — parsing, formatting, exact cent operations.
- `src/domain/money-expression.ts` — exact bigint evaluation of the calculator
  expressions money inputs accept.
- `src/domain/uuid.ts` — `createUuid()` for secure production and plain-HTTP LAN
  development.
- `src/domain/calendar.ts` — `APP_TIME_ZONE`, the default current-month key,
  month-date helpers.
- `src/domain/budget-calculations.ts` — authoritative and optimistic
  totals/carryover.
- `src/domain/types.ts` — snapshot and domain contracts.
- `src/db/schema.ts` — relational structure and database constraints.
- `src/db/index.ts` — PGlite/PostgreSQL selection and initialization.
- `src/db/household.ts` — single-household identity, owner bootstrap membership.
- `src/db/seed.ts` — development data for the current and previous month.
  Merchants, amounts, and structure are fixed; only the calendar months follow
  today's date.
- `src/server/mutation-schema.ts` — validated mutation contracts.
- `src/server/budget-service.ts` — the mutation entry point: idempotency
  receipts, the database transaction, cross-cutting month validation, the typed
  dispatcher, and error mapping.
- `src/server/budget-mutations/` — one module per mutation family, each handler
  taking a `MutationContext`: `plans.ts` (plan amount, carryover),
  `transactions.ts` (add/update/delete/undo, splits, cross-month moves),
  `income.ts` (plans and receipts), `structure.ts` (categories, items,
  archive/delete, reordering), `reassignment.ts` (moving an archived
  definition's activity and plan), `active-items.ts` (the shared
  archived-as-of-month condition), `month-operations.ts` (note, copy, clear,
  reset), `bill-reminders.ts` (bill settings and the per-month due-day
  override), `context.ts` (shared `MutationContext`/`ensureMonth`). Read only
  the family you are changing.
- `src/server/backup/` — the Settings JSON backup behind `/api/backup`.
  `schema.ts` validates the file (exact split sums, in-month dates, internal
  references), `export.ts` builds it, `import-replace.ts` clears the household's
  budget rows, and `import-merge.ts` plus `import-activity.ts` add whatever the
  household lacks. Replace is clear-then-merge inside one transaction.
- `src/server/month-snapshot/` — canonical month snapshot read path. `index.ts`
  is orchestration only; `queries.ts` holds every database read, `carryover.ts`
  the chronological carryover chains and balance derivation, `assemble.ts` the
  category, activity, deleted-transaction, and receipt view assembly. Only the
  viewed month loads plan rows with display columns and individual splits;
  earlier months load just the five columns carryover reads
  (`loadHistoricalPlanRows`) and spending already summed per monthly item by the
  database (`loadSpendTotals`), so a long carryover history never sends its
  transactions to Node. Verify any change here by comparing whole snapshots for
  every month before and after on a multi-year history with refunds, deleted and
  split transactions, carryover breaks, gap months, and negative balances.
- `src/server/bill-reminders/` — the bill reminder sender. `candidates.ts` loads
  enabled bills, their plan rows for the surrounding months, and which ones
  already have an expense; `index.ts` (`runBillReminders`) claims each alert in
  the delivery ledger and sends it; `scheduler.ts` is the 30-minute in-process
  loop that `src/instrumentation.ts` starts. The rules themselves are pure, in
  `src/domain/bill-reminders.ts`.
- `src/server/push/` — Web Push. `vapid.ts` generates and reads the
  database-held key pair, `send.ts` sends one notification as a Declarative Web
  Push message and deletes subscriptions the push service reports gone,
  `subscriptions.ts` stores devices. Routes live under `src/app/api/push/`:
  `subscriptions` (public key, subscribe, unsubscribe), `test` (one notification
  to the caller's own device), and `run` (development-only scheduler run with
  `now` and `dryRun`).
- `src/server/household-lock.ts` — `lockHouseholdWrites`, the per-household row
  lock every budget write and backup import takes first.
- `src/server/mutation-failures.ts` — mutation-failure class, not-found/conflict
  helpers.
- `src/server/assistant/` — the budget assistant. `run.ts` is the Claude tool
  loop and model settings, `prompt.ts` the frozen system prompt, `tools.ts` the
  frozen tool definitions, `execute.ts` the tool dispatcher and read tools,
  `history.ts` the multi-month history read tool, `budget-tools.ts`,
  `income-tools.ts` (income sources and receipts), and `transaction-tools.ts`
  the write tools, `commit.ts` the shared mutation, money, and month helpers,
  `resolve.ts` name and transaction- and receipt-ref resolution, `render.ts` the
  compact text the model reads, `conversation-schema.ts` the request contract,
  `config.ts` the key-presence switch, and `rate-limit.ts` the per-household
  turn guard. `src/app/api/assistant/route.ts` is the endpoint.
- `src/server/definition-usage.ts` — later-month activity and never-used
  (permanently deletable) status per definition, shared by the snapshot and the
  hard-delete handlers. Each check is one grouped query returning a row per
  definition, with `EXISTS` probes on the split index, so it never loads an
  item's allocation history; keep it that way, since the snapshot runs it on
  every read and save. `loadCategoryUsage` returns item usage alongside category
  deletability so the snapshot reads it once.
- `src/components/shell/use-budget-data.ts` — hydration, retry, reconciliation,
  sync state.
- `src/components/shell/optimistic.ts` — optimistic cache patches: clones the
  snapshot and delegates through a per-type `patches` map to
  `optimistic-patches/`, which mirrors `budget-mutations/` one file per mutation
  family. `budget-service.ts` dispatches through the matching `handlers` map;
  both are mapped `Record`s, so a new mutation type must name its handler and
  patch, and neither grows a switch toward the complexity budget.
- `src/components/shell/pull-to-refresh.tsx` — the per-tab pull-to-refresh
  indicator, refresh lifecycle, and status announcement; `pull-gesture.ts`
  observes the native elastic overscroll and holds the pull state machine.
- `src/components/shell/rotate-to-portrait.tsx` — the full-screen prompt to turn
  the phone upright that blocks short landscape screens, mounted in the root
  layout.
- `src/components/shell/app-client.tsx` — authenticated interactive shell;
  `app-shell.tsx`, `budget-route.tsx`, `month-picker.tsx`, and
  `month-actions-sheet.tsx` are the surrounding chrome.
- `src/components/shell/use-session-refresh.ts` — the only place a sign-in
  session is extended; `src/server/access.ts` reads sessions with
  `disableRefresh` because a Server Component's cookie write is discarded.
- `src/components/budget/budget-view.tsx` — Budget page layout, URL-backed
  line-item details, item-scoped add-transaction flow.
  `budget-category-section.tsx` renders a category and its items,
  `budget-summary-card.tsx` the arc and balance, `budget-rail.tsx` the desktop
  summary rail (Add transaction, month totals, and recent transactions that open
  the edit sheet), `budget-structure-editor.ts` owns the category/item sheet
  state that `budget-structure-sheets.tsx` renders, and
  `budget-balance-strip.tsx` the mobile Left-to-budget strip that docks under
  the header once the card's amount scrolls away and, once the toolbar toggle
  scrolls away too, a P/R Planned/Available switch (the folded iPhone Duo keeps
  it too), and `carryover-coin.tsx` draws the logo's dollar coin (paths exported
  from `src/components/brand-mark.tsx`) that caps the progress bar of an item
  whose carryover is on.
- `src/components/budget/move-money-sheet.tsx` — the Move money sheet the Budget
  row's swipe Move action opens: a planned-amount move (`movePlannedAmount`, in
  `budget-mutations/plans.ts`) or a paired expense/income transfer
  (`transferBetweenItems`, in `budget-mutations/transactions.ts`). Both resolve
  their two items through `activeMovePair` in `active-items.ts`.
- `src/components/budget/budget-item-editors.tsx` — plan input, item edit/detail
  components; `item-settings.tsx` the detail's Settings-style card of the Carry
  over and Bill reminder switches plus the carryover callout;
  `bill-reminder-sheet.tsx` the Bill reminder sheet (due day, lead time, and
  this-month override) and the row's summary text; `bill-due-tag.tsx` the row's
  "Due the 15th" tag; `left-to-budget-fill.ts` the planned amount's Left to
  budget and Over budget fill chip; `item-remaining-summary.tsx` the
  remaining-this-month card and the compact strip that docks under the detail
  header.
- `src/components/income/income-view.tsx` — Income page: expected-income plans
  and received-income receipts. `income-source-details.tsx` is the pushed
  detail, `income-receipt-list.tsx` its receipt rows and their hold menu,
  `income-forms.tsx` the add-source, record-income, and edit-receipt sheets,
  `income-fields.tsx` the shared title, plan-amount, and appearance inputs.
- `src/components/organize/organizer-view.tsx` — category and item structure
  editing, drag reordering, archive/delete; `organizer-category-section.tsx`
  renders one category and its items.
- `src/components/transactions/transactions-view.tsx` — activity scoping,
  search, inline filters, filter-sheet drafts, applied-filter clearing;
  `transaction-sheet.tsx` and `transaction-allocation-picker.tsx` are the
  add/edit flow. `transaction-filters.ts` holds the search and filter matching
  that both the transaction list and the deleted view use, and `searchable`, the
  text normalizer the allocation picker's search shares; `recently-deleted.tsx`
  is the Recently deleted tile, the checkable deleted list, the selection and
  restore hook, and the Restore to sheet. `search-strip-button.tsx` is the
  folded iPhone Duo's strip shortcut to search.
- `src/components/shared/detail-history.ts` — the shared URL-plus-history-state
  contract behind every pushed detail view; Budget and Income both build one
  with `createDetailHistory`. `delete-definition-sheet.tsx` is the Budget-page
  and organizer delete flow that moves a definition's activity and plan to
  another item. `floating-add-button.tsx` is the mobile floating plus the Budget
  and Transactions pages spring in once their own add button scrolls away, which
  `restoreCount` turns into the Recently deleted view's floating Restore, and
  `stripOnly` limits to the folded iPhone Duo's side strip (Income's Add source
  plus). `strip-button.tsx` is the strip's other glass buttons, rendered only
  while the side bar is there. `use-versioned-draft.ts` keeps inline amount
  edits and their `expectedVersion` stable across background refetches.
  `category-icon.tsx`, `category-details-fields.tsx`, `transaction-icon.tsx`,
  and `budget-view-helpers.ts` are the other cross-view primitives.
- `src/components/assistant/` — `assistant-launcher.tsx` is the draggable
  floating button, rendered through `AppShell`'s `floating` slot so it sits
  outside the animated page content, `launcher-position.ts` his saved spot for
  each layout, `launcher-throw.ts` its release-velocity projection and settle
  spring, `buddy-protest.tsx` the fall and speech bubble after a hard throw,
  `buddy-ship.tsx` the spaceship that beams him away (art in
  `better-buddy-ship.png` and `better-buddy-ship-beam.png`, styles in
  `src/app/styles/assistant-ship.css`), `better-buddy.png` the transparent 256
  px robot icon cut from the approved artwork, `better-buddy-figure.tsx` the
  floating robot with its gradient halo and floor shadow, `assistant-sheet.tsx`
  the chat sheet, `message-glide.tsx` its message list, which slides the
  messages into place as new ones arrive, `stick-to-end.ts` the thread's hold on
  its latest message as the keyboard shortens the body (the chat otherwise makes
  room for the keyboard through the shared `useKeyboardFit`, and its composer is
  a `StillTextarea` with `reveal={false}` stuck to the bottom of the sheet body,
  never in the footer), and `use-assistant.ts` the in-memory conversation and
  snapshot invalidation. Styles live in `src/app/styles/assistant.css`.
  `src/components/settings/settings-assistant-section.tsx` is the Settings
  switch.
- `src/components/holiday/` — seasonal themes. `theme.ts` is the contract a
  holiday fills in, `themes.ts` the registry, `holiday-slot.tsx` the places the
  app offers for decoration, `holiday-celebration.tsx` the short celebrations,
  and `holiday-context.ts` the theme showing. `christmas/` and `halloween/` are
  the holidays, and `falling-pieces.ts` the celebration paths they share.
  `src/domain/holiday.ts` holds the season dates,
  `src/components/shell/use-holiday-mode.ts` this device's choice,
  `src/components/settings/settings-holiday-section.tsx` the switch, and
  `src/app/styles/holiday/` the shared `base.css` and one stylesheet per
  holiday. `docs/agents/design/holiday.md` holds the contract and the steps for
  adding one.
- `src/components/shell/preference-cookie.ts` — writes the per-device preference
  cookies.
- `src/components/shared/use-push-notifications.ts` — this device's push state
  (unsupported, install to Home Screen, denied, off, on), subscribe,
  unsubscribe, and test send. Every caller shares one module-level store whose
  last on/off answer is kept in the per-device `better-budget-push-v1`
  `localStorage` entry, so the controls render settled instead of checking on
  every visit. Once per app launch it checks the subscription in the background,
  re-sends it, and drops one signed by a replaced key pair; a failed network
  check keeps it on. Each return to the foreground re-reads the permission and
  subscription on the device, so a change made in the system settings shows
  without a relaunch. It requests notification permission before any other
  await, because iOS only grants it inside the tap.
  `src/components/settings/settings-notifications-section.tsx` is the Settings
  section, and `public/sw.js` the push-only service worker.
  `src/components/shell/use-notification-target.ts` is the app-shell hook that
  opens a tapped notification's target, which the worker records in Cache
  Storage before it focuses or opens the app.
- `src/components/ui/navigation-detail/` — mobile push navigation, fixed detail
  chrome, modal fallback. `index.tsx` is the component, `edge-drag.ts` the
  edge-swipe dismissal gesture, `title-motion.ts` the collapsing-title
  machinery, `title-edit.ts` the rename tween that eases the header open and
  shut around a title edit, `summary-motion.ts` the scroll-scrubbed summary
  strip docked under the collapsed header, `header-cover.ts` the scrolled flag
  that lets the drawn header bar take pointers.
  `src/components/ui/docked-summary.ts` is the scroll tracking both docked
  strips share.
- `src/components/ui/scroll-to-top.ts` — the header tap and the current-tab tap
  that scroll the tab or pushed detail back to the top;
  `src/components/ui/tab-reselect.ts` tells the open page its tab was re-tapped,
  so Transactions can leave Recently deleted.
- `src/components/ui/left-edge-gesture-guard.tsx` — global Safari left-edge
  history-gesture suppression.
- `src/components/ui/still-focus/` — focus without the iOS page slide, for every
  text field, textarea, and money field. `fields.tsx` holds `StillInput` and
  `StillTextarea`, and `CurrencyInput` turns it on by default; both use
  `use-still-field.ts` (`useStillField`), which composes `tap.ts` (a tap becomes
  a no-scroll focus), `adjusted-tap.ts` (the same for a tap just outside the
  field that iOS's touch adjustment moves onto it), `park.ts` (`focusStill`,
  parking the field off-screen behind a stand-in while the keyboard opens),
  `veil.ts` (a transparent field for focus iOS moves itself, such as the
  keyboard arrows), `pin.ts` (undoes the page scroll the browser makes to reveal
  the caret after an edit), `hold-viewport.ts` (stops a drag outside any scroll
  container from panning the screen while the keyboard is up),
  `keyboard-swap.ts` (holds the border fade until iOS has swapped to another
  keyboard), and `reveal.ts` with `scroll-room.ts` (the smooth scroll of the
  field's `data-still-scroller` container that clears the keyboard, after any
  transition moving it has finished). `stand-in.ts` holds the shared stand-in
  state, and `press.ts` (`focusKeepingPress`) the press handlers for a button
  that acts without taking focus from the field, used by the operator bar, the
  chat's send button, and the allocation picker's search clear, plus
  `focusKeepingTap`, its touch half, for a control that keeps its own click,
  such as the picker's checkbox rows. `src/components/ui/on-screen-keyboard.ts`
  is the keyboard-up test it shares with `keyboard-fit/`.
  `docs/agents/design/budget-and-inputs.md` holds the contract.
- `src/components/ui/currency-input/` — the shared money field: `index.tsx`
  holds ATM-style cents entry and the calculator expression state,
  `expression-edit.ts` the end-of-text expression edits, `operator-bar.tsx` the
  one shared `CalculatorBar` docked above the on-screen number pad (mounted in
  `providers.tsx`), and `calculator-store.ts` the store through which the
  focused input hands it its state. `docs/agents/design/budget-and-inputs.md`
  holds its contract.
- `src/components/ui/sheet.tsx` — animated, scroll-contained sheets dismissed by
  drag, tapping outside, or Escape, with no visible close control.
  `src/components/ui/keyboard-fit/` (`useKeyboardFit`) pads a mobile sheet's
  bottom by however far the on-screen keyboard covers it while one of its fields
  has focus, measured as the keyboard comes up and held until it goes down, so
  the sheet stays put, grows if it is short, and its body ends above the
  keyboard; `motion.ts` holds the keyboard's fitted motions
  (`keyboardTransition`) and `keyboardCover`, `shield.ts` moves a white strip, a
  fixed layer at the bottom of the screen in front of the sheet, with the
  keyboard, so nothing shows through its translucent glass, and `pending.ts`
  tells still focus how much further a growing sheet will rise and how tall its
  body will settle, so a field is revealed alongside the keyboard and lent
  scroll room glides back to the right end.
  `src/components/ui/sheet-strip-reach.ts` marks a sheet whose top reaches the
  folded iPhone Duo's strip status area, so its contents keep clear of the
  strip, and `sheet-entrance.ts` holds a sheet's slide until
  `when-frames-settle.ts` sees the page drawing on time and keeps the page
  drawing through it there. `docs/agents/design/sheets-and-menus.md` holds both
  contracts.
- `src/components/ui/hold-menu/` — the iOS-style touch-and-hold context menu.
  `index.tsx` is the `useHoldMenu` hook (open state, trigger props, held-finger
  selection, focus restore), `surface.tsx` the Radix Dialog layer with the
  lifted row clone and action panel, `press.ts` the hold timer and held-pointer
  tracking, and `layout.ts` the placement math.
  `src/components/shared/transaction-hold-menu.tsx` builds the Edit, Duplicate,
  and Delete actions shared by the Transactions page and the line-item detail,
  whose rows both render `transaction-row.tsx`.
- `src/app/styles/tokens.css` — design tokens, the global continuous-corner
  `corner-shape` rule, and its circle/pill opt-out list.
- `src/components/ui/sortable-list/` — `index.tsx` holds long-press activation,
  keyboard reordering, and the hook surface; `drag.ts` the pointer drag, list
  reflow, and edge auto-scroll; `preview.ts` the lifted drag copy.
- `src/app/safe-area-launch.ts` — the inline head scripts in `layout.tsx`: the
  launch backup for a late `env(safe-area-inset-top)` (saved height, or a
  first-launch hold), the landscape Dynamic Island side (`data-island`), the
  folded iPhone Duo's side status bar (`data-side-bar`, which
  `src/components/ui/side-bar.ts` (`useSideBar`) exposes to components), and the
  `--viewport-height-floor` backup for a short `100lvh`.
  `docs/agents/design/shell-and-platform.md` holds the contract.
- `src/app/globals.css` — the Tailwind import and the ordered `@import` list
  only.
- `src/app/styles/` — the rules, split by area (`tokens`, `app-shell`, `budget`,
  `navigation-detail`, `sheets-and-forms`, `transactions`, `income`, `organize`,
  `settings`, `sign-in`, `assistant`, `assistant-ship`, `hold-menu`, `holiday/`,
  `currency-calculator`, `responsive-motion`). **The import order in
  `globals.css` is the cascade order.** Later files intentionally override
  earlier ones, so never reorder the imports, and add a new area file at the
  position its specificity requires — `responsive-motion.css` must stay last.
