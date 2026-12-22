import { ArrowRight, ArrowUpRight, ChevronRight, FileImage } from "lucide-react";
import { AsciiScene, DottedChart, HoldDeleteButton } from "@heigin/ui";
import uiPackage from "../../../../packages/ui/package.json";
import { PageMeta } from "../components/PageMeta";
import { Customizer } from "../studio/Customizer";
import Portfolio from "../examples/portfolio-card/demo";
import Setup from "../examples/onboarding-flow/demo";
import Kanban from "../examples/kanban-board/demo";
import { blocks, components, docPath } from "../studio/library";
import { CardPreview } from "./ComponentPage";

const chartData = [16, 14, 21, 30, 24, 28, 18, 21, 34, 32, 45, 39, 42, 26, 32, 27, 36, 43, 38, 48, 60, 54, 57, 51, 63]
  .map((value, i) => ({ value, label: "Day " + (i + 1) }));

function Artwork({ slug }: { slug: string }) {
  if (slug === "portfolio-card") return <div className="mini-portfolio"><Portfolio /></div>;
  if (slug === "onboarding-flow") return <div className="mini-setup"><Setup /></div>;
  if (slug === "dotted-chart") return <div className="mini-chart">
    <DottedChart label="Activity" data={chartData} />
  </div>;
  if (slug === "image-upload") return <div className="mini-upload">
    <img src="/changelog-art/coupe.webp" alt="" />
    <div><FileImage size={14} />coupe.webp<span>76%</span></div>
    <i />
  </div>;
  if (slug === "ascii-scene") return <div className="mini-ascii"><AsciiScene scene="lily" /></div>;
  if (slug === "kanban-board") return <div className="mini-kanban"><Kanban /></div>;
  if (slug === "hold-delete-button") return <div><HoldDeleteButton label="Delete pipeline" tone="light" /></div>;
  const doc = [...components, ...blocks].find(d => d.slug === slug);
  return doc ? <div className="mini-live"><CardPreview doc={doc} /></div> : null;
}

export function FeatureTile({ slug, title, path, template = false, thumbnail }: {
  slug: string; title: string; path: string; template?: boolean; thumbnail?: string;
}) {
  return <div className="feature-tile">
    <div className={"feature-art art-" + slug} inert aria-hidden="true">
      {thumbnail ? <img className="catalog-shot" loading="lazy" src={thumbnail} alt="" /> :
        template ? <img src={"/changelog-art/previews/" + slug + ".webp"} loading="lazy" alt="" /> : <Artwork slug={slug} />}
    </div>
    <a href={path}>{title}<ArrowUpRight size={16} /></a>
  </div>;
}

// The latest pieces, picked by hand like the rows below. A template needs a thumbnail in public/changelog-art/previews.
const fresh = [
  { slug: "ascii-scene", title: "ASCII scene", path: "/components/ascii-scene" },
  { slug: "hero-meadow", title: "Pixel meadow", path: "/templates/hero-meadow", template: true },
  { slug: "kanban-board", title: "Kanban board", path: "/components/kanban-board" },
  { slug: "hero-code", title: "Figure in light and code", path: "/templates/hero-code", template: true },
  { slug: "hold-delete-button", title: "Hold delete button", path: "/components/hold-delete-button" },
  { slug: "motion-particle-mark", title: "Particle mark", path: "/templates/motion-particle-mark", template: true },
];

const picks = [
  { title: "Featured components", path: "/components", items: ["portfolio-card", "dotted-chart", "image-upload"] },
  { title: "Building blocks", path: "/blocks", items: ["approval-card", "metric-card", "agent-task-trail"] },
];

export function OverviewPage() {
  return (
    <article className="library-home">
      <PageMeta title="HeiGin UI" description="Choose a primary color and typeface, export a React design system and explore components, blocks and templates." path="/" ogType="website" />
      <section className="landscape">
        <div className="landscape-copy">
          <a className="release-link" href="/changelog"><i />v{uiPackage.version}<span />What’s new<ChevronRight size={13} /></a>
          <h1>One design system.<br /><em>Every kind of product.</em></h1>
          <p>Choose your color and typeface. Build with React components, blocks and templates that feel like yours.</p>
          <div className="hero-links">
            <a href="/design-system">Explore design system <ArrowRight size={16} /></a>
            <a href="/components">Browse components <ChevronRight size={15} /></a>
          </div>
        </div>
        <Customizer />
      </section>
      <section className="feature-section">
        <div className="feature-title"><h2>New</h2></div>
        <div className="feature-grid">{fresh.map(item => <FeatureTile key={item.slug} {...item} />)}</div>
      </section>
      {picks.map(group => <section className="feature-section" key={group.path}>
        <div className="feature-title"><h2>{group.title}</h2><a href={group.path}>View all <ArrowRight size={16} /></a></div>
        <div className="feature-grid">
          {group.items.map(slug => {
            const doc = [...components, ...blocks].find(d => d.slug === slug)!;
            return <FeatureTile key={slug} slug={slug} title={doc.title} path={docPath(doc)} />;
          })}
        </div>
      </section>)}
      <section className="feature-section">
        <div className="feature-title"><h2>Templates</h2><a href="/templates">View all <ArrowRight size={16} /></a></div>
        <div className="feature-grid">
          <FeatureTile template slug="hero-voice" title="Voice agent" path="/templates/hero-voice" />
          <FeatureTile template slug="launch-careers" title="Careers" path="/templates/launch-careers" />
          <FeatureTile template slug="motion-orbit-gallery" title="Orbit gallery" path="/templates/motion-orbit-gallery" />
        </div>
      </section>
      <footer className="library-footer"><strong>HeiGin UI</strong>
        <a href="/getting-started">Docs</a><a href="/mcp">MCP</a><a href="/pricing">Pricing</a><a href="/changelog">Changelog</a>
      </footer>
    </article>
  );
}
