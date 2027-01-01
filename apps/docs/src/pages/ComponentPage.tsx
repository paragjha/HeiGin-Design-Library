import * as React from "react";
import { Badge, type SpaceScene } from "@heigin/ui";
import { SpaceSelection, sceneExports } from "../lib/space-selection";
import { CodeBlock } from "../components/CodeBlock";
import { CodePanel } from "../components/CodePanel";
import { CopyButton } from "../components/CopyButton";
import { PageMeta } from "../components/PageMeta";
import { Playground } from "../components/Playground";
import { packageInstalls, type InstallOption } from "../components/PreviewShell";
import { PropsTable } from "../components/PropsTable";
import type { ComponentDocEntry, Evidence } from "../content/types";
import { componentCategory, docPath, foundations } from "../studio/library";
import { PACKAGE_NAME, getManifest } from "../lib/source";

const exampleModules = import.meta.glob("../examples/*/*.tsx", { import: "default" }) as Record<string, () => Promise<React.ComponentType>>;
const exampleSources = import.meta.glob("../examples/*/*.tsx", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

const evidenceTone: Record<Evidence, "success" | "info" | "warning"> = { observed: "success", inferred: "info", proposed: "warning" };
const evidenceLabel: Record<Evidence, string> = {
  observed: "Observed in production",
  inferred: "Inferred from production tokens",
  proposed: "Proposed extension",
};

export function EvidenceBadge({ evidence }: { evidence: Evidence }) {
  return (
    <Badge tone={evidenceTone[evidence]} dot>
      {evidenceLabel[evidence]}
    </Badge>
  );
}

/** Error boundary so one broken demo never takes down the page. */
class DemoBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    return this.state.error ? <p role="alert">Demo failed: {this.state.error.message}</p> : this.props.children;
  }
}

function useLazyExample(slug: string, file: string) {
  const key = `../examples/${slug}/${file}.tsx`;
  const [Demo, setDemo] = React.useState<React.ComponentType | null>(null);
  const [code, setCode] = React.useState("");
  React.useEffect(() => {
    exampleModules[key]?.().then((m) => setDemo(() => m));
    exampleSources[key]?.().then(setCode);
  }, [key]);
  return { Demo, code, missing: !exampleModules[key] };
}

function Example({ slug, file, title, description, snippet }: { snippet?: string; slug: string; file: string; title: string; description?: string }) {
  const { Demo, code: source, missing } = useLazyExample(slug, file);
  const code = snippet ?? source;
  const [showCode, setShowCode] = React.useState(false);
  if (missing) return <p role="alert">Missing example {`../examples/${slug}/${file}.tsx`}</p>;
  return (
    <section className="example" aria-labelledby={`ex-${slug}-${file}`}>
      <div className="example__head">
        <div>
          <h3 id={`ex-${slug}-${file}`} className="h4">
            {title}
          </h3>
          {description && <p className="muted small">{description}</p>}
        </div>
        <div className="example__actions">
          <button type="button" className="link-button" aria-expanded={showCode} onClick={() => setShowCode((s) => !s)}>
            {showCode ? "Hide code" : "Show code"}
          </button>
          <CopyButton text={code} label="Copy example" testId="copy-example" variant="ghost" />
        </div>
      </div>
      <div className="example__stage" data-testid="example-stage">
        <DemoBoundary>
          {Demo ? <Demo /> : null}
        </DemoBoundary>
      </div>
      {snippet && (
        <div className="code-panel__head">
          <code className="inline-code">{snippet.split("\n")[0]}</code>
          <CopyButton key={snippet} text={snippet.split("\n")[0]!} label="Copy import" testId="copy-selected-import" />
        </div>
      )}
      {showCode && <CodeBlock code={code} label={`${title} code`} />}
    </section>
  );
}

