# Changelog

All notable changes to `@heigin/ui` are recorded here. This project follows [Semantic Versioning](https://semver.org).

## Unreleased

### Added — 2027-01-01

- Select any of the six space loaders to copy its named import and a matching example. The terminal preview adapts to the available width.
- The watercolor footer now uses HeiGin branding, a blue satchel and swaying grass. Its preview grows with the artwork and copy.
- Space loader tracks progress with six dot-matrix scenes and individual completion effects. [CLI reference](https://vibrant.design/feed/apf8kd4-cli-space-loader-set)
- Watercolor footer adds an animated meadow, editable copy and a call to action to the motion templates. [Jog reference](https://vibrant.design/feed/9mqjudp-jog-watercolor-landing)

## 0.5.0 — 2026-12-23

0.4.0 was never published to npm; its changes are included here.

### Changed — 2026-12-15

- HeiGin UI now groups reusable primitives under Design System. Choose a primary color and typeface, preview the result and download the React source and theme as a ZIP.
- Browse Components, Blocks and Templates separately. The Components gallery groups all 37 examples by use and includes light and dark previews for 22 Kokonut UI components.
- The upload and onboarding demos now use changelog photography. Onboarding starts with Parag Jha.

### Added — 2026-12-23

- `HoldDeleteButton`: press and hold to delete. The label types itself into the bin while pixels fill the pill, then Undo brings it back. [Reference](https://vibrant.design/feed/y7fnva8-hold-to-delete-button)
- `HoldToConfirm`: a segmented pixel bar with a countdown, for actions that can't be undone. [Reference](https://vibrant.design/feed/g830j8v-hold-to-delete-confirmation)
- `KanbanBoard`: a drag board with a leaning card, a sliding drop slot and keyboard moves. [Reference](https://vibrant.design/feed/m3t4yho-smooth-kanban-drag-board)
- `AsciiScene`: eleven animated scenes drawn in type, where light and wind change the characters nearby. Five are weather and plants (fireworks, snowfall, ginkgo, winter tree, lily). Six are places lit by their subject (night desk, daylight screen, sleeping knight, crossing, evening train, sunlit lake). Give the tree a `progress` from 0 to 1 and it grows with a job such as an import, then lights up. Inspired by reels from leo.code.art and leptoascii on Instagram.
- Two more hero sections in `templates/heroes`: `hero-code` (a dark hero with a figure drawn in light and typed characters from a cut-out portrait; [reference](https://vibrant.design/feed/tuuzp16-code-meets-imagination-hero)) and `hero-meadow` (a pixel meadow in four scenes with wind, clouds and flickering characters, drawn in code with no images; [reference](https://vibrant.design/feed/5yerfxx-digital-meadow-4k-backgrounds)). `heroes-utils` gains `noise2`, `smoothstep` and `playScene`. Both are tier `pro`. Their pixel headlines are Space Grotesk (OFL-1.1) redrawn in square cells by an SVG filter, `PixelType`.
- Two more motion sections in `templates/motion`: `motion-particle-mark` (dots stream in from a panel's edge and pack into your logo; [reference](https://vibrant.design/feed/zq3ekab-torentio-ai-brand-identity)) and `motion-illustrated-footer` (a landscape printed as engraved lines, with a flock crossing it; [reference](https://vibrant.design/feed/vdgvowu-monochrome-japanese-temple-landscape)). `motion-utils` gains `pairByAngle`. Both are tier `pro`.
- The docs home page has a New section, and the four components above are in the Components gallery.

### Added — 2026-12-17
- A new `playful` template family: a landing page for a quirky team to-do app in six items (`playful-core`, `playful-hero`, `playful-splits`, `playful-brand-system`, `playful-closing`, `playful-page`). A warped wordmark generated from `brand.name` and a seed, letters that part for a phone with live screens (your streak, demo day, the crew leaderboard), feature rows, a brand-system strip (generative logo slider, a phone you turn over, icons that become 3D gizmos, a stick-figure scene run by a timeline) and an orange close round the team board. All tier `pro`. Layout and motion after this [branding reference](https://vibrant.design/feed/pnd9gw7-ronda-sports-app-branding).
- Three more motion sections in `templates/motion`: `motion-contract-lifecycle` (an accordion of five contract steps, each with its own small scene, beside a gradient panel; [reference](https://vibrant.design/feed/aihqg2d-contract-lifecycle-feature-section)), `motion-agent-tour` (a page builds itself under a swarm of agent cursors, with rulers, guides and a measured selection; [reference](https://vibrant.design/feed/nhj3v11-agent-page-tour-cursors)) and `motion-glow-transition` (a violet horizon rises into an arc over the hero and opens onto an app blueprint that fills in as the real screen; [reference](https://vibrant.design/feed/o9auqyd-glowing-horizon-page-transition)). All tier `pro`.

- `OtpInput` — A one-time code field whose digits grow out of dashes, with a sliding caret, a checking sweep, and error and success states. [Reference](https://vibrant.design/feed/f235hcf-dash-otp-input)
- `AgentStatus` — Pixel sprites and a short label for what an agent is doing. [Reference](https://vibrant.design/feed/ps5k3ai-pixel-agent-status-icons)
- `DistortionWave` — A chromatic wave that carries one view into the next; re-exports the MIT-licensed `distortion-waves`. [Reference](https://vibrant.design/feed/80el7l4-distortion-waves-react-library)

### Added — 2026-12-14

- `OnboardingFlow` — Guided setup with a dark split layout, a step indicator and a centred finish. [Reference](https://vibrant.design/feed/4rv6iwf-supercmd-onboarding-flow)
- `PortfolioCard` — A compact profile with a work history, layered project previews and a dimensional flower. [Reference](https://vibrant.design/feed/lb7h9oo-minimal-dark-portfolio-card)
- `DottedChart` — A halftone chart with an iridescent sweep across area, line, bar, pie and radar views. [Reference](https://vibrant.design/feed/83g55ty-glowing-dotted-analytics-chart)
- `ImageUpload` — A single-image dropzone that brings the photo into focus as the transfer progresses. [Reference](https://vibrant.design/feed/dgz0al6-image-upload-progress-animation)

### Added — 2026-12-09

- `DeployStatusCard` in `@heigin/ui` (Data display): stacked dark terminal deployment status cards with a 2D canvas LED dot-matrix progress bar, monospace build logs, crimson failure state, depth-layered ancestor strips and a `Deployed` duration summary. Rebuilt from a vibrant.design reference with zero extra dependencies.
- `SegmentedChart` in `@heigin/ui` (Data display): minimal dark smooth-spline area/line chart with diamond-capped milestone markers, hover scrubbing with a floating white date pill, replay animation and sharp-cornered click-and-drag range selection computing live percentage deltas.
- `WorkflowCanvas` in `@heigin/ui` (Data display): interactive dark dot-grid node-graph canvas with draggable nodes, cubic Bezier wires, jagged magnetic electric snap arcs, neon target border pulses, live input readiness and full keyboard wiring.
- Three new hero sections in `templates/heroes` (`hero-finance`, `hero-workflow`, `hero-voice`) using consistent HeiGin Inter typography, real editorial photography on `hero-finance` and `hero-workflow`, and strict `0px` sharp-cornered Swiss geometry backed by procedural blue 8×8 Bayer-dithered pixel alpine mountain scenery on `hero-voice` (zero image files required, pauses off screen, static under reduced motion). All three are tier `pro` and gated like the rest of the hero family.
- `BorderBeam` in `@heigin/ui` (Data display): a mood-adaptive border beam component with a 4×4 Bayer pixel-dither variant and a smooth luminous variant. Shifts colour, speed and dither scatter across five moods (`neutral`, `calm`, `focused`, `excited`, `frustrated`), optionally adapts live from pointer velocity, abrupt reversals and rapid clicks (`adaptive`), and disperses into fading pixel sparks when `state` switches to `completed`. Works as a wrapper or zero-footprint overlay, detects surface brightness and border radius automatically, pauses off screen and paints a still frame under reduced motion. Rebuilt from a vibrant.design reference by Jakub Antalik with zero extra dependencies.
- `GlowPrompt` and `GlowPromptChip` in `@heigin/ui` (Forms): a dark prompt bar with a rainbow pixel equalizer along its lower edge that idles, jumps while you type and races while the agent works (send becomes stop), with controls on the glow and a hint strip underneath. Rebuilt from a vibrant.design reference in HeiGin's style.
- `Dictation` in `@heigin/ui` (Forms): speech to text in the same glow-pixel style. The equalizer follows the microphone level while you talk, recognised words appear as you speak, and each finished phrase is passed to `onTranscript`. Uses the browser's speech recognition; explains when it's unavailable, blocked or offline.
- Both share one canvas engine (`pixel-glow.ts`) and have docs pages with live examples and tests.

### Added — 2026-11-28

- Five more motion sections in `templates/motion`, for sixteen in all: `motion-horizon-gradient` (a dark section that rises like the night side of a planet with sunrise on its edge, drawn per pixel on one canvas), `motion-pixel-wipe` (a dark hero that breaks into seeded square cells flipping to the light section underneath), `motion-orbit-gallery` (a ring of photos in hand-cut shapes that turns on scroll, drag and arrow keys, stretching through a spring with photos kept upright), `motion-gradient-footer` (a gradient glow and a wordmark refit to the full width) and `motion-morphing-island` (a pinned capsule that grows into a section list and a detail card, overshooting by the same pixels on every grow). No animation library; `motion-utils` gains `seeded`, `dampingForOvershoot`, `springCurve` and `fitFontSize`, with unit tests. All are tier `pro`, gated like the rest of the family, and not on sale.
- Two full landing pages in `templates/launch`: `launch-agents-page` (dark: a product window of live agent runs that rises as it scrolls in, channels, four jobs with live demos, feature rows with live panels over photos, a trust grid) and `launch-platform-page` (light, on hairline grid lines: a self-advancing product tour, an agent grid that reveals each job on hover, a feature slider, a placeholder testimonial switcher). Both render live `@heigin/ui` components with sample data through a shared `launch-panels.tsx`, which the changelog page now uses too. `launch-utils` gains `useInView` and `useTicker`. Tier `pro`, gated, not on sale.
- A third full landing page in `templates/launch`: `launch-routing-page` (cream, square blue buttons): glyph streams flowing from the edges into a centred hero card with service tiles wired to it, a launch banner, four tabs that follow the scroll from 1024px (a ring of services, a live approval card, the shared inbox, a pulse of first replies under a target), a dark section that scores sample leads against a bar and routes the ones that clear it to agents, a pixel chart of conversation volume under a stepping capacity line, a call to action, questions and a gradient footer. Canvas drawing only, paused off screen and still under reduced motion; `launch-utils` gains `capacityCurves`, `scrollStep` and `hash01`, with unit tests. Service marks come from the Iconify logos set (CC0) in a new `launch-logos.tsx`. Tier `pro`, gated, not on sale.
- `AppSidebar` in `@heigin/ui` (Navigation): a two-level sidebar with an icon rail for top-level areas and a collapsible panel for the current area's pages. The rail links carry tooltips on the right; the panel has tree-structured groups with optional counts and add buttons. It collapses to leave the rail visible, uses `inert` on the hidden panel to block focus, and renders as two `<nav>` elements with `aria-current` on the active link. Ships in `@heigin/ui` 0.4.0.
- `WorkspaceSwitcher` stacked variant: shows the workspace name over the caption, borderless, without the mark. For use inside the sidebar.
- Dashboard template (`source/templates/dashboard.json`, `templates/dashboard`): an app frame (DashboardShell) with the two-level AppSidebar, a workspace switcher over the user's avatar, the assistant's pages, recent chats grouped by day, an upgrade card at the foot, and a left drawer on phones; plus an assistant home page (DashboardHome) with a greeting, recently viewed files, a meeting to summarize with attendees, suggested tasks, a searchable and sortable task list, and an ask bar pinned to the foot. Light only (the dark tokens are not in `@heigin/ui` yet). The portraits in the preview are greyscale Pexels stock photos, not in the download. Tier `pro`, gated like the other templates, and not on sale.

## 0.3.0 — 2026-11-26

### Added — 2026-11-26

- `StorageScanner` in `@heigin/ui` (Data display): the space used, a colourful dot-matrix bar with a segment per category, a category legend and a footer that suggests what to clear. It scans with a glowing leading edge, clears with sparks off the shrinking segment, and lights a segment when its category is hovered, focused or picked. Docs page with a live example that scans a sample workspace, deletes old exports and empties the trash. Ships in `@heigin/ui` 0.3.0, which also carries `SectionIndex`.

### Added — 2026-11-24

- Launch page templates (`source/templates/launch.json`, `templates/launch`): a cream waitlist page (photo tiles around a sketched brand tile, highlighted headline words that blur into their next option when tapped, an email form with pending and success states), a changelog page (each release's date pinned in a left column, figures with live `ApprovalCard`, `ConversationListItem`, `MetricGroup` and `ActivityTimeline` panels over a photo), a blue call to action (a photo strip toned to the blue, rising pixel hearts and message bubbles, twinkling stars) and a prompt hero (a serif headline, a prompt that types itself over a landscape, a doc-link strip). No animation library, reduced-motion end states for every piece, and each installs on its own with a shared `launch-core`. All are tier `pro`, gated like the other templates, and not on sale. Image slots ship empty; the photos in the preview are not in the download. The template preview app now also builds `/preview/launch/`.
- `SectionIndex` in `@heigin/ui` (Navigation): a tick per section at the left edge, the current one longer and darker, that opens into a card of section names on hover or focus and scrolls to the one you pick. It follows the window or any `scrollRoot`, hides below 1024px when fixed, and has a docs page with a live example. The docs changelog and the changelog template use it for their releases.
- `launch-pricing` template: a single-plan page with the list price struck through beside the discounted one and a switch per add-on. Each switch raises both prices, which scroll digit by digit like an odometer (`pricingTotals` in `launch-utils` does the sums, with tests), and sends that add-on's 3D icons out from behind the card while the rest of the pile swells. A question list follows. Prices are sample numbers. The preview's 3D icons are Microsoft Fluent Emoji (MIT, licence beside them) and are not in the download.
- `launch-careers` template: a dark careers page. It opens on a full-bleed banner that redraws a photo as flickering grey pixels (one canvas at 24 fps, paused off screen and in background tabs, still under reduced motion). Then a People intro, values that stack as you scroll, a crew list beside a portrait grid that lights the person you hover, open roles with dimmed closed ones and a hatch behind the row under the pointer, and an optional contact band. The crew and roles are sample content.
- Both new templates are tier `pro` and gated like the rest of the family.
- Waitlist template: a Join the waitlist button in the header replaces the language switch and puts the cursor in the email field.
- Docs: the changelog page uses the new changelog design, with dates pinned beside each release and a release card over a photo for recent releases. The old banner images (`changelog-light.webp`, `changelog-dark.webp`) are removed.

### Added — 2026-11-21

- Motion section templates (`source/templates/motion.json`, `templates/motion`): eleven sections built around one motion idea each, written from scratch on HeiGin tokens with no animation library (CSS transitions, the Web Animations API and `requestAnimationFrame`). They are rolling pricing, stacking cards, a fly-in hero, a floating navbar, a process rail, a drawer menu, a hover index, a diagonal gallery, a feature dialog, a scale slider and a text reveal. Each installs on its own with a shared `motion-core` (content config, easing curves, stylesheet). The first five landed on 2026-11-20 and the other six on 2026-11-21. All are tier `pro`, gated like the other templates, and not on sale. Image slots ship empty and draw gradients; the photos and HeiGin screenshots in the preview are not in the download. The template preview app now also builds `/preview/motion/`.

## 0.2.0 — 2026-11-18

### Added — 2026-11-18

- Agent patterns in `@heigin/ui`: `AgentTaskTrail`, `AgentDecisionTree` and `AgentThinking`, plus `TypeMotion`, `Loader` (thinking orb or spinner) and `HeiGinMark`. All six are on HeiGin tokens (Inter, the radius scale, the near-black accent), have docs pages with playgrounds and live examples, copy-source manifests and free registry items, and appear in `@heigin/mcp` 0.1.4.
- Where a recreated design had a spinner, the agent components show the thinking orb by default; `loader="spinner"` switches back.
- Hero section templates (`source/templates/heroes.json`, `templates/heroes`): a studio portfolio wall of case-study covers, a light hero with a live `AgentTaskTrail`, and a dark hero with a dashboard that settles into place. They use the HeiGin mark as the brand and real service logos (Iconify logos set, CC0): as integrations in the archive and tracer heroes, and as sample clients on the wall's covers. The wall's cover photos live only in the preview. Tier `pro`, like the landing template, until pricing is decided. The template preview app now also builds `/preview/heroes/`.
- Docs: service logos for examples (`apps/docs/src/components/ServiceLogos.tsx`), and the Templates pages now group by family and read each family's config file name.

### Added — 2026-11-15

- 22 community components from [Kokonut UI](https://kokonutui.com) (MIT) in the docs, each with its own page under Components: 14 AI (input selector, input search, state loading, tool approval, tool calls, connect, send, handoff, code run, diff review, model selector, conversation branches, agent lanes, memory), 4 cards (widget grid, activity terrain, metric card, uptime card), 3 navigation (tool dock, account menu, command palette) and synced transcript. They are not part of the `@heigin/ui` package and do not change the library counts.
- The sources are vendored byte-for-byte from Kokonut's shadcn registry by `apps/docs/scripts/sync-kokonut.mjs` into `apps/docs/src/components/kokonutui/`, license headers intact. Three files differ from upstream, each noted in its header: `ai-loading`, `ai-tool-approval` and `ai-tool-calls` show `ThinkingOrb` from `@heigin/ui` where the original shows a spinner.
- Previews run in an isolated frame (`apps/docs/kokonut-preview.html`) with its own Tailwind CSS v4 build, Geist and a class-based dark mode, matching the environment the components were written for, so the docs stylesheet cannot restyle them. The frame follows the docs theme and grows to fit open menus.
- Docs app dependencies: `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `motion`, `clsx`, `tailwind-merge`, `@radix-ui/react-dropdown-menu`. Tailwind compiles only the preview frame's stylesheet.

### Fixed — 2026-11-12

- MCP page prose hardcoded "30 primitives and 17 CRM patterns"; it now reads from `counts` so it never drifts again.
- CI typecheck failed because `apps/docs/src/generated/catalog.ts` is gitignored and nothing built it before `tsc`. The docs package now runs the catalog builder in a `pretypecheck` hook.
- Browser tests still used `/#/` hash routes and the old "Foundations" sidebar group; they now use path routes and "Docs". The Playground tests are skipped while the builder is hidden.
- Next.js example build stopped with a `SecurityFatalError` on 16.4.0 (three critical advisories: two unauthenticated RCEs, one DoS). Bumped to 16.4.6, inside the existing `^16.4.0` range; only the lockfile changed.

### Added — 2026-11-10

- `ThinkingOrb` component (wraps the MIT-licensed `thinking-orbs` package) and the `NativeSelect` root export.
- Public shadcn-compatible registry at `/r/<slug>.json`, generated from `source/manifests` and `source/licenses.json` by `scripts/build-registry.mjs`.
- Template catalog: `templates/landing` (the heigin.com landing page as buyer-ready code), `source/templates/landing.json` (one full page, 11 sections, 3 bundles, a shared core) and `apps/template-preview`, which builds the live previews.
- Gating: paid items are never written to the static folder. `/r/<slug>.json` for a paid item reaches `api/r/[slug].ts`, which returns 402 and a stub. No license verifier exists yet, so every template item is locked.
- `scripts/release-verify.mjs`: cross-checks the package version, manifests, tokens, registry output and docs claims.

### Docs — 2026-11-10

- Path-based routing with per-page metadata, `sitemap.xml` and `robots.txt`.
- Sidebar in six groups with icons; Templates and Pricing pages; counts generated from the manifests.
- The Playground (builder) is hidden behind `PLAYGROUND_ENABLED` in `apps/docs/src/lib/features.ts`; its code is unchanged.
- Removed the Star on GitHub button.

### Fixed — 2026-11-10

- MCP `get_tokens` now walks nested tokens and returns all 128 (was 97).
- Component and pattern counts on the site no longer drift from the manifests.
- `source/manifests/avatar.json` was out of date and is regenerated.

### Docs

- Builder: context menu (wrap/unwrap, move in/out, copy block, save to My blocks), Alt+arrow keyboard moves, code ↔ canvas linking, row editor for lists, named designs, share links, code import (exact and best-effort), Next.js route and copied-source exports, data binding to props, validated Form block, Dialog/Drawer/Dropdown/Toast/Conversation list/App layout/Loading/Error blocks, table loading and empty states.

- Builder: drag and drop — drag blocks from the palette onto the canvas or outline, reorder in the outline, and move selected blocks by their canvas handle, with live insertion indicators.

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
