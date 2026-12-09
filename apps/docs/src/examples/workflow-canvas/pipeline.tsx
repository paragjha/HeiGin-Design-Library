import { useState } from "react";
import { Button, WorkflowCanvas, type WorkflowEdge, type WorkflowNode } from "@heigin/ui";

const NODES: WorkflowNode[] = [
  {
    id: "prompt",
    title: "Prompt",
    kind: "prompt",
    x: 32,
    y: 24,
    width: 248,
    promptText: "A quiet world, in vivid color. Soft light, subtle textures, a little unexpected magic.",
    outputs: [{ id: "conditioning", label: "conditioning" }],
  },
  {
    id: "noise",
    title: "Random noise",
    kind: "noise",
    x: 20,
    y: 236,
    width: 208,
    meta: "432512",
    outputs: [{ id: "noise", label: "noise" }],
  },
  {
    id: "sampler",
    title: "Sampler",
    kind: "sampler",
    x: 82,
    y: 378,
    width: 216,
    meta: "euler · 24 steps",
    outputs: [{ id: "sampler", label: "sampler" }],
  },
  {
    id: "processing",
    title: "Processing",
    kind: "processor",
    x: 424,
    y: 122,
    width: 236,
    inputs: [
      { id: "conditioning", label: "conditioning" },
      { id: "noise", label: "noise" },
      { id: "sampler", label: "sampler" },
    ],
  },
];

const INITIAL_EDGES: WorkflowEdge[] = [
  { id: "e1", fromNode: "prompt", fromPort: "conditioning", toNode: "processing", toPort: "conditioning", color: "#facc15" },
  { id: "e2", fromNode: "noise", fromPort: "noise", toNode: "processing", toPort: "noise", color: "#f472b6" },
];

const ALL_EDGES: WorkflowEdge[] = [
  ...INITIAL_EDGES,
  { id: "e3", fromNode: "sampler", fromPort: "sampler", toNode: "processing", toPort: "sampler", color: "#a78bfa" },
];

/** Drag the sampler output toward Processing to see the magnetic electric snap arc, or click ports to wire/unplug. */
export default function WorkflowCanvasPipeline() {
  const [edges, setEdges] = useState<WorkflowEdge[]>(INITIAL_EDGES);

  return (
    <div style={{ width: "100%", display: "grid", gap: 12 }}>
      <WorkflowCanvas nodes={NODES} edges={edges} onEdgesChange={setEdges} height={516} />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 12.5, color: "var(--hg-color-muted)" }}>
          Drag any white port handle toward Processing, drag node headers to move cards, or click a connected input to unplug.
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <Button size="sm" variant="secondary" onClick={() => setEdges(ALL_EDGES)}>
            Wire all
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEdges([])}>
            Clear wires
          </Button>
        </div>
      </div>
    </div>
  );
}
