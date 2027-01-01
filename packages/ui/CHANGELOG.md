# Changelog

All notable changes to @ccatto/ui will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.36.0] - 2027-01-01

### Fixed

- **`ButtonCatto` keyboard-focus ring is now always visible on every variant.** Solid variants
  set a brand-colored ring that matched their own fill (e.g. `focus-visible:ring-theme-primary`
  on a `bg-theme-primary` button, and likewise `secondary`/`pill`), so a keyboard user Tabbing
  onto them saw no focus ring. All variants now inherit a single **neutral, theme-adaptive**
  ring - `slate-900` on light, `white` on dark - with `ring-offset-2` colored to
  `theme-surface`, so it contrasts with any fill (incl. a solid brand-primary button on a dark
  panel) on both themes. The ring stays `focus-visible` only (mouse clicks show nothing) at width
  2. Per-variant ring colors were removed so nothing collides; sizing/layout and resting/hover
  states are unchanged. Apps can drop their per-button orange-ring workarounds.

## [1.35.0] - 2027-01-01

### Changed

- **`PhoneInputCatto` now masks its `value` for display even when the parent stores raw digits.**
  Previously the input showed the `value` prop verbatim, so a parent holding `"5551234567"` saw
  raw digits; only a parent that stored the formatted string saw `(555) 123-4567`. The input now
  formats `value` for display via the idempotent `formatPhoneNumber` (national format, progressive
  for partials), so storing raw digits still renders the masked `(555) 123-4567` as you type.
  Idempotent means parents already storing a formatted value are unaffected (formatted in -> same
  out). `disableFormatting` opts out entirely. `onChange` still returns `(rawValue, formattedValue,
  event)` so apps can keep submitting raw digits to their backend unchanged.

## [1.34.3] - 2027-01-01

### Fixed

- **`SelectCatto` no longer hard-crashes on an out-of-range `theme` / `variant` / `size` prop.**
  The trigger and dropdown-item styles indexed `variantStyles[theme][variant]` where the map only
  has `light` / `dark`, so a bogus `theme` (e.g. `theme="dusk"`, valid on `SearchableSelectCatto`
  but not here) made the lookup `undefined` and the next read threw
  "Cannot read properties of undefined (reading 'default')", white-screening the page. All
  style-map lookups now fall back to the default (`dark` / `default` / `md`) via a runtime-safe
  resolver, with a one-time dev-only `console.warn` naming the unknown value. The TS types stay
  strict (this is a runtime safety net, not a widening) and valid usages are unchanged.
- **`TooltipCatto`** hardened the same way: an out-of-range `variant` no longer throws on the
  `arrowColors[variant][position]` lookup (falls back to the default variant).

## [1.34.2] - 2027-01-01

### Changed

- **`PhoneInputCatto` is confirmed to require no external phone library, and the unused
  `libphonenumber-js` optional `peerDependency` was removed.** The component formats with pure-JS
  helpers (`utils/phone`) + a local country list and never imports `libphonenumber-js`, so a
  consumer that has not installed that package can never crash it at render (it always behaves as a
  working `type="tel"` field). The package previously *declared* `libphonenumber-js` as an optional
  peer even though nothing consumed it, which was misleading; that declaration is now removed. No
  runtime/behavior change. Added tests that lock the "works with no external phone library, never
  throws" guarantee (default + country-selector paths).

## [1.34.1] - 2027-01-01

### Fixed

- **`SelectCatto` (single-select) no longer flashes open and auto-selects the first option on a
  mouse click** (e.g. Country/State dropdowns inside a `MellowModalCatto`). The trigger opens the
  menu on `pointerdown`; the menu could then render under the cursor so the SAME click's
  `pointerup` landed on the first option and selected + closed it. The option `pointerup` now
  commits **only when a matching option `pointerdown` fired first** — an orphan pointerup (the
  tail of the opening click) is ignored, so the menu opens and stays open. Keyboard and the
  touch swipe-vs-tap guard are unchanged; clicking an option still selects, clicking the trigger
  again or outside still closes. The same guard was applied to `SearchableSelectCatto` to prevent
  the same class of regression.

## [1.34.0] - 2026-12-31

### Fixed

