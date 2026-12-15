import { componentDocs } from "../content/components";
import { patternDocs } from "../content/patterns";
import type { ComponentDocEntry } from "../content/types";

const standalone = new Set([
  "image-upload", "glow-prompt", "dictation", "onboarding-flow", "portfolio-card",
  "thinking-orb", "loader", "type-motion", "storage-scanner", "dotted-chart",
  "deploy-status-card", "segmented-chart", "workflow-canvas", "border-beam", "workspace-switcher",
]);
const sidebar = new Set(["sidebar-nav", "app-sidebar"]);
export const components = componentDocs.filter(d => standalone.has(d.slug));
export const foundations = [
  ...componentDocs.filter(d => !standalone.has(d.slug)),
  ...patternDocs.filter(d => sidebar.has(d.slug)),
];
export const blocks = patternDocs.filter(d => !sidebar.has(d.slug));
export const docPath = (doc: ComponentDocEntry) =>
  (patternDocs.includes(doc) ? "/patterns/" : "/components/") + doc.slug;

export const sections = [
  { label: "Design System", path: "/design-system", entries: foundations },
  { label: "Components", path: "/components", entries: components },
  { label: "Blocks", path: "/blocks", entries: blocks },
];
