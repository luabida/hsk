# Mobile UX Guidelines & Roadmap

This document is the working guideline for every current and future page of 写字 on phones and tablets. The goal is not to shrink the desktop UI: mobile layouts must prioritize one-handed reach, thumb-sized controls, legible type, minimal scrolling, and clear task flow.

## 1. Mobile non-negotiables

1. **No horizontal page overflow** at 320px, 360px, 390px, 430px, and 768px widths. Internal horizontal scrolling is allowed only for genuinely spatial content such as decomposition trees.
2. **Primary touch controls are at least 44x44 CSS pixels** with at least 8px spacing between adjacent targets. Inline Chinese text links may use a smaller visual footprint but need a minimum 24px hit area and generous line-height.
3. **Inputs, selects, and textareas use at least 16px text on mobile** to prevent iOS Safari auto-zoom.
4. **No interaction depends on hover.** Every hover affordance needs a visible default state and a clear pressed/active state.
5. **Bottom navigation is the primary page switcher on phones/tablets.** It lives in the thumb zone and respects `env(safe-area-inset-bottom)`.
6. **One column at a time.** Panels stack in task order; duplicate headers, unnecessary metadata, and nested cards are removed or tightened.
7. **Dialogs become bottom sheets** on mobile, use dynamic viewport height (`dvh`), keep a 44px close button, and respect safe areas.
8. **All user-facing new strings ship in English and Brazilian Portuguese** through `js/i18n.js`.
9. **Floating controls never permanently cover content.** Scrollable pages reserve bottom padding for the bottom navigation and, on Practice, the card action dock.
10. **Motion respects `prefers-reduced-motion`.** Avoid hover transforms and large animated layout shifts on touch devices.

## 2. Breakpoints and layout tokens

| Range | Intent |
| --- | --- |
| `> 860px` | Desktop: topbar navigation, multi-column workspaces |
| `<= 860px` | Mobile/tablet shell: compact sticky header, bottom tab bar, single-column pages |
| `<= 640px` | Phone refinements: bottom-sheet dialogs, tighter panel spacing, larger controls |
| `<= 380px` | Very small phones: 8px page gutters, compact calendar/heatmap sizing, stacked actions |

Core mobile tokens:

- Page gutter: `12px` (`8px` below 380px)
- Panel padding: `16px` (`14px` on very small screens)
- Stack gap: `12px`–`16px`
- Standard control height: `44px`
- Large action height: `48px`
- Bottom navigation height: `58px + env(safe-area-inset-bottom)`
- Card action dock height: ~`54px`, placed above the bottom navigation
- Minimum body copy: `14px`–`15px`
- Minimum caption/uppercase label: `11px`–`12px`
- Chinese display sizes: `28px`–`44px` depending on hierarchy; sentence characters remain readable without wrapping awkwardly

## 3. Navigation shell

### Header (mobile)

- Sticky, compact, solid background for reliable contrast and fixed-descendant behavior.
- Row 1: seal brand, language toggle, sync, Practice-only import button, help.
- Row 2 (Practice only): full-width deck picker.
- The desktop top navigation is hidden from the header on mobile and rendered as the bottom tab bar instead.
- Language, sync, and help controls are 44x44px targets. The deck picker and import button are 44px tall.
- Deck picker and import controls remain hidden outside Practice, matching desktop behavior.

### Bottom tab bar

- Five equal-width tabs: Practice, Dictionary, Adverbs, Scenes, Progress.
- Minimum 44px tab height, clear active pill, disabled state for Progress without a deck.
- Fixed to the bottom with `padding-bottom: env(safe-area-inset-bottom)`.
- Page content reserves `58px + safe-area + 20px` bottom padding.

### Practice action dock

- Fixed above the bottom tab bar, centered, and never overlapping the tab bar.
- All six actions (`+1`, `+5`, `+10`, previous, next, complete) are at least 44x44px.
- The Study page reserves extra bottom padding so the writing pad and answer content can scroll completely clear of the dock.

## 4. Typography and readability

- Body copy: 14px–16px; secondary copy: 13px–14px.
- Uppercase section labels: 12px minimum on mobile with reduced letter spacing.
- Pinyin/definitions: 12px–14px, never 8px–10px.
- Metadata, tags, and micro-badges: 11px minimum; decorative counters may stay compact but must remain readable.
- Avoid truncating task-critical text. Ellipsis is acceptable for secondary dictionary meanings, pinyin helpers, and card meta.
- Use `overflow-wrap: anywhere` in dialogs, patterns, and user-entered scene text.
- Inputs: 16px text, 44px minimum height, visible focus ring.