- **`CardCatto` no longer caps content at 5000px.** The collapse wrapper always applied
  `overflow-hidden` + (expanded) `max-h-[5000px]`, even for non-collapsible cards, so any card
  with content taller than 5000px was silently clipped with no scrollbar (hit in the rleaguez
  app by a page-level card wrapping a ~9000px Rules doc). Now a **non-collapsible** card renders
  its body plainly with no max-height cap and no overflow clip, and a **collapsible** card
  animates via `grid-template-rows` (0fr <-> 1fr, inline style so it is build-independent in any
  consumer's Tailwind) whose open state sizes to its content with no ceiling. Collapse still
  animates open/closed; normal-height cards are unchanged.
- **`MarkdownEditorCatto` focus ring is now inset.** The textarea and tab focus rings were drawn
  outside the element, so a flush-to-container editor (e.g. the rleaguez Rules editor) had its
  left/right ring clipped by the parent. Added `ring-inset` so the ring renders inside the box on
  all four sides; same color/width, no layout change.

## [1.33.0] - 2026-12-30

### Added

- **`ButtonCatto` `loaderVariant` prop.** While `isLoading`, the button can now show a spinning
  sport emblem instead of the default orange ring. `loaderVariant?: LoaderVariant`
  (`"spinner"` | `"pickleball"` | `"tennis"` | `"soccer"` | `"baseball"` | `"softball"` |
  `"volleyball"` | `"hockey"`, default `"spinner"`) reuses the same loader the InlineLoadingCatto
  / PageLoadingCatto use, sized to fit the button (h-5 w-5) and reduced-motion safe. The button
  stays disabled + `aria-busy` while loading. Default behavior is unchanged.

## [1.32.0] - 2026-12-30

### Added

- **`ImpersonationBannerCatto`** and **`ViewAsUserButtonCatto`** - presentational building
  blocks for admin user impersonation (pair with `@ccatto/react-auth`'s impersonation support).
  Props/callbacks only; no auth import.
  - `ImpersonationBannerCatto` - a persistent "Viewing as {name}" bar with an Exit button,
    shown on every page while impersonating. Fixed, full-width, safe-area aware (`offset` to
    clear a header/bottom nav), `role="status"`, sits below modals (z-40) and above content.
  - `ViewAsUserButtonCatto` - a "View as user" button with a confirm step and an optional (or
    required) reason field; calls `onConfirm(reason?)` for an app admin user list.

## [1.31.0] - 2026-12-30

### Added

- **`MellowModalCatto` now keeps its title/field/buttons above the iOS on-screen
  keyboard.** The modal centers vertically and `vh`/`dvh` do not shrink when the iOS
  keyboard opens, so a focused field near the bottom of a form (and the Cancel/Submit
  buttons) could be hidden behind the keyboard. A new `useVisualViewport()` hook reads
  `window.visualViewport`; when the keyboard is open it anchors the overlay to the top of
  the visible viewport (`items-start` + inline `top`/`height`) and caps the panel height
  so its body scrolls. Fully **additive and gated** on `keyboardActive`, so desktop and
  keyboard-closed layout are byte-for-byte unchanged. SSR-safe (the hook no-ops when
  `window`/`visualViewport` is absent). Ports the one fix the rleaguez `@catto/ui` fork
  carried that the published package lacked. (Device-only behavior; covered by unit tests
  that mock `visualViewport`.)

## [1.30.6] - 2026-12-30

### Fixed

- **`MellowModalCatto` `primary` theme title is now high-contrast (no blue-on-blue).**
  The `primary` title used `text-theme-primary` on a `bg-theme-primary-subtle` ground, so a
  blue-primary theme rendered the title blue-on-blue (low contrast). It now uses the
  high-contrast `text-theme-text` token, matching the `danger`/`success`/`warning` pattern and
  the rleaguez fork. (Parity item for dropping the local `@catto/ui` fork.) No API change.

## [1.30.5] - 2026-12-30

### Fixed

- **`StepperCatto` connector line now sits centered on the circles in every consumer
  build.** The horizontal connector offset was an arbitrary Tailwind class
  (`mt-[11px]`/`mt-[15px]`/`mt-[19px]`) that is only generated if the app's Tailwind build
  scans our `dist`. In consumers that don't, the class was absent, so the connector got no
  top margin and rode high across the top of the circles (visible on the rleaguez season
  stepper). The offset is now applied as an inline `style={{ marginTop }}`, so it is
  build-independent and always centers the line on the step circles. Also swapped the two
  remaining arbitrary `text-[11px]` sizes (sm circle number + sm label) for the standard
  `text-xs` to avoid the same missing-class pitfall. No API change.

## [1.30.4] - 2026-12-29

### Fixed

- **Dropdown options no longer bubble their pointerdown to a trigger's toggle.** Confirms +
  completes the fix for "clicking an option closes the menu without selecting" (option
  `pointerdown` bubbling through the React tree to a trigger whose toggle is on
  `onPointerDown`, removing the listbox before `pointerup`/`onChange`). `SelectCatto` and
  `SearchableSelectCatto` already `stopPropagation` on the option's `pointerdown` and commit
  on `pointerup` (shipped in 1.30.2 / 1.30.3); this adds the same `stopPropagation` to
  `MultiSelectCatto`'s option pointerdown for parity. Selection still commits on pointerup
  with a touch-only >8px move-guard, so desktop clicks always select and touch swipes still
  scroll the list.

## [1.30.3] - 2026-12-29

### Fixed

- **`SearchableSelectCatto` options now commit on pointer-up with the same touch-only swipe
  guard as `SelectCatto` (1.30.2).** Mouse/keyboard always select; a touch swipe scrolls the
  portaled list instead of selecting; a tap selects (incl. inside a drawer). Previously options
  committed on `pointerdown` + `preventDefault`, which blocked touch scrolling. No API change.

## [1.30.2] - 2026-12-29

### Fixed

- **`SelectCatto` options now commit on pointer-UP with a touch-only swipe guard** — mouse
  and keyboard always select, and on **touch** a swipe (>8px) scrolls the list instead of
  selecting. Previously options committed on `pointerdown` with `preventDefault`, which both
  (a) blocked touch scrolling of a long list inside a modal/drawer, and (b) is the pattern a
  downstream fork mis-scoped into a mouse-click regression. The new model keeps tap-to-select
  on touch (including inside drawers), restores list swipe-scroll, and never drops a mouse
  click. No API change.

## [1.30.1] - 2026-12-28

### Changed

- **Improved the `soccer` and `volleyball` loader emblems.** `SoccerBallCatto` now draws the
  real truncated-icosahedron pattern (central black pentagon + five outer pentagons + seams)
  instead of a single pentagon; `VolleyballCatto` now uses the classic 3-fold pinwheel of
  crescent seams. No API change.

## [1.30.0] - 2026-12-28

### Added

- **More sport-ball loader variants.** `InlineLoadingCatto` / `PageLoadingCatto` `variant`
  now accepts `"tennis"`, `"soccer"`, `"baseball"`, `"softball"`, `"volleyball"`, and
  `"hockey"` (joining `"pickleball"`), each a spinning inline-SVG emblem — no image files,
  no deps. All share the pickleball variant's behavior (screen-reader `role="status"`,
  reduced-motion fade, `sm`/`md`/`lg` sizes, no layout shift). Default `"spinner"` unchanged.
- New standalone emblems (also exported): `TennisBallCatto`, `SoccerBallCatto`,
  `BaseballCatto` (`tone="white"` = baseball, `tone="yellow"` = softball), `VolleyballCatto`,
  `HockeyPuckCatto`. Plus the `LoaderVariant` type.

## [1.29.0] - 2026-12-28

### Added

- **Pickleball loader variant.** `InlineLoadingCatto` and `PageLoadingCatto` gain a
  `variant` prop (`"spinner"` default = unchanged; `"pickleball"` = a spinning neon-green
  pickleball). Drawn as inline SVG (new `PickleballBallCatto`, also exported) — no image
  files, no new deps. Sizes reuse the existing `sm`/`md`/`lg`; optional `message` label.
  - **Accessible:** the pickleball variant wraps in `role="status"` + `aria-live="polite"`
    with the `message` (or a visually-hidden "Loading") as the accessible name.
  - **Reduced-motion safe:** respects `prefers-reduced-motion` — a gentle fade instead of
    the spin.
  - Fixed sizing (no layout shift); works in buttons (`size="sm" padding="none"`), cards,
    and full-page states. Existing loaders are unchanged (nothing replaced).

## [1.28.0] - 2026-12-28

### Added

- **`StepperCatto`** — the recommended flagship progress stepper. Labeled steps with
  **green check = complete, accent (theme-secondary) number = current, gray number =
  upcoming**, colored connectors, and theme-aware/dark-first styling.
  - Controlled: pass `steps` + `currentStep` (status derived per step), or set an explicit
    per-step `status`. `orientation` `"horizontal"` (default) or `"vertical"` (with optional
    `description`), `size` `sm`/`md`/`lg`, optional `onStepClick` (steps become buttons),
    `aria-current="step"` on the active step.
  - **Mobile-aware horizontal**: scrolls when it overflows, auto-centers the current step
    (via `scrollTo`, so the page never jumps), and shows a right-edge chevron hint.
    Connectors are vertically centered on the circles.
  - `ProgressStepperCatto` / `DetailedStepperCatto` remain for back-compat; `StepperCatto`
    is the one to reach for.

## [1.27.0] - 2026-12-28

### Added

- **`MarkdownCatto`** — renders Markdown (GFM) to brand-styled, dark-mode-aware HTML
  (`<MarkdownCatto content size? className? />`). Built on `react-markdown` + `remark-gfm`.
  - **Untrusted-safe:** raw HTML is NOT enabled (react-markdown ignores embedded HTML by
    default - no scripts, no `rehype-raw`); links get `target="_blank"` +
    `rel="noopener noreferrer"`.
  - Carries its own element styles (no dependency on `@tailwindcss/typography`): styled
    h1-h4, paragraphs, nested lists, blockquotes, inline code + code blocks, `hr`, and blue
    underlined links. **GFM tables are bordered and wrapped in an `overflow-x-auto`
    container** so wide tables scroll instead of breaking mobile layout. Dark-first, no
    purple, no pure white/black (slate/gray + theme tokens). `size` = `sm`/`md`/`lg`.
  - `react-markdown` + `remark-gfm` are externalized by the build, so consumers that don't
    import `MarkdownCatto` don't pull them.
- **`MarkdownEditorCatto`** — a Markdown textarea with an Edit / Preview toggle (Preview
  renders `MarkdownCatto`), for admin-authored content.
- **`TooltipCatto` long-press on touch.** New `touchTrigger` prop (default `"longPress"`,
  matching Material UI's touch behavior) shows the tooltip on press-and-hold and hides on
  release - so tooltips are usable on mobile (no hover). The press cancels on scroll/drag
  (>10px move) and the trigger suppresses the iOS selection/callout, so native gestures
  elsewhere are untouched; gated to non-mouse pointers so desktop hover/focus is unchanged.
  Opt out per tooltip with `touchTrigger="off"`. Also adds `longPressDelay` (default 450ms)
  and optional `longPressHaptic`.

## [1.26.2] - 2026-12-28

### Fixed

- **`ButtonCatto` focus ring now uses `focus-visible:` instead of `focus:`** across the
  base and every variant, so the ring only shows on keyboard focus, not after a mouse
  click (no stray ring box left behind). Same pattern already used on `TabsCatto`.
- **`goGreen` and `danger` focus rings darkened** (`green-500` -> `green-700`,
  `red-500` -> `red-700`) so the ring is visible against the button's own fill - the
  same-shade green ring on the Save button was nearly invisible when tabbed to. No API change.

## [1.26.1] - 2026-12-27

### Fixed

- **Dropdowns are now usable on touch inside a drawer / overflow-scroll container.**
  `SelectCatto`, `SearchableSelectCatto`, and `MultiSelectCatto` selected on `onClick`
  only; inside a vaul bottom-sheet (or any element with swipe/scroll touch handling)
  the parent's touch-gesture detection consumed the touch before a click was
  synthesized, so on mobile the menu couldn't be opened or an option chosen (desktop
  worked). Selection + open now happen on **pointerdown** (fires for mouse/touch/pen,
  before a touch-move can cancel it):
  - `SelectCatto` / `SearchableSelectCatto` (div-based): trigger opens and options
    select on `pointerDown` (options `preventDefault` + `stopPropagation` so they
    don't bubble to the trigger toggle or leave a trailing click that reopens the
    menu). Keyboard nav (arrow/enter/esc/typeahead) and outside-click/Escape close
    are unchanged.
  - `MultiSelectCatto` (button-based): adds a touch/pen-gated `pointerDown` (mouse +
    keyboard keep using the existing `onClick`, so no double-toggle), with
    `preventDefault` to suppress the trailing click.

## [1.26.0] - 2026-12-27

### Added

- **`InputCatto` `selectOnFocus` prop (defaults to `true` for `type="number"`).** On focus
  the field's contents are selected so the first keystroke replaces the value - e.g. a score
  box prefilled with `0` becomes `4` when you type `4`, instead of `40`/`04`/`011`. The
  selection is deferred (rAF) so a focusing mouse click doesn't clear it and so Tab-focus
  works; after the initial select you can still click to place a caret for mid-number edits.
  Non-number inputs default to `false` (unchanged); any input can opt in/out via the prop.
- **`QuantitySelectorCatto` input now selects on focus** too, so typing replaces the quantity
  (e.g. `1` -> `4`, not `14`).

## [1.25.0] - 2026-12-27

### Added

- **`TabsCatto` `enclosed` (folder-tab) variant.** The active tab reads as a closed
  folder tab whose left/top/right borders meet the container baseline with no gap:
  `-mb-px` drops it onto the tablist's bottom border and a transparent bottom border
  over `bg-theme-surface` erases the gray baseline beneath the active tab. Inactive
  tabs sit on the baseline. Opt-in via `variant="enclosed"`.
- **`CardCatto` `mobileFlush` prop.** One prop for "near edge-to-edge on phones,
  comfortable padding at `sm:`+", replacing the old stack of `withOuterPadding={false}`
  + `bodyPadding="none"` + a manual responsive `bodyClassName`. When `true` it drops
  the outer gutter and gives the header/body/footer responsive padding
  (`px-1 py-3 sm:px-4`). Backward compatible; default (`false`) is unchanged.

### Changed

- **`TabsCatto` focus ring uses `focus-visible:` instead of `focus:`** across all
  variants, so a mouse click no longer leaves a stray ring box; keyboard focus still
  shows the ring.

## [1.24.0] - 2026-12-27

### Fixed

- **`LinkCatto` text-style links no longer get button-like box padding**, which
  caused large gaps before/after link words when used inline in prose (e.g. the
  legal-acceptance line "I agree to the **Terms of Service** and **Privacy
  Policy**"). Previously every variant except `inlineText` received the `size`
  padding (`px-4 py-2` at `md`), turning inline text links into padded inline-flex
  boxes. Now the `size` padding applies only to **box/pill variants** (`button`,
  `outline`, `outline2`, `outlineOrange`, `ghost`, `ghostTextSlate`, `card`,
  `custom`); the **text variants** (`default`, `subtle`, `underline`, `link`,
  `simple`, `simpleOrange`, `orange`, `orangeBig`, `inlineText`, `muted`) render
  inline with no extra horizontal gaps.
  - Behavior change: if you relied on a text-variant `LinkCatto` having padding
    (e.g. as a standalone tap target), switch to a box variant (`button`/`ghost`/
    `outline`) or add `className="px-4 py-2"`. The `size` prop still controls
    padding for box variants.

## [1.23.0] - 2026-12-26

### Added

- **`TimePickerCatto`** — a dedicated, iOS-safe, time-only picker with a
  **string-first `'HH:mm'` (24h) value contract** (`value?: string | null`,
  `onChange: (value: string | null) => void`). Built for consumers migrating off
  native `<input type="time">` (which crashed the Capacitor iOS WebView on invalid
  values). Mirrors `DatePickerCatto`'s conventions: `label`, `disabled`, `required`,
  `size`, `variant`, `width` (same scale), `placeholder`, `id`/`name`/`aria-label`,
  `error`/`helperText`, dark-mode + brand theming, and an optional `showConfirmButton`
  (✓) for mobile.
  - **iOS-safe by construction:** the public API is plain strings and all internals
    use integer minutes-of-day, so there is no `Date.toISOString()` / Invalid-Date
    crash surface. An invalid or empty `value` renders empty and never throws.
  - **Behavior:** type-to-enter (`"14:30"`, `"2:30 PM"`, `"930"`) committed on
    Enter/blur, plus hour/minute(/AM-PM) wheel selects (native `<select>` = reliable
    iOS wheel); `use12Hour` display while the emitted value stays 24h `'HH:mm'`;
    `step` minute granularity (default 5); `minTime`/`maxTime` clamping;
    outside-click/Escape close; clear button; accessible (combobox/dialog roles,
    `aria-disabled`, labeled selects).
  - Exports `TimePickerCatto`, `TimePickerCattoProps`, `TimePickerSize`,
    `TimePickerVariant`, `TimePickerWidth`, plus `TimePickerLabels` /
    `DEFAULT_TIME_PICKER_LABELS`.

## [1.22.1] - 2026-12-26

### Fixed

- **`MobileScrollIndicatorWrapperCatto` no longer hijacks arrow keys while you're
  typing.** Its `keyboardControls` (on by default) bound a global `window` keydown
  listener that called `preventDefault()` on ArrowLeft/ArrowRight with no check for
  the focused element, so pressing an arrow key inside any text field on a page that
  mounts the wrapper swallowed the keystroke and scrolled the wrapper instead of
  moving the caret / collapsing a selection (e.g. double-click a word, press
  ArrowRight → nothing). The handler now ignores arrow keys when the event target or
  `document.activeElement` is an `input`/`textarea`/`select`/`contentEditable`.
  Arrow-to-scroll still works when focus is not in a field.

## [1.22.0] - 2026-12-26

### Fixed

- **`DatePickerCatto` / `CalendarCatto` no longer crash on an Invalid Date** (the
  iOS-app crash). A truthy but invalid `Date` (iOS/WebKit parses many strings to
  `Invalid Date` where Chrome does not, e.g. `new Date("2026-12-25 12:19")`) made
  the hidden input's `value.toISOString()` throw `RangeError` **during render**,
  unmounting the tree. All date operations are now guarded by an `isValidDate`
  check: an invalid `value` renders the placeholder (DatePicker) / the current
  month (Calendar), the hidden input serializes to `""`, and the hour/minute/AM-PM
  selects always get concrete (non-NaN) values. This makes the component safe to
  use inside the Capacitor iOS WebView.

### Added

- **`DatePickerCatto` confirm button now shows a check (✓) icon** next to its label,
  so the accept-and-close affordance is obvious in confirm mode (`showConfirmButton`
  / `showTimeSelect`) — matching the native mobile picker's checkmark and giving
  desktop an explicit accept control. Reminder: `showTimeSelect` turns a plain date
  picker into a full date+time picker with OK/Clear; the custom trigger means no
  native `datetime-local` min-width overflow on mobile.

## [1.21.0] - 2026-12-25

### Fixed

- **Dropdown option corners no longer clipped on the first/last option** across
  `SelectCatto`, `MultiSelectCatto`, and `TimezoneSelectCatto`. Each menu's options
  list now has `p-1` and each option is `rounded-md`, so a highlighted top/bottom
  option's background insets off the menu's rounded, clipped edge instead of showing
  a square corner. (Same pattern already applied to `SearchableSelectCatto` in 1.18.3.)

### Added

- **`MultiSelectCatto` keyboard navigation.** Arrow-key roving focus between options
  (ArrowDown/ArrowUp, Home/End), with the trigger opening on ArrowDown/ArrowUp and
  focusing the first/last option; Enter/Space toggle the focused option (menu stays
  open for multi-select); Escape closes. Non-searchable menus focus the first option
  on open. (Custom `renderOption` consumers opt out of roving focus.)
- **`Home`/`End` support** added to `SearchableSelectCatto` and `TimezoneSelectCatto`
  option navigation for parity with `SelectCatto` (arrow keys already worked in both).

## [1.20.0] - 2026-12-24

### Added

- **`useDragScroll(ref, options?)`** — a hook that makes a native scroll container
  pannable by click-and-hold dragging with the mouse (Figma/Miro-style "grab"
  panning). It drives the element's native `scrollLeft`/`scrollTop`, so it composes
  with native scrollbars, the synced top-scrollbar, scroll-snap, and
  `scrollIntoView` instead of replacing them.
  - **Desktop-only by design:** only engages for mouse/pen pointers, never touch —
    a mobile swipe/snap experience is left completely untouched.
  - Won't swallow clicks: a movement threshold (default 5px) lets plain clicks
    through, and presses that start on interactive children
    (`button, a, input, [role="button"], [contenteditable], [data-no-drag]`, ...)
    are ignored. Options: `enabled` (pass `!isMobile`), `axis` (`x`/`y`/`both`),
    `threshold`, `cursor`. Returns `{ isDragging }`.
- **`TopScrollbarCatto` gains an optional `dragToPan` prop** that wires
  `useDragScroll` to its internal scroll region, so wide/zoomed content in a
  `TopScrollbarCatto` (e.g. a fullscreen bracket) can be dragged to pan on desktop.

## [1.19.0] - 2026-12-24

### Added

- **`ToggleSwitchCatto`** — a labeled on/off switch (visually-hidden checkbox + a
  CSS `peer` track/knob), `forwardRef` to the input so it drops into React Hook
  Form via `{...register('field')}`. Standard checkbox props pass through
  (`checked`, `onChange`, `name`, `disabled`). Sizes `sm`/`md`/`lg`.
  - Optional **`statusColors`** prop for quick-glance status: **green when on, red
    when off**. Default `false` keeps the standard themed look (orange on, gray
    off). Handy for active/inactive style fields:
    `<ToggleSwitchCatto statusColors {...register('is_active')} label={active ? 'Active' : 'Inactive'} />`.

## [1.18.3] - 2026-12-24

### Fixed

- **`SearchableSelectCatto` dropdown option corners no longer clipped.** The
  portaled menu is `rounded-lg overflow-auto`; full-width square option
  backgrounds butted the rounded, clipped edge. Options are now `rounded-md` and
  the menu has `p-1` so the highlight insets off the corner. The menu also gained
  `role="listbox"` (options already had `role="option"`).
- **`MellowModalCatto` no longer closes when you click a portaled select inside
  it.** React synthetic events bubble through the React tree, so a portaled
  `[role="listbox"]`/`[role="combobox"]` option (which lives in `document.body`,
  outside the panel DOM) reached the overlay's close handler and was mis-read as a
  backdrop click. The overlay now treats a target inside a portaled
  listbox/combobox as "inside" (keyboard selection already worked). Pairs with the
  `role="listbox"` added to `SearchableSelectCatto`; `LanguageSwitcherCatto`'s
  portaled panel already has it.

## [1.18.2] - 2026-12-24

### Fixed

- **`SearchableSelectCatto` menu no longer gets clipped by `overflow` ancestors.**
  The dropdown menu was `absolute` inside the trigger subtree, so a `CardCatto` /
  tab shell / scroll container with `overflow: hidden/auto` cut it off (seen as a
  clipped corner on the doubles "Create a doubles team" selects). The menu now
  renders through a portal to `document.body` with `position: fixed` computed from
  the field's `getBoundingClientRect()` (width-matched), repositioning on
  scroll/resize. The `openUpward` flip is preserved (now `translateY(-100%)` when
  there isn't room below, using `visualViewport`), and outside-click close works
  across the portal boundary. Public API unchanged; SSR-safe; z-index sits above
  modals so in-modal selects render correctly.

## [1.18.1] - 2026-12-24

### Fixed

- **`TooltipCatto` no longer gets clipped by `overflow` ancestors.** The tooltip
  was absolute-positioned inside the trigger's subtree, so any ancestor with
  `overflow: hidden/auto` (nav bars, cards, tables) cut it off. It now renders
  through a React portal to `document.body` with `position: fixed` computed from
  the trigger's `getBoundingClientRect()`, repositioning on scroll/resize while
  open (SSR-safe mount gate). Shown on hover/focus after `delay`, hidden on
  leave/blur/click. Public API is unchanged (`content`, `position`, `variant`,
  `className`, `tooltipClassName`, `delay`, `maxWidth`, `offset`); variants + arrow
  preserved. Every tooltip benefits automatically; z-index sits above modals.

## [1.18.0] - 2026-12-23

### Added

- **`RoleBadgeCatto`** — a read-only, consistently-colored pill for a person's
  role, a semantic wrapper over `BadgeCatto`. Maps a role string to a
  `BadgeCatto` variant + default English label: `platform_admin` → "Super Admin"
  (primary), `admin` → "Admin" (info), `commissioner` → "Commissioner" (warning),
  `coach` → "Coach" (success), `captain` → "Captain" (secondary), `user` →
  "Member" (default). Unknown roles render as a neutral, title-cased badge (never
  crashes). Props: `role`, `label` (app-provided translation override), `size`,
  `rounded` (default true), `className`, `data-testid` (defaults to
  `role-badge-<role>`). No built-in icons in v1 (keeps the component icon-dep
  free). Exports the `OrgRole` type.

## [1.17.2] - 2026-12-23

### Fixed

- **`MellowModalCatto` rounded corners no longer get squared by the scrollbar.**
  The panel div carried both the corner rounding and `overflow-y-auto`, so on a
  scrolling modal the vertical scrollbar rendered over the right-edge corners and
  they read as clipped/squared. Rounding and scrolling are now separated: the
  panel keeps the rounding + border + `max-h` and uses `flex flex-col` +
  `overflow-hidden` (clipping the scrollbar to the rounded shape); an inner
  wrapper owns `overflow-y-auto` + the content padding (`padding` prop). The
  close (X) button stays on the panel so it never scrolls. All four corners stay
  rounded on desktop and mobile. No public API change; `size`/`position`/
  `padding`/animation/scroll-lock/Escape/`autoCloseTime`/portal all unchanged.

## [1.17.1] - 2026-12-23

### Fixed

- **`MellowModalCatto` no longer closes when a text-selection drag ends on the
  backdrop.** The overlay dismissed on a bubbled `click` (`target === currentTarget`),
  so pressing inside an input, dragging to select, and releasing outside the panel
  fired a `click` on the overlay (the common ancestor) and closed the modal. The
  overlay now closes only when the pointer **both pressed and released outside the
  panel** (tracked via `mousedown`/`mouseup` against a panel ref), so a selection
  that starts inside the modal never dismisses it. A plain backdrop click and
  Escape still close; `closeOnOutsideClick` semantics unchanged.

## [1.17.0] - 2026-12-23

### Fixed

- **`LanguageSwitcherCatto` dropdown now portals to `document.body`.** The open
  dropdown/compact menu rendered `absolute` and inline, so inside a header with a
  CSS `transform` / `overflow-hidden` ancestor (e.g. a fixed, transformed app
  nav) it got clipped and mis-stacked over page content (panel looked see-through,
  long language lists were cut off). It now renders through a React portal to
  `document.body` (SSR-safe mounted gate), positioned `fixed` from the trigger's
  rect and repositioned on scroll/resize, with `max-h-[70vh] overflow-y-auto` so
  long lists scroll. No public API change; the `buttons` variant is unchanged.

### Added

- **`Z_INDEX.dropdownPortal`** (`z-[1500]`) — a tier for dropdown panels portaled
  to `document.body`, above typical app chrome (sticky/fixed headers in the
  1000-1100 range) but below modals. Used by `LanguageSwitcherCatto`.

## [1.16.1] - 2026-12-22

### Fixed

- **`SelectCatto` dropdown arrow-key navigation.** When the dropdown was open and
  focus was on an option, `ArrowDown`/`ArrowUp` jumped to a fixed index (first /
  last) instead of stepping relative to the focused option, so a keyboard user
  could never reach the 3rd, 4th, … option. `handleOptionKeyDown` now moves to the
  next/previous option relative to `event.currentTarget`, clamped to the list
  bounds. It also `stopPropagation()`s the nav keys so the event doesn't also
  bubble to the combobox's `handleKeyDown` (the listbox is nested inside the
  combobox), which previously caused a double step / wrap.

### Added

- **`SelectCatto`: `Home` / `End` keys** focus the first / last option while the
  dropdown is open (a11y). (Typeahead and `role="listbox"`/`option` +
  `aria-selected` were already in place.)

## [1.16.0] - 2026-12-20

### Added

- **`TopScrollbarCatto`** — wraps wide content and renders a thin horizontal
  scrollbar at the **top** whose position mirrors the content's own horizontal
  scroll (bidirectional), so users don't have to scroll to the bottom of tall
  content to reach the native bottom scrollbar. On by default; auto-hidden when
  the content doesn't overflow. Options: `showTopScrollbar`, `stickyTop`
  (pin while scrolling vertically), `className` / `contentClassName` /
  `barClassName`. The bar mirrors the element's `scrollLeft`/`scrollWidth`, so it
  stays correct even when the content is zoomed/`transform`ed. SSR-safe; forces a
  visible scrollbar (macOS overlay fix). Backed by a reusable
  `useSyncedTopScrollbar` hook.
- **`TableCatto`: `showTopScrollbar`** (default **`true`**) — tables now show a
  synced top scrollbar when they overflow horizontally (auto-hidden otherwise, so
  non-overflowing tables are unchanged). Wired through
  `MobileScrollIndicatorWrapperCatto`, which gained a `showTopScrollbar` prop
  (default `false` for direct consumers).
- **`MellowModalCatto`: `padding`** (`'default' | 'compact' | 'none'`, default
  `'default'`) — controls the modal panel padding so a `size="full"` modal can
  reclaim mobile gutter space (`'compact'` = `p-3 sm:p-6`). Opt-in and fully
  backward-compatible; the outer overlay padding is unchanged.

## [1.15.0] - 2026-12-19

### Added

- **`DatePickerCatto`: time-of-day selection + an OK/confirm button.** New props
  make the picker a full date **and** time control that can replace a native
  `<input type="datetime-local">` with consistent, cross-browser chrome:
  - `showTimeSelect` (default `false`) — renders hour / minute / AM-PM selects and
    includes the time in the value and the formatted display.
  - `showConfirmButton` (defaults to `showTimeSelect`) — adds an **OK** button
    (bottom-right) that commits the selection and closes. In this mode, picking a
    day or time *stages a draft*; it is applied only on OK, and outside-click /
    Escape cancel the draft. A footer **Clear** sits bottom-left.
  - `use24Hour` (default `false`) — 24-hour time instead of 12-hour AM/PM.
  - New i18n labels: `okButton`, `timeLabel`, `hourLabel`, `minuteLabel`,
    `meridiemLabel`.
  Fully backward-compatible: with no new props the picker stays date-only and
  keeps its click-to-select-and-close behavior.

## [1.14.1] - 2026-12-16

### Fixed

- **`MellowModalCatto` now renders through a React portal to `document.body`.**
  Previously the modal rendered its `position: fixed` overlay inline in the React
  tree, so any ancestor with a CSS `transform`/`filter`/`perspective` became the
  containing block for the fixed overlay and positioned the modal relative to
  that ancestor instead of the viewport (symptom: modals opening off-center or
  anchored to the top of the page). The overlay is now portaled to
  `document.body`, SSR-safe via a client mount gate (returns `null` until
  mounted, guarded by `typeof document`). No public API change; all behavior is
  preserved (open/close animation, Escape-to-close, outside-click backdrop
  close, body scroll lock, `autoCloseTime`, focus). Hardens every consumer of
  the shared modal.

## [1.14.0] - 2026-12-12

### Added

- **`InputCatto` clearable ✕ button** — a trailing clear button that empties the
  field in one click and refocuses the input. Controlled by the new
  `clearable` prop, which defaults to `true`, so any input shows the ✕ while it
  has text. The button only renders when the field has content and is
  interactive (hidden when empty, `disabled`, or `readOnly`). Works in both
  controlled and uncontrolled/React Hook Form (`register()`) usage — clearing
  dispatches a native `input` event so `onChange`/`onChangeNative` fire with an
  empty value. Password inputs keep their existing eye (show/hide) toggle
  instead of a clear button. New props: `clearable`, `clearAriaLabel`
  (default `"Clear"`), and `onClear`. Opt out per-input with `clearable={false}`.

## [1.13.0] - 2026-09-04

### Added

- **`StickyBuyBarCatto`** — a bottom-pinned "buy bar" for product detail pages
  (paddles, balls, any product). Shows a price (+ optional struck-through
  compare-at and a discount-code chip) and a primary Buy link that opens `buyUrl`
  in a new tab with affiliate-safe `rel="nofollow sponsored noopener noreferrer"`.
  Domain-agnostic: the app maps its product onto the props; renders nothing when
  `buyUrl` is absent. Reveals on scroll — hidden while `revealAfterRef` (e.g. the
  hero) is on screen, else after a `revealAfterPx` scroll threshold — so it never
  duplicates an above-the-fold CTA. Prices formatted with `Intl.NumberFormat`
  (`currency`, default USD) unless `priceLabel`/`compareAtLabel` are passed.
  `onBuyClick` analytics hook. Mode-aware theme tokens, `env(safe-area-inset-bottom)`
  padding, an in-flow spacer so content isn't hidden behind the bar, SSR-safe
  (guards `window`/IntersectionObserver), and `motion-reduce` respected.

## [1.12.0] - 2026-08-22

### Added

- **`AccordionCatto`** (+ **`AccordionItemCatto`**) — flexible, accessible
  disclosure accordion. Two APIs: data-driven `items={[{ id, title, content }]}`
  or compound `<AccordionCatto><AccordionItemCatto .../></AccordionCatto>`.
  Supports `type` `"single"`/`"multiple"`, `collapsible`, controlled (`value` +
  `onValueChange`) and uncontrolled (`defaultValue`) modes, optional `storageKey`
  persistence, `variant` (`default`/`bordered`/`separated`), `size`
  (`sm`/`md`/`lg`), `iconPosition`, and per-item `icon`/`disabled`. Accessible:
  `button` headers with `aria-expanded`/`aria-controls`, `region` panels, roving
  Arrow/Home/End keyboard navigation (skips disabled), and `inert` collapsed
  content.

## [1.11.0] - 2026-08-10

### Added

- **`ErrorPageCatto`** — branded, theme-aware template for "not found" / runtime
  -error pages, so apps stop re-implementing them. Pure/presentational: `title`,
  `subtitle`, `description`, `errorCode` badge, `iconType`
  (`error`/`notFound`/`auth`/`server`), a primary action + optional secondary
  action (rendered via `LinkCatto`). Render it from an app's `not-found.tsx` /
  `error.tsx` / `global-error.tsx`.

## [1.10.0] - 2026-08-08

### Added

- **`SidebarTreeNavCatto`** — a generic, data-driven **collapsible nested
  navigation tree** (docs-style sidebar), filling the gap between the flat
  `NavLinkGroupCatto` and the faceted `ProductFilterSidebarCatto`. Arbitrary
  depth via a single `items: NavTreeItem[]` source; **auto-expands the ancestor
  path** to the active item (matched by `currentPath` or `activeKey`) and
  highlights it; per-branch chevron toggle; whole-sidebar collapse to an icon
  rail (controlled or uncontrolled); optional SSR/WebView-guarded localStorage
  persistence (`storageKey`). Accessible: `role="tree"`/`treeitem`,
  `aria-expanded`, roving tabindex + arrow-key navigation, visible focus ring,
  and `motion-reduce` support. Layout-agnostic — the app wraps it in
  `DrawerCatto` on mobile. Exports the `findNavTreePath` helper (drives
  auto-expand and the sibling scroll-row recipe).

## [1.9.0] - 2026-08-06

### Fixed

- **`ProductFilterSidebarCatto`** mobile drawer no longer clips its content. The
  left fly-out is now ~80% of the viewport width (capped at 20rem) with
  horizontal padding, so the left edge and the right-side "Clear all" button are
  fully visible on small phones (360–430px).

### Added

- **`ProductFilterSidebarCatto`** gains **`hideMobileTrigger?: boolean`**. When
  `true`, the drawer still renders but the built-in "Filters" hamburger trigger
  is suppressed — so apps can place their own trigger inline with a page heading
  (right-justified, mobile only) by calling the same `onOpen` they already pass.
  Default `false`; existing consumers are unaffected.

## [1.8.0] - 2026-08-05

### Added

#### Server-side list controls (data-source-agnostic)

Reusable primitives for server-driven lists (paging + sort) so consuming apps
stop hand-rolling `limit` state, "Load more", reset-on-filter-change, and sort
dropdowns. These manage **UI state only** — they know nothing about
Apollo/fetch/GraphQL. Feed the returned `limit`/`orderBy`/`orderDir` into your
own query. Complements `TableCatto` (client-side paging) by solving the
server-side fetch cap it can't.

- **useServerPagingCatto** - Hook owning "Load more" state. Keeps a `limit`
  starting at `pageSize` (default 24); `loadMore()` adds a page; `limit` resets
  to `pageSize` when `resetKey` changes (so filter/search/sort go back to page
  1). Returns `{ limit, loadMore, reset, hasMore, showing }` where `showing(n)`
  builds a "Showing X of N" caption (overridable via `label`).
- **LoadMoreButtonCatto** - Centered load-more button (disabled while `loading`)
  with a subtle "Showing X of N" caption. Hidden when `shown >= total`.
- **SortSelectCatto** - Accessible labeled sort dropdown emitting the selected
  option's `value` string.
- **PaginationCatto** - Numbered prev/next pager (0-based `page`, `pageCount`,
  `onPageChange`) for the classic page-based style.

## [1.0.0] - 2026-02-XX

### Added

#### Components (35)

- **BadgeCatto** - Status badges, count indicators, labels with variants and pulse animation
- **AvatarCatto** - User avatar with image, initials fallback, status indicator, and ring
- **PricingCardCatto** - Pricing tier card for subscription displays with features list
- **ProductCardCatto** - Product display card with image, price, rating, wishlist support
- **QuantitySelectorCatto** - Quantity input with +/- buttons, min/max limits
- **RatingStarsCatto** - Star rating display and interactive input with partial stars
- **CartItemCatto** - Cart line item with image, quantity selector, remove action
- **ButtonCatto** - Versatile button with 10+ variants, loading states, haptic feedback
- **CardCatto** - Content container with collapsible sections, multiple widths/elevations
- **InputCatto** - Text input with validation, icons, multiple variants
- **SelectCatto** - Dropdown select with search, custom rendering, keyboard navigation
- **MellowModalCatto** - Modal dialog with themes, sizes, positions, auto-close
- **TabsCatto** - Tabbed navigation with 4 variants, icons, disabled states
- **LinkCatto** - Styled links with 7 variants, icons, button-style options
- **EmptyStateCatto** - Empty/no-data states with icons, actions, variants
- **ToastCatto** - Notifications with 6 variants, animations, placements
- **CheckboxCatto** - Checkbox input with 4 sizes, custom styling
- **PhoneInputCatto** - Phone number input with auto-formatting, validation
- **TooltipCatto** - Hover tooltips with 5 variants, 4 positions
- **PageLoadingCatto** - Full-page loading spinner with RLeaguez branding
- **InlineLoadingCatto** - Inline loading spinner for containers
- **SkeletonBaseCatto** - Base skeleton with shimmer animation
- **CardSkeletonCatto** - Card-shaped loading skeleton
- **TableSkeletonCatto** - Table loading skeleton
- **BottomNavCatto** - Mobile bottom navigation with hide-on-scroll
- **NavLinkGroupCatto** - Grouped navigation links with section headers
- **DrawerCatto** - Slide-out drawer/sidebar
- **AnimatedHamburgerCatto** - Animated hamburger menu icon
- **HideOnScrollWrapper** - Wrapper that hides content on scroll
- **ThemeSwitcherCatto** - Theme toggle component
- **LanguageSwitcherCatto** - Language/locale switcher
- **SortableHeaderCatto** - Table header with sort indicators
- **PhoneDisplayCatto** - Formatted phone number display
- **LoadingCircleOrangeFancyCatto** - Animated orange loading circle
- **LoadingMessageAndCircleCatto** - Loading with message

#### Hooks (4)

- **useHaptics** - Haptic feedback for mobile (Capacitor integration)
- **useTableStateCatto** - TanStack Table state management
- **useTableInstanceCatto** - TanStack Table instance creation
- **useDragDropList** - Drag and drop list functionality

#### Utilities (3 modules)

- **cn** - Tailwind CSS class merging (clsx + tailwind-merge)
- **phone** - Phone number formatting and parsing
- **keyboard** - Keyboard event handling helpers

#### Themes (2)

- **rleaguez** - Default theme with orange/navy brand colors
- **neon-pulse** - Alternative vibrant theme

#### Features

- Full TypeScript support with strict types
- i18n-ready with customizable labels
- Dark mode support across all components
- Mobile-first responsive design
- Capacitor/native app compatibility
- 739 unit tests with Vitest (including 47 accessibility tests)
- **Storybook 8.6** - Visual component documentation with 35 stories
  - Theme switching (rleaguez / neon-pulse)
  - Dark/light mode backgrounds
  - Accessibility panel integration
  - Auto-generated controls from TypeScript props

### Accessibility

- **ButtonCatto**: `aria-busy` and `aria-disabled` when loading
- **SelectCatto**: Proper `role="combobox"` with `aria-controls` and `aria-label`
- **CheckboxCatto**: Visible `label` prop, `aria-label` fallback, `aria-hidden` on visual element
- **CardCatto**: `aria-level={2}` on heading elements

### Technical

- React 19 compatible
- Tailwind CSS v4 styling
- CVA (class-variance-authority) for variants
- Tree-shakeable ESM bundle (~165KB)

---

## [0.x.x] - Pre-release

Internal development versions used within RLeaguez monorepo.
