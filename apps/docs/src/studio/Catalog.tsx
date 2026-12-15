import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { PageMeta } from "../components/PageMeta";
import { FeatureTile } from "../pages/Overview";
import { templates } from "../generated/catalog";
import { useDocsTheme } from "./useDocsTheme";
import { componentCatalog, componentCategories, blocks, docPath } from "./library";

const blockCategories: Record<string, string[]> = {
  "AI & input": ["agent-thinking", "agent-task-trail", "agent-decision-tree"],
  "Data & charts": ["metric-card", "money-value", "status-badge", "detail-list"],
  "Workflows": ["task-row", "approval-card", "filter-toolbar", "activity-timeline", "conversation-list-item"],
};
const art = new Set(["hero-voice", "launch-careers", "motion-orbit-gallery", "hero-archive", "launch-waitlist", "motion-hover-index"]);
const descriptions = {
  Components: "Interactive React components for forms, motion, charts and more.",
  Blocks: "Ready-made sections for projects, approvals, conversations and AI workflows.",
  Templates: "Explore complete pages, section layouts and bundles for your next project.",
};

export default function Catalog({ title }: { title: keyof typeof descriptions }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const theme = useDocsTheme();
  const items = title === "Components" ? componentCatalog.map(({ hasThumbnail, ...item }) => ({
    ...item, thumbnail: hasThumbnail ? `/component-art/${item.slug}-${theme}.webp` : undefined,
  })) : title === "Templates" ? templates.map(item => ({
    slug: item.name, title: item.title, path: "/templates/" + item.name, category: item.familyTitle,
  })) : blocks.map(doc => ({
    slug: doc.slug, title: doc.title, path: docPath(doc),
    category: Object.keys(blockCategories).find(k => blockCategories[k]!.includes(doc.slug)) ?? "Layout",
  }));
  const featured = title === "Blocks" ? ["approval-card", "metric-card", "agent-task-trail"]
    : ["portfolio-card", "dotted-chart", "image-upload", "onboarding-flow", "activity-terrain", "ai-prompt"];
  items.sort((a, b) => (featured.indexOf(a.slug) + 1 || 100) - (featured.indexOf(b.slug) + 1 || 100));
  const filters = ["All", ...(title === "Components" ? componentCategories : new Set(items.map(i => i.category)))];
  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());
  const visible = items.filter(i => matches(i.title) && (filter === "All" || filter === i.category));
  const visual = visible.filter(i => title !== "Templates" || art.has(i.slug));
  const list = visible.filter(i => !visual.includes(i));
  return <article className="catalog">
    <PageMeta title={title} description={descriptions[title]} ogType="website" />
    <h1>{title}</h1><p>{descriptions[title]}</p>
    <div className="catalog-tools">
      <div role="group" aria-label="Filter by category">{filters.map(f =>
        <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <label><Search size={16} /><input type="search" aria-label={"Find " + title} placeholder={"Find " + title.toLowerCase()} value={query} onChange={e => setQuery(e.target.value)} /></label>
    </div>
    {visual.length > 0 && <div className="feature-grid">{visual.map(item =>
      <FeatureTile key={item.slug} {...item} template={title === "Templates"} />)}</div>}
    {[...new Set(list.map(i => i.category))].map(category => <section key={category}>
      <h2>{category}</h2><div className="system-list">{list.filter(i => i.category === category).map(item =>
        <a key={item.slug} href={item.path}>{item.title}<ArrowUpRight size={15} /></a>)}</div>
    </section>)}
    {!visible.length && <div role="status">No matches. <button onClick={() => { setFilter("All"); setQuery(""); }}>Clear filters</button></div>}
  </article>;
}
