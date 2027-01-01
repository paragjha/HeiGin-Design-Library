/**
 * Marks components, patterns and templates as "New" in the sidebar and index cards
 * for one week after they ship. Add a line here (route -> the date it shipped) whenever
 * something new goes out; it drops off the list on its own after NEW_WINDOW_DAYS.
 */
export const NEW_WINDOW_DAYS = 7;

export const NEW_SINCE: Record<string, string> = {
  "/components/space-loader": "2027-01-01",
  "/templates/motion-watercolor-footer": "2027-01-01",
  // 2026-11-21: six more motion sections
  "/templates/motion-drawer-menu": "2026-11-21",
  "/templates/motion-hover-index": "2026-11-21",
  "/templates/motion-diagonal-gallery": "2026-11-21",
  "/templates/motion-feature-dialog": "2026-11-21",
  "/templates/motion-scale-slider": "2026-11-21",
  "/templates/motion-text-reveal": "2026-11-21",
  // 2026-11-24: launch pages, SectionIndex
  "/templates/launch-core": "2026-11-24",
  "/templates/launch-waitlist": "2026-11-24",
  "/templates/launch-changelog": "2026-11-24",
  "/templates/launch-cta": "2026-11-24",
  "/templates/launch-hero": "2026-11-24",
  "/templates/launch-pricing": "2026-11-24",
  "/templates/launch-careers": "2026-11-24",
  "/components/section-index": "2026-11-24",
  // 2026-11-26: StorageScanner
  "/components/storage-scanner": "2026-11-26",
  // 2026-11-28: five more motion sections, two launch pages, dashboard template
  "/templates/motion-horizon-gradient": "2026-11-28",
  "/templates/motion-contract-lifecycle": "2026-12-17",
  "/templates/motion-agent-tour": "2026-12-17",
  "/templates/motion-glow-transition": "2026-12-17",
  "/templates/motion-pixel-wipe": "2026-11-28",
  "/templates/motion-orbit-gallery": "2026-11-28",
  "/templates/motion-gradient-footer": "2026-11-28",
  "/templates/motion-morphing-island": "2026-11-28",
  "/templates/launch-agents-page": "2026-11-28",
  "/templates/launch-platform-page": "2026-11-28",
  "/templates/dashboard-core": "2026-11-28",
  "/templates/dashboard-shell": "2026-11-28",
  "/templates/dashboard-home": "2026-11-28",
  "/templates/playful-core": "2026-12-17",
  "/templates/playful-hero": "2026-12-17",
  "/templates/playful-splits": "2026-12-17",
  "/templates/playful-brand-system": "2026-12-17",
  "/templates/playful-closing": "2026-12-17",
  "/templates/playful-page": "2026-12-17",
  "/templates/launch-routing-page": "2026-11-28",
  // 2026-12-09: GlowPrompt, Dictation, BorderBeam, DeployStatusCard, SegmentedChart, WorkflowCanvas, 3 SaaS Hero templates
  "/components/glow-prompt": "2026-12-09",
  "/components/dictation": "2026-12-09",
  "/components/border-beam": "2026-12-09",
  "/components/deploy-status-card": "2026-12-09",
  "/components/segmented-chart": "2026-12-09",
  "/components/workflow-canvas": "2026-12-09",
  "/templates/hero-finance": "2026-12-09",
  "/templates/hero-workflow": "2026-12-09",
  "/templates/hero-voice": "2026-12-09",
  "/components/onboarding-flow": "2026-12-14",
  "/components/portfolio-card": "2026-12-14",
  "/components/dotted-chart": "2026-12-14",
  "/components/image-upload": "2026-12-14",
  // 2026-12-17: OtpInput, AgentStatus, DistortionWave
  "/components/otp-input": "2026-12-17",
  "/components/agent-status": "2026-12-17",
  "/components/distortion-wave": "2026-12-17",
  // 2026-12-22: HoldDeleteButton, HoldToConfirm, KanbanBoard, AsciiScene, two heroes, two motion sections
  "/components/hold-delete-button": "2026-12-22",
  "/components/hold-to-confirm": "2026-12-22",
  "/components/kanban-board": "2026-12-22",
  "/components/ascii-scene": "2026-12-22",
  "/templates/hero-code": "2026-12-22",
  "/templates/hero-meadow": "2026-12-22",
  "/templates/motion-particle-mark": "2026-12-22",
  "/templates/motion-illustrated-footer": "2026-12-22",
};

export function isNewPath(path: string, now: Date = new Date()): boolean {
  const added = NEW_SINCE[path];
  if (!added) return false;
  const ageMs = now.getTime() - new Date(`${added}T00:00:00Z`).getTime();
  return ageMs >= 0 && ageMs < NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}
