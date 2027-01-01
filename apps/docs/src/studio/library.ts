import { kokonutItems, kokonutPath } from "../kokonut/registry";
import { componentDocs } from "../content/components";
import { patternDocs } from "../content/patterns";
import type { ComponentDocEntry } from "../content/types";

const standalone = new Set([
  "image-upload", "glow-prompt", "dictation", "onboarding-flow", "portfolio-card",
  "thinking-orb", "loader", "type-motion", "storage-scanner", "dotted-chart",
  "deploy-status-card", "segmented-chart", "workflow-canvas", "border-beam", "workspace-switcher",
  "space-loader", "ascii-scene", "kanban-board", "hold-delete-button", "hold-to-confirm",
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

// Shared by the gallery, search, sidebar and individual component pages.
const componentGroups = {
  "Visuals": ["portfolio-card", "type-motion", "border-beam", "loader", "thinking-orb", "space-loader", "ascii-scene"],
  "Data & charts": ["dotted-chart", "segmented-chart", "storage-scanner", "activity-terrain", "bento-grid", "metric-card", "uptime-card"],
  "AI & input": ["glow-prompt", "ai-prompt", "ai-input-search", "ai-model-selector", "ai-branches", "ai-loading", "ai-memory", "ai-tool-calls"],
  "Workflows": ["onboarding-flow", "workflow-canvas", "kanban-board", "hold-delete-button", "hold-to-confirm", "deploy-status-card", "ai-tool-approval", "ai-connect", "ai-send", "ai-handoff", "ai-code-run", "ai-diff-review", "ai-agent-lanes"],
  "Navigation": ["workspace-switcher", "toolbar", "profile-dropdown", "action-search-bar"],
  "Media": ["image-upload", "synced-transcript", "dictation"],
};

export const componentCategories = Object.keys(componentGroups);
export const componentCategory = (slug: string) =>
  Object.entries(componentGroups).find(([, slugs]) => slugs.includes(slug))?.[0] ?? "Visuals";

export const componentCatalog = [
  ...components.map(doc => ({ slug: doc.slug, title: doc.title, path: docPath(doc), hasThumbnail: false })),
  ...kokonutItems.map(({ slug, title }) => ({ slug, title, path: kokonutPath(slug), hasThumbnail: true })),
].map(item => ({ ...item, category: componentCategory(item.slug) }))
  .sort((a, b) => a.title.localeCompare(b.title));
