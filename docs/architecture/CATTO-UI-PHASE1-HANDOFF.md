# @ccatto/ui — Phase 1 Handoff: port rz-ahead features upstream

> **For a maintainer / chat working in the `catto-packages` repo.**
> Everything below the horizontal rule is a **ready-to-paste prompt**. It is
> self-contained: the actual RLeaguez (rz) implementation snippets are embedded
> so you do **not** need access to the rz repo. Copy from the rule down into a
> fresh chat in this repo.

**Why this exists:** RLeaguez vendors its own fork of `@ccatto/ui` (a local
`@catto/ui` workspace). Over time that fork drifted *ahead* of the published
package on a few components. We already pulled the big ones upstream (modal
portal, clearable input). This handoff ports the remaining confirmed rz-ahead
features into `@ccatto/ui` so **every** consumer inherits them and the fork can
eventually be retired.

- **Current `@ccatto/ui` version:** `1.14.1`
- **rz reference commit/branch:** `rz-46` (RLeaguez), local `@catto/ui` package
- **rz source pointers** (for deeper context only; snippets are inlined below):
  - `packages/ui/src/components/Input/InputCatto.tsx`
  - `packages/ui/src/components/Modal/MellowModalCatto.tsx`
  - `packages/ui/src/components/Table/TableControlsCatto.tsx`
  - `packages/ui/src/components/Table/TableCatto.tsx`

---

# PROMPT — Port rz-ahead `@ccatto/ui` features (Phase 1)

You are working in the **`catto-packages`** monorepo (publishes `@ccatto/ui`).
RLeaguez maintains a vendored fork of this library that drifted ahead. Port the
features below **upstream** into `@ccatto/ui`. Work on a feature branch off
`main`; open one PR.

## Ground rules
- **Yarn only**, never `npm install`.
- **Additive / backward-compatible only.** New props default to current behavior.
  Do not change any existing public prop signature or default.
- Match this repo's file style by hand: **2-space indent, double quotes**.
  Do **not** run bare `yarn prettier` across the repo. If you must format, scope
  it: `npx prettier --write --no-config --double-quote <specific files>`.
- Add/extend **unit tests per feature** (vitest). Keep existing tests green.
- Verify before publishing:
  - `yarn workspace @ccatto/ui typecheck`
  - `yarn workspace @ccatto/ui test:run`
  - `yarn workspace @ccatto/ui build` (ESM + CJS + DTS; confirm `'use client'`
    is preserved on output)
- **Minor** semver bump (`1.14.1` → `1.15.0`), CHANGELOG entry, merge to `main`
  (auto-publishes). **Report the published version back** so rz Phase 2 can bump
  its `@ccatto/ui` dependency.

## Already upstream — do NOT re-port
- **MellowModalCatto portal to `document.body`** (shipped `1.14.1`).
- **InputCatto clearable ✕** button (shipped `1.14.0`).
- **`'use no memo'`** directive on the Table components (already present in
  `TableControlsCatto` — it opts out of the React Compiler because `table` is a
  mutable ref).
- **StickyBuyBar in-flow spacer** (already present).

---

## Task 0 — Source-level diff first (don't skip)

The rz audit that produced this list could only see the **published npm bundle**,
not source. You have the real `@ccatto/ui` source. Before porting, do a proper
component-by-component diff of the four files below against the rz snippets in
this doc, **and** scan the rest of each component for any *other* rz-ahead
behavior not captured here (comments, a11y attrs, class tweaks, guards). Port
anything additive you find, and list it in the PR description under
"Task 0 extras".

---

## Feature A — InputCatto: exclude date-like inputs from the clear ✕

**Why:** native `date`/`time`/`datetime-local`/`month`/`week` inputs render a
built-in picker indicator on the right; a custom clear ✕ overlaps it.

**rz source (target behavior):** add an `isDateLike` computation and include
`!isDateLike` in the clear-eligibility check.