## 5. Page-by-page checklist

### Practice

- Compact card: mode tabs (44px tall), reveal button (44px), reduced dead space around the Hanzi, audio control (44px), sentence/answer blocks with comfortable padding.
- Card audio and sentence audio controls must not be tiny floating circles.
- **Writing comes before Typing** on mobile: the writing pad is the primary task. Typing is secondary and appears below Writing.
- Origin panel, when opened, appears at the top of the side stack and uses full-width cards with 44px controls.
- Writing pad uses available width up to 360px and remains square.
- Action dock sits above the bottom tab bar with 44px buttons.
- Empty state, waiting countdown state, and "Show next card now" use full-width 44px actions.
- Listen mode centers the large audio control and keeps the reveal action reachable.
- Typing input uses 16px text and 48px height; preview is legible and wraps naturally.

### Dictionary

- Search field is 44px tall with 16px input text and a 44px clear button.
- Mobile results use one column with 44px+ rows; character glyph boxes remain visually distinct.
- After selecting a character, Details appears before the search results list; the user can return to results by scrolling.
- History back/forward controls are 44x44px.
- Decomposition trees may scroll horizontally inside their own container; clickable tree boxes are at least 44px tall/wide where space allows.
- Component tiles, origin chips, and word/homophone tiles have 44px+ targets.
- Words/homophones grids adapt to width with no clipped pinyin; scroll containers use momentum scrolling and `overscroll-behavior: contain`.
- Mere metadata labels may be compact, but definitions and pinyin are at least 12px.

### Adverbs

- Search and category filters come first. Category filters are a single horizontally scrollable chip row with 44px touch height, not a wrapped block of tiny chips.
- All Adverbs directory remains above the current sentence on mobile, but uses a bounded scroll area with comfortable entry cards and readable metadata.
- Current sentence, pinyin, English translation, and "swap adverb" choices appear next.
- Adverb choices use a two-column grid on phones with 44px+ targets and readable pinyin/meaning.
- Sentence builders use a bounded, scrollable single-column list on phones so labels and reference sentences stay readable and the page does not become a multi-thousand-pixel list; a two-column grid may return on wider tablets.
- Builder, category, search, and clear controls all meet touch-target rules.

### Scenes

- Search panel stays at the top; result rows are at least 56px tall.
- Scene builder is a single-column form: Actor, Set, Room, then Props, then Script.
- All inputs and textareas are 44px minimum, use 16px text on mobile, and preserve comfortable vertical writing space.
- Prop rows wrap cleanly: glyph + info on one line, full-width input below on phones.
- Same Sound homophone tiles remain 44px+ targets; the `scene` marker remains legible at 10px–11px.
- Visual pattern cards are readable, with 12px+ metadata and bounded scrolling.
- Homophone practice options are 48px+ and wrap in a responsive grid; retry buttons are 44px+.
- Completion semantics remain: actor + set + room (default or custom) + all component props; script is optional.

### Progress

- Daily progress summary and schedule controls stack comfortably; goal input is 44px tall with 16px text; shuffle/reset are 44px.
- Month navigation buttons are 44px.
- Heatmap stays usable on phone widths: weekday row labels collapse, cells remain near/at 44px where width allows, and the heatmap container can scroll horizontally on very narrow screens without causing page overflow.
- Legend text is at least 12px; day-detail word chips are 44px tall with readable pinyin.
- Selected-day panel follows the calendar; empty states remain concise.

### Help and Sync dialogs

- Mobile dialogs dock to the bottom as sheets (`width: 100%`, rounded top corners, `max-height: 88dvh`) and use their own internal scroll.
- Sticky dialog header with 44px close button; body has bottom safe-area padding.
- Sync code input and display use 16px monospace text, 44px height, and stack cleanly above action buttons.
- Create/link/now/disconnect/copy actions are at least 44px tall and wrap without overflow.
- Help shortcut keys remain readable; deck rows stack cleanly with 44px delete buttons.

### Toasts, drop overlay, loading

- Toasts sit above navigation/dock areas, use readable 14px text, and never trap interaction.
- Drop overlay is Practice-only and scales its card to phone width.
- Busy/loading overlay stays centered and legible.

## 6. Component standards for future features