export function ComponentPage({ doc }: { doc: ComponentDocEntry }) {
  const [scene, select] = React.useState<SpaceScene>("Moon");
  const selectedExport = doc.slug === "space-loader" ? sceneExports[scene] : undefined;
  const snippet = selectedExport
    ? `import { ${selectedExport} } from "${PACKAGE_NAME}";\n\nexport default function Loading() {\n  return <${selectedExport} />;\n}`
    : undefined;
  const firstExample = doc.examples[0];
  const firstKey = firstExample ? `../examples/${doc.slug}/${firstExample.file}.tsx` : null;
  const [usage, setUsage] = React.useState("");
  React.useEffect(() => {
    if (firstKey) exampleSources[firstKey]?.().then(setUsage);
  }, [firstKey]);
  const manifest = getManifest(doc.manifest);
  const installs: InstallOption[] = [
    ...packageInstalls(PACKAGE_NAME),
    ...(manifest
      ? [
          { label: "shadcn CLI", command: `npx shadcn@latest add https://ui.heigin.com/r/${manifest.name}.json` },
          { label: "Copy script", command: manifest.copyCommand },
        ]
      : []),
  ];
  const prompt = (snippet: string) =>
    [
      `Add the HeiGin UI ${doc.title} component to this project.`,
      "",
      `1. Install the package: npm install ${PACKAGE_NAME}`,
      `2. Import the styles once in the app root: import "${PACKAGE_NAME}/styles.css";`,
      `3. Import what the snippet uses from "${PACKAGE_NAME}" and render it:`,
      "",
      snippet,
      "",
      `Docs, props and accessibility notes: https://ui.heigin.com${docPath(doc)}`,
    ].join("\n");

  return (
    <article className="page" data-testid={`component-page-${doc.slug}`}>
      <PageMeta title={doc.title} description={doc.description} />
      <header className="page__header">
        <p className="eyebrow">{foundations.includes(doc) ? "Design system" : doc.group === "CRM patterns" ? "Blocks" : "Components · " + componentCategory(doc.slug)}</p>
        <h1>{doc.title}</h1>
        <p className="lede">{doc.description}</p>
        <div className="meta-row">
          {manifest && (manifest.client ? <Badge tone="outline">Client Component</Badge> : <Badge tone="outline">Server-safe</Badge>)}
          {manifest && manifest.internalDependencies.length > 0 && (
            <Badge tone="outline" style={{ maxWidth: "100%", whiteSpace: "normal", height: "auto", minHeight: 20, lineHeight: 1.5 }}>
              Depends on: {manifest.internalDependencies.join(", ")}
            </Badge>
          )}
        </div>
        <details className="muted small evidence-note">
          <summary>Design notes</summary>
          <EvidenceBadge evidence={doc.evidence} /> {doc.evidenceNote}
        </details>
      </header>

      {doc.playground && (
        <section aria-labelledby="playground-h">
          <h2 id="playground-h">Playground</h2>
          <Playground def={doc.playground} title={doc.title} installs={installs} prompt={prompt} />
        </section>
      )}

      <section aria-labelledby="examples-h">
        <h2 id="examples-h">Examples</h2>
        {doc.examples.map((ex) => (
          <SpaceSelection.Provider key={ex.file} value={{ scene, select }}>
            <Example slug={doc.slug} {...ex} snippet={snippet} />
          </SpaceSelection.Provider>
        ))}
      </section>

      <section aria-labelledby="code-h">
        <h2 id="code-h">Code</h2>
        <CodePanel component={doc.manifest} usage={snippet ?? usage} selectedExport={selectedExport} />
      </section>

      <section aria-labelledby="states-h">
        <h2 id="states-h">States</h2>
        <ul className="chip-list">
          {doc.states.map((s) => (
            <li key={s}>
              <Badge tone="outline">{s}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="api-h">
        <h2 id="api-h">API</h2>
        {doc.propsFor.map((name) => (
          <PropsTable key={name} component={name} />
        ))}
      </section>

      <section aria-labelledby="a11y-h">
        <h2 id="a11y-h">Accessibility</h2>
        <ul className="prose-list">
          {doc.a11y.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        {doc.responsive && (
          <>
            <h3 className="h4">Responsive behaviour</h3>
            <p>{doc.responsive}</p>
          </>
        )}
      </section>
    </article>
  );
}

export function CardPreview({ doc }: { doc: ComponentDocEntry }) {
  if (doc.playground) {
    const defaults = Object.fromEntries(
      Object.entries(doc.playground.controls).map(([key, ctrl]) => [key, ctrl.default]),
    ) as Parameters<typeof doc.playground.render>[0];
    return (
      <DemoBoundary>
        {doc.playground.render(defaults)}
      </DemoBoundary>
    );
  }
  const firstExample = doc.examples[0];
  if (firstExample) {
    return <LazyCardDemo slug={doc.slug} file={firstExample.file} />;
  }
  return null;
}

function LazyCardDemo({ slug, file }: { slug: string; file: string }) {
  const { Demo } = useLazyExample(slug, file);
  return Demo ? <DemoBoundary><Demo /></DemoBoundary> : null;
}
