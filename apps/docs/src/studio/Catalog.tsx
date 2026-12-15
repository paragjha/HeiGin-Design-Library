import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { PageMeta } from "../components/PageMeta";
import { FeatureTile } from "../pages/Overview";
import { templates } from "../generated/catalog";
import { kokonutGroups, kokonutItems, kokonutPath } from "../kokonut/registry";
import { components, blocks, docPath } from "./library";

const categories: Record<string, string[]> = {
  "AI & input": ["glow-prompt", "dictation", "image-upload", "thinking-orb", "agent-thinking", "agent-task-trail", "agent-decision-tree"],
  "Data & charts": ["storage-scanner", "dotted-chart", "segmented-chart", "metric-card", "money-value", "status-badge", "detail-list"],
  "Workflows": ["workflow-canvas", "workspace-switcher", "deploy-status-card", "onboarding-flow", "task-row", "approval-card", "filter-toolbar", "activity-timeline", "conversation-list-item"],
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
  const items = title === "Templates" ? templates.map(item => ({
    slug: item.name, title: item.title, path: "/templates/" + item.name, category: item.familyTitle,
  })) : (title === "Blocks" ? blocks : components).map(doc => ({
    slug: doc.slug, title: doc.title, path: docPath(doc),
    category: Object.keys(categories).find(k => categories[k]!.includes(doc.slug)) ?? (title === "Blocks" ? "Layout" : "Visuals"),
  }));
  const featured = ["portfolio-card", "dotted-chart", "image-upload", "onboarding-flow", "approval-card", "metric-card", "agent-task-trail"];
  items.sort((a, b) => (featured.indexOf(a.slug) + 1 || 100) - (featured.indexOf(b.slug) + 1 || 100));
  const filters = ["All", ...new Set(items.map(i => i.category))];
  if (title === "Components") filters.push("Community");
  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());
  const visible = items.filter(i => matches(i.title) && (filter === "All" || filter === i.category));
  const visual = visible.filter(i => title !== "Templates" || art.has(i.slug));
  const list = visible.filter(i => !visual.includes(i));
  const community = title === "Components" && ["All", "Community"].includes(filter)
    ? kokonutItems.filter(i => matches(i.title)) : [];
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
    {community.length > 0 && <section>
      <h2>Community components</h2><p>From Kokonut UI, installed separately with the shadcn CLI.</p>
      {kokonutGroups.map(group => {
        const entries = community.filter(i => i.category === group.id);
        return entries.length > 0 && <section key={group.id}>
          <h3>{group.label}</h3><div className="system-list">{entries.map(i =>
            <a key={i.slug} href={kokonutPath(i.slug)}>{i.title}<ArrowUpRight size={15} /></a>)}</div>
        </section>;
      })}
    </section>}
    {!visible.length && !community.length && <div role="status">No matches. <button onClick={() => { setFilter("All"); setQuery(""); }}>Clear filters</button></div>}
  </article>;
}