- **Buttons:** 44px minimum height on mobile; primary action full-width when it is the sole next step; no icon-only buttons without `aria-label`.
- **Segmented controls/tabs:** 44px height, clear selected state, horizontal scroll only when labels cannot fit.
- **Lists:** one primary item per row on phones unless items are genuinely compact (e.g. homophone tiles); never combine tiny font with tight padding.
- **Cards:** avoid cards inside cards. Use dividers and spacing for secondary grouping.
- **Forms:** label above control, 44px+ controls, 16px input text, inline errors with `role="alert"`.
- **Dialogs:** bottom sheet pattern on mobile, sticky header, safe-area padding, no horizontal scroll.
- **Scroll regions:** add `overscroll-behavior: contain`, `-webkit-overflow-scrolling: touch`, and a visible/felt boundary; do not nest horizontal page scroll.
- **Icons:** decorative SVGs `aria-hidden`; controls keep visible pressed/active/focus states.
- **New strings:** add English and `pt-BR` entries and include in `tests/i18n.test.js` coverage checks.

## 7. Accessibility and performance

- Maintain logical heading order and landmark regions (`header`, `nav`, `main`).
- Preserve `aria-current="page"`, `aria-selected`, `aria-pressed`, and live regions for dynamic feedback.
- Focus outlines must remain visible on all controls.
- Respect safe-area insets (`viewport-fit=cover`, `env(safe-area-inset-bottom/top)`).
- Avoid heavy fixed effects on mobile; keep shadows/borders light and avoid horizontal overflow from long labels.
- Use CSS-only responsive overrides where possible; avoid JS layout hacks for sizing.
- Verify on touch emulation with `hasTouch` and multiple viewport widths.

## 8. Mobile QA checklist

Run for every page and dialog at `390x844`, `360x800`, `320x700`, and `768x1024`:

- [ ] No horizontal page overflow (`scrollWidth <= innerWidth`).
- [ ] No content hidden beneath bottom navigation or Practice action dock.
- [ ] All primary controls are 44px+; icon buttons have accessible names.
- [ ] Inputs are 16px and do not trigger iOS zoom.
- [ ] Bottom tab bar shows active state and reaches all five pages.
- [ ] Practice-only deck picker/import remain hidden on other tabs.
- [ ] Dialogs fit viewport, scroll internally, and close via button/backdrop.
- [ ] Text is legible: no task-critical 8px–10px text.
- [ ] Long Portuguese strings wrap without overlap.
- [ ] Sync, scenes, dictionary, adverbs, and progress interactions still work after layout changes.
- [ ] `npm test` passes.

## 9. Delivery roadmap

### Phase 0 — Foundation (this step)
- Add viewport safe-area metadata and mobile design tokens.
- Introduce bottom navigation, compact sticky header, and safe-area-aware bottom spacing.
- Define this guideline document as the contract for future pages.

### Phase 1 — Core study loop
- Compact the Practice card and reorder Writing before Typing.
- Enlarge writing/typing/audio/reveal controls.
- Move the action dock above bottom navigation and reserve scroll clearance.
- Optimize Progress summary, heatmap, and day details.

### Phase 2 — Reference workspaces
- Rework Dictionary search, result rows, detail ordering, trees, chips, and word tiles.
- Rework Adverbs chips, scroll regions, sentence hierarchy, choices, and builders.
- Increase type sizes and touch targets across both pages.

### Phase 3 — Scenes and system dialogs
- Optimize scene search, builder form, props, homophones, pattern, and practice.
- Convert Help/Sync to mobile bottom sheets.
- Expand form controls and copy actions to touch size.

### Phase 4 — Verification and polish
- Run automated mobile audits for overflow, target sizes, tiny text, and hidden controls.
- Capture screenshots for every page at phone widths.
- Verify English and Portuguese layouts.

### Phase 5 — Ongoing future work
- Apply this checklist to every new panel, dialog, filter, card type, and form.
- Prefer bottom sheets over centered modals for new mobile overlays.
- Prefer horizontal chip rows over wrapped dense chips.
- Keep primary actions in the thumb zone and secondary metadata above 11px.
- Re-run the audit whenever navigation, Practice, or sync UI changes.

## 10. Current implementation status

- **Phase 0 — complete:** safe-area viewport, mobile tokens, compact sticky header, bottom tab bar, guideline document.
- **Phase 1 — complete:** compact Practice card, Writing before Typing, 44px controls, action dock above bottom navigation, Progress heatmap and controls optimized.
- **Phase 2 — complete:** Dictionary and Adverbs mobile layouts, scroll regions, chip rows, and typography updated.
- **Phase 3 — complete:** Scenes form/pattern/practice optimized; Help and Sync dialogs converted to bottom sheets.
- **Phase 4 — complete:** automated checks at 320, 360, 390, 430, 768px show no horizontal overflow, no small primary touch targets, and no sub-12px text.