```tsx
// iOS/Safari native date & time inputs keep an intrinsic content width and
// ignore width shrink, overflowing narrow containers. appearance-none +
// box-border + webkit value alignment make them honor w-full/min-w-0.
const isDateLike = [
  "date",
  "time",
  "datetime-local",
  "month",
  "week",
].includes(type);

const currentHasValue =
  value !== undefined ? value.length > 0 : internalHasValue;
const clearEligible =
  clearable &&
  type !== "password" &&
  !isDateLike &&
  !disabled &&
  !props.readOnly;
const showClear = clearEligible && currentHasValue;
const useRelativeWrapper = clearEligible;
```

**In `@ccatto/ui` today:** `clearEligible` exists but has **no** `isDateLike`
term. Add the `isDateLike` const and the `!isDateLike &&` line. (Our current
eligibility already covers `clearable`, `type !== "password"`, `!disabled`,
`!props.readOnly` — just insert the date-like exclusion.)

**Related rz-ahead width handling (port together):** rz also makes native
date/time inputs honor `w-full`/`min-w-0`:

```tsx
// appearance-none + box-border + webkit value alignment make native date/
// time inputs honor w-full/min-w-0 (see isDateLike computed above).
const dateLikeClasses = isDateLike
  ? "appearance-none [&::-webkit-date-and-time-value]:text-left [&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-datetime-edit]:min-w-0"
  : "";
```
…and rz's input class string adds `block box-border` and interpolates
`${dateLikeClasses}` (see Feature B for the full class string).

**Tests:** `type="date"` with a value renders **no** clear ✕; `type="text"`
still does.

---

## Feature B — InputCatto: suppress the native WebKit search ✕ (no double-✕)

