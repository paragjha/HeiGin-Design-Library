# Changelog

All notable changes to `@heigin/ui` are recorded here. This project follows [Semantic Versioning](https://semver.org).

## Unreleased

## 0.5.0 — 2026-12-23

Eighteen new components since 0.3.0, a new `WorkspaceSwitcher` variant and six colour tokens. Nothing was removed or renamed. 0.4.0 was never published to npm; its changes are included here.

### Added — 2026-12-23

- `HoldDeleteButton`: press and hold to delete. The label types itself into the bin while pixels fill the pill, then Undo brings it back. [Reference](https://vibrant.design/feed/y7fnva8-hold-to-delete-button)
- `HoldToConfirm`: a segmented pixel bar with a countdown, for actions that can't be undone. [Reference](https://vibrant.design/feed/g830j8v-hold-to-delete-confirmation)
- `KanbanBoard`: a drag board with a leaning card, a sliding drop slot and keyboard moves. [Reference](https://vibrant.design/feed/m3t4yho-smooth-kanban-drag-board)
- `AsciiScene`: eleven animated scenes drawn in type, where light and wind change the characters nearby. Five are weather and plants (fireworks, snowfall, ginkgo, winter tree, lily). Six are places lit by their subject (night desk, daylight screen, sleeping knight, crossing, evening train, sunlit lake). Give the tree a `progress` from 0 to 1 and it grows with a job such as an import, then lights up. Inspired by reels from leo.code.art and leptoascii on Instagram.

### Added — 2026-12-17

- `OtpInput` — A one-time code field whose digits grow out of dashes, with a sliding caret, a checking sweep, and error and success states. [Reference](https://vibrant.design/feed/f235hcf-dash-otp-input)
- `AgentStatus` — Pixel sprites and a short label for what an agent is doing. [Reference](https://vibrant.design/feed/ps5k3ai-pixel-agent-status-icons)
- `DistortionWave` — A chromatic wave that carries one view into the next; re-exports the MIT-licensed `distortion-waves`. [Reference](https://vibrant.design/feed/80el7l4-distortion-waves-react-library)

### Added — 2026-12-14

- `OnboardingFlow` — Guided setup with a dark split layout, a step indicator and a centred finish. [Reference](https://vibrant.design/feed/4rv6iwf-supercmd-onboarding-flow)
- `PortfolioCard` — A compact profile with a work history, layered project previews and a dimensional flower. [Reference](https://vibrant.design/feed/lb7h9oo-minimal-dark-portfolio-card)
- `DottedChart` — A halftone chart with an iridescent sweep across area, line, bar, pie and radar views. [Reference](https://vibrant.design/feed/83g55ty-glowing-dotted-analytics-chart)
- `ImageUpload` — A single-image dropzone that brings the photo into focus as the transfer progresses. [Reference](https://vibrant.design/feed/dgz0al6-image-upload-progress-animation)

### Added — 2026-12-09

- `DeployStatusCard`: stacked dark terminal deployment cards with an animated LED dot-matrix progress bar canvas, monospace logs, failure glow state, depth-layered ancestor strips and `Deployed` duration pills.
- `SegmentedChart`: dark glowing spline time-series chart with diamond milestone lines, hover crosshair + white date capsule, replay animation and sharp-cornered drag range selection with live percentage delta readouts.
- `WorkflowCanvas`: interactive dark dot-grid node canvas with draggable nodes, cubic Bezier wires, magnetic electric snap arcs, coloured connection pulses, unplug/re-wire support and keyboard port wiring.
- `BorderBeam`: a mood-adaptive border beam for cards, prompt bars and status pills. Supports a 4×4 Bayer pixel-matrix `dither` variant (default) and a continuous `smooth` variant, five emotional moods (`neutral`, `calm`, `focused`, `excited`, `frustrated`), continuous `intensity`, optional pointer-kinematics `adaptive` tracking (`onMoodChange`), and a `completed` dispersal burst of fading pixel sparks. Works as a wrapper or childless overlay, reads computed border radius and surface tone automatically, pauses off screen and paints a still frame under reduced motion.
- `GlowPrompt`: a dark prompt bar with a rainbow pixel equalizer glowing along its lower edge. The glow idles in a slow wave, jumps while you type and races while `working`, when the send button turns into a stop button (`onStop`). Enter sends (`onSubmit`), Shift+Enter adds a line, and the text box grows to 220px. Controlled or uncontrolled. `leading` and `trailing` hold controls on the glow, and `hint` / `hintActions` fill a strip tucked under the card. `GlowPromptChip` is the translucent pill for those controls (round when icon-only). A hidden status line announces the work; the canvases pause off screen and hold still under reduced motion.
- `Dictation`: speech to text in the same style. Press the microphone and the equalizer follows your voice (Web Audio levels, spread on a log scale), words appear as they're recognised (browser speech recognition), and each finished phrase goes to `onTranscript`. The microphone is asked for only on the first press. It says so when the browser can't dictate, the microphone is blocked, or the speech service can't be reached.

### Added — 2026-11-28

- `AppSidebar`: a two-level sidebar with an icon rail for top-level areas and a collapsible panel for the current area's pages. The rail links carry tooltips; the panel has groups with optional counts and add buttons. It collapses to leave the rail, uses `inert` on the hidden panel, and renders as two `<nav>` elements with `aria-current` on the active link.
- `WorkspaceSwitcher` now takes `variant="stacked"`, which shows the name over the caption, borderless.

### Tokens and dependencies

- Six new colour tokens: `night`, `paper`, `sky`, `iris`, `orchid` and `apricot`. The dark artwork panels, `DottedChart` and `PortfolioCard` use them.
- `distortion-waves` (MIT) is a new dependency, for `DistortionWave`.

## 0.3.0 — 2026-11-26

### Added

- `StorageScanner`: a storage meter for a disk or a workspace. The total used, a canvas bar of dot-matrix segments (one per category, in its own colour), a legend of categories and a footer suggestion with its action. `status` is `scanning` (the bar grows behind a glowing edge, with the current `path`), `clearing` (sparks fly off the shrinking segment, the action button is busy) or `ready`. Pass sizes as they're counted; the bar eases between them. Categories are buttons: hover, focus or pick one to light its segment and show its `detail`. The bar is a `meter`, a hidden status line announces the work, and under reduced motion the dots hold still. Follows the HeiGin theme tokens, light or dark.
- `SectionIndex`: a section index for long pages. A short tick per section, the current one longer and darker, opens into a card of section names on hover or focus; picking one scrolls there and moves focus into it. `placement="fixed"` (default) pins it to the left edge while its sections are on screen and hides it below 1024px; `placement="static"` leaves it in the flow. Follows the window or a `scrollRoot`.

## 0.2.0 — 2026-11-18

### Added

- `AgentTaskTrail`: a live timeline of an agent working through a task, with service icons, ticking timers, sub-steps on a branching rail and an approval gate (`onApprove` / `onDecline`).
- `AgentDecisionTree`: a queue of decisions an agent needs from a person, drawn as a tree with follow-up options, consequences, the agent's pick, an agent's note, "Other…" free text and the agent's reply. Number keys work only while focus is inside it. Stacks below a 760px container.
- `AgentThinking`: a thinking timer, the steps as they happen and a dithered dot visual (raymarched, Bayer-dithered canvas) that reshapes per step, then the answer. The visual pauses offscreen and shows a still frame under reduced motion.
- `TypeMotion`: a headline whose letters turn into artwork under the pointer, with eight effects (lens, pop, shuffle, word, bubble, swell, sticker, burst). Ships HeiGin orbs, symbols and the mark as default artwork; pass `artwork` for your own images or elements.
- `Loader`: one loading indicator with `variant="orb"` (the thinking orb, default) or `"spinner"`. The three agent components take the same choice through their `loader` prop.
- `HeiGinMark`: the HeiGin mark, on its tile or bare in `currentColor`. The agent components use it as the default agent icon.
- `ThinkingOrb`: a dotted orb for agent activity with nine states at 64, 32 and 20px. Wraps the MIT-licensed [`thinking-orbs`](https://github.com/Jakubantalik/thinking-orbs) package by Jakub Antalik, which is now a dependency.
- `NativeSelect` is exported from the package root. It was documented but missing from the entry point.

## 0.1.1 — 2026-10-11

### Fixed

- Menus and selects opened inside a Dialog or Drawer rendered behind it. The `--hg-z-popover` token is now 110 (above `--hg-z-modal` 100).
- `Pagination`: removed an unused React import.

### Docs

- New **Builder**: compose pages, sections or components from library blocks and copy type-checked TSX.

## 0.1.0

### Added

- Design tokens taken from the live HeiGin CRM's production stylesheet (114 tokens, each tagged with its evidence: observed, derived or proposed), shipped as JSON, CSS custom properties (`--hg-*`), TypeScript, and an optional Tailwind v4 theme.
- 28 primitive modules built on Base UI: Button, IconButton, Field, Input, Textarea, SearchInput, Select, Checkbox, RadioGroup, Switch, Tabs, DropdownMenu, Pagination, Table, Badge, Avatar, Card, EmptyState, Skeleton, Spinner, Kbd, VisuallyHidden, Dialog, AlertDialog, Drawer, Popover, Tooltip and Toast.
- 16 CRM pattern modules: PageHeader, MetricCard, MoneyValue (INR formatters), StatusBadge (registry), SLAClock, ChannelMark, TrustRungBadge, ApprovalCard, TaskRow, ConversationListItem, ActivityTimeline, FilterChip, FilterToolbar, RecordHeader, DealStage and SidebarNav. These are **proposed** until the signed-in CRM screens are inspected.
- Copy-source manifests and the `copy-component` script.

### Accessibility (deviations from production, proposed)

- `success-ink`, `danger-ink` and `input-focus-border` tokens fix text and focus contrast. See `docs/design-audit.md`.

### Source-copy

- First release: no migration needed.