**Why:** `type="search"` (and some browsers' text inputs) render a native
`::-webkit-search-cancel-button`. With our custom ✕ that shows **two** clear
buttons. Hide the native one whenever our wrapper reserves the right padding.

**rz source (target):** the input class string, note the
`[&::-webkit-search-cancel-button]:appearance-none` added alongside `pr-10`:

```tsx
// Combine all classes for input
const inputClasses = `
  ${width}
  block box-border max-w-full min-w-0
  ${dateLikeClasses}
  ${sizeClasses[size]}
  ${getVariantClasses()}
  ${disabled ? stateClasses.disabled : stateClasses.default}
  ${focusClasses}
  ${useRelativeWrapper ? "pr-10 [&::-webkit-search-cancel-button]:appearance-none" : ""}
  rounded-md
  ${className}
`
  .trim()
  .replace(/\s+/g, " ");
```

**In `@ccatto/ui` today:** the equivalent line is
`${useRelativeWrapper ? "pr-10" : ""}` (our var may be named `showRightAdornment`
or `useRelativeWrapper` — match whatever is there). Append
`[&::-webkit-search-cancel-button]:appearance-none` to that branch. Optionally
also adopt `block box-border` + `${dateLikeClasses}` from Feature A.

**Tests:** `type="search"` with a value shows exactly **one** clear affordance
(assert the input class contains `[&::-webkit-search-cancel-button]:appearance-none`).

---

## Feature C — MellowModalCatto: `mobileFullHeight` prop

**Why:** on phones a short vertically-centered card hides long forms behind the
keyboard. `mobileFullHeight` renders a full-height, top-anchored sheet with an
internally scrollable body on `<640px`, falling back to the normal centered,
sized layout on `sm+`.

**rz source — the prop (add to `MellowModalCattoProps`):**
```tsx
/**
 * On mobile (<640px), render the modal full-height and top-anchored with an
 * internally scrollable body instead of a short, vertically-centered card.
 * This keeps long forms usable and lets a focused field scroll up above the
 * on-screen keyboard (fixes selects/inputs being hidden behind it). On sm+
 * screens the modal falls back to the normal centered, sized layout.
 */
mobileFullHeight?: boolean;
```
Destructure with a safe default: `mobileFullHeight = false,`.

**rz source — the layout logic (replaces the hardcoded `p-4` + max-height):**
```tsx
const positionClasses = {
  center: "items-center",
  top: "items-start pt-16",
  bottom: "items-end pb-16",
};

// On mobile, full-height modals fill the screen but keep a small inset so the
// rounded corners clear the device's rounded screen corners. Safe-area padding
// (notch / home-indicator) is applied via inline style below so it doesn't
// depend on Tailwind scanning arbitrary env() classes. On sm+ the modal
// returns to the normal padded, position-aligned layout.
const outerLayout = mobileFullHeight
  ? `items-stretch sm:items-center sm:${positionClasses[position]}`
  : `p-4 ${positionClasses[position]}`;

// Inset + safe-area padding for the full-height mobile sheet. env() insets are
// 0 on desktop, so this leaves a plain 0.75rem gutter there.
const outerStyle: React.CSSProperties | undefined = mobileFullHeight
  ? {
      paddingTop: "max(0.75rem, env(safe-area-inset-top))",
      paddingRight: "max(0.75rem, env(safe-area-inset-right))",
      paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
      paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
    }
  : undefined;

const maxHeightClass = size === "full" ? "max-h-[95vh]" : "max-h-[85vh]";
// Full-height (fills the safe inset area) with rounded corners on mobile;
// sized + rounded on sm+.
const boxSizing = mobileFullHeight
  ? `h-full max-h-full rounded-2xl sm:h-auto sm:rounded-lg sm:${maxHeightClass}`
  : `rounded-lg ${maxHeightClass}`;
```

**rz source — wire it into the JSX:**
- Outer container: use `${outerLayout}` instead of the hardcoded
  `p-4 ${positionClasses[position]}`, and add `style={outerStyle}`:
  ```tsx
  <div
    className={`fixed inset-0 z-50 flex justify-center overflow-hidden transition-all duration-300 ${outerLayout} ${
      isAnimating ? "opacity-100" : "opacity-0"
    }`}
    style={outerStyle}
    onClick={handleBackdropClick}
  >
  ```
- Modal box: swap the hardcoded `rounded-lg ... ${size === "full" ? "max-h-[95vh]" : "max-h-[85vh]"} overflow-y-auto`
  for `${boxSizing} overflow-x-hidden overflow-y-auto`.

**In `@ccatto/ui` today (post-1.14.1):** the modal already portals via
`createPortal(overlay, document.body)` — keep that. You are only swapping the
outer-layout/box-sizing to be `mobileFullHeight`-aware. Current outer div is
`... flex justify-center p-4 ... ${positionClasses[position]} ...` and the box
hardcodes `rounded-lg` + the max-height ternary; replace per above.

**Tests:** `mobileFullHeight` defaults off (centered layout unchanged); when
`true`, the outer wrapper includes `items-stretch` and the box includes
`h-full`.

---

## Feature D — TableCatto / TableControlsCatto: controlled server-search

**Why:** the built-in filter only narrows **already-loaded** rows, and a server
refetch wipes what the user is typing. These two additive props let the parent
own the search value (server-side) so any row is findable and the input can't be
reset mid-type.

**New props (both additive, both optional):**
- `onFilterTextChange?: (value: string) => void` — fires the raw text on every
  change; drive a server-side search with it (in addition to client filtering).
- `searchValue?: string` — when provided, the input is **parent-controlled**
  (server mode): it is not synced to the table's internal filter, so a refetch
  can't clobber it, and the client-side global filter is bypassed.

**rz source — `TableControlsCatto` prop types:**
```tsx
/**
 * Fires with the raw input text on every change. Use this to drive a
 * SERVER-side search (e.g. refetch all matching rows), in addition to the
 * built-in client-side filtering of already-loaded rows.
 */
onFilterTextChange?: (value: string) => void;
/**
 * Controlled search value. When provided, the input is driven entirely by the
 * parent (server-side search) — it is NOT synced to the table's internal
 * filter state, so a data refetch can't wipe what the user is typing, and the
 * client-side global filter is bypassed (the server already returns matches).
 */
searchValue?: string;
```

**rz source — the controlled/uncontrolled logic inside `TableControlsCatto`:**
```tsx
// Local state for the input value — REQUIRED for controlled InputCatto.
// Without this, typed text disappears because table state doesn't sync
// back fast enough for React's controlled input reconciliation.
const [inputValue, setInputValue] = useState(tableFilterValue);

// Sync local state when external filter changes (e.g., programmatic clear)
useEffect(() => {
  setInputValue(tableFilterValue);
}, [tableFilterValue]);

// Controlled (server-side) mode: the parent owns the value; don't touch the
// table's internal filter (that's what got wiped on refetch) — just report.
const isControlled = searchValue !== undefined;
const effectiveValue = isControlled ? searchValue : inputValue;

const handleFilterChange = (value: string, _event?: unknown) => {
  if (isControlled) {
    onFilterTextChange?.(value);
    return;
  }
  setInputValue(value); // Update local state immediately for responsive input
  if (isGlobalMode) {
    table.setGlobalFilter(value);
  } else if (filterVal) {
    table.getColumn(filterVal)?.setFilterValue(value);
  }
  // Let the caller also run a server-side search (search all rows, not just
  // the ones already loaded into the table).
  onFilterTextChange?.(value);
};

// Show filtered count only in client mode (server mode already narrowed).
const isFiltering = !isControlled && effectiveValue.length > 0;
```

The `InputCatto` is rendered `value={effectiveValue}` `onChange={handleFilterChange}`
`inputMode="search"`. Note the width constraint lives on a **wrapper** around the
input (not the input itself) so the clear ✕ stays glued to the field:
```tsx
{/* Width on the wrapper (not the input) so InputCatto's clear "✕" — positioned
    at the input's right edge — stays glued to the field instead of floating to
    the far right of a full-width parent. The ✕ clears the filter for free: it
    dispatches a native input event → onChange('') fires. */}
<div className="w-full max-w-[280px] md:max-w-sm">
  <InputCatto
    placeholder={`Filter by ${safeFilterText}`}
    value={effectiveValue}
    onChange={handleFilterChange}
    inputMode="search"
  />
</div>
```

**rz source — `TableCatto` passes the props through** to `TableControlsCatto`:
```tsx
// prop types
onFilterTextChange?: (value: string) => void;
searchValue?: string;

// destructure (searchValue has no default; onFilterTextChange optional)
onFilterTextChange,
searchValue,

// render
<TableControlsCatto
  table={table}
  filterText={filterText}
  filterVal={filterVal}
  filterMode={filterMode}
  onFilterTextChange={onFilterTextChange}
  searchValue={searchValue}
/>
```

**In `@ccatto/ui` today:** `TableControlsCatto` already has `'use no memo'` and
the `safeFilterText` handling. Add the two props + the controlled logic; thread
them through `TableCatto`. Keep the uncontrolled path byte-for-byte as-is so
existing consumers are unaffected.

**Tests:** uncontrolled mode still filters client rows and shows the
`filtered / total` count; when `searchValue` is passed, typing calls
`onFilterTextChange` with the raw value and does **not** mutate the table's
internal filter (and the count is hidden).

---

## Ship checklist
- [ ] Task 0 source diff done; extras listed in PR.
- [ ] Features A–D implemented, additive, existing tests green.
- [ ] New unit tests per feature.
- [ ] `typecheck` + `test:run` + `build` pass (`'use client'` preserved).
- [ ] `@ccatto/ui` bumped `1.14.1` → `1.15.0`; CHANGELOG updated.
- [ ] PR merged to `main`; publish workflow succeeded; **report the published
      version number** (e.g. `@ccatto/ui@1.15.0`) back for rz Phase 2.
