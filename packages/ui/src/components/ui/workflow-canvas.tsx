"use client";

import * as React from "react";
import { Check, Cpu, GripVertical, SlidersHorizontal, Sparkles, Type } from "lucide-react";
import { cn } from "../../lib/cn";
import styles from "./workflow-canvas.module.css";

export interface WorkflowPort {
  id: string;
  label: string;
}

export interface WorkflowNode {
  id: string;
  title: string;
  kind?: "prompt" | "noise" | "sampler" | "processor" | "custom";
  /** Initial horizontal position in CSS pixels inside the canvas. */
  x: number;
  /** Initial vertical position in CSS pixels inside the canvas. */
  y: number;
  /** Card width in CSS pixels. Default `224`. */
  width?: number;
  /** Inset prompt body text (used for `prompt` nodes). */
  promptText?: string;
  /** Monospace metadata string, e.g. `"432512"` or `"euler · 24 steps"`. */
  meta?: string;
  inputs?: readonly WorkflowPort[];
  outputs?: readonly WorkflowPort[];
  icon?: React.ReactNode;
}

export interface WorkflowEdge {
  id: string;
  fromNode: string;
  fromPort: string;
  toNode: string;
  toPort: string;
  /** Wire and checkmark colour. Assigned automatically from the neon palette if omitted. */
  color?: string;
}

export interface WorkflowCanvasProps extends React.HTMLAttributes<HTMLElement> {
  /** Initial node definitions and positions. */
  nodes: readonly WorkflowNode[];
  /** Controlled edges. Pair with `onEdgesChange`. */
  edges?: readonly WorkflowEdge[];
  /** Starting edges when uncontrolled. */
  defaultEdges?: readonly WorkflowEdge[];
  /** Called whenever a wire is connected, re-wired or unplugged. */
  onEdgesChange?: (edges: WorkflowEdge[]) => void;
  /** Canvas height in CSS pixels. Default `460`. */
  height?: number;
  /** Footer label shown on processor nodes while inputs are missing. Default `"Awaiting inputs"`. */
  awaitingLabel?: string;
  /** Footer label shown on processor nodes once every input is connected. Default `"All inputs ready"`. */
  readyLabel?: string;
  /** Accessible name for the workflow canvas. Default `"AI workflow canvas"`. */
  label?: string;
}

export const WORKFLOW_WIRE_COLORS = [
  "#facc15", // yellow / gold
  "#f472b6", // pink / magenta
  "#a78bfa", // violet / purple
  "#fb923c", // warm orange
  "#22d3ee", // electric cyan
] as const;

const SNAP_DISTANCE = 76;

/** Smooth horizontal S-curve cubic Bezier SVG path connecting two canvas points. */
export function buildBezierWire(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.52);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Deterministic jagged electric/lightning arc polyline between two magnetic snap points. */
export function buildElectricArc(x1: number, y1: number, x2: number, y2: number, seed = 1): string {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 2) return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const steps = Math.max(5, Math.min(12, Math.round(dist / 9)));
  const nx = -(y2 - y1) / dist;
  const ny = (x2 - x1) / dist;
  const amp = Math.min(11, Math.max(4, dist * 0.16));

  let s = (seed * 9301 + 49297) % 233280;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const envelope = Math.sin(t * Math.PI);
    const offset = (rand() - 0.5) * 2 * amp * envelope;
    const px = x1 + (x2 - x1) * t + nx * offset;
    const py = y1 + (y2 - y1) * t + ny * offset;
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return d;
}

function defaultNodeIcon(kind: WorkflowNode["kind"]): React.ReactNode {
  switch (kind) {
    case "prompt":
      return <Type size={15} aria-hidden="true" />;
    case "sampler":
      return <SlidersHorizontal size={15} aria-hidden="true" />;
    case "processor":
      return <Cpu size={15} aria-hidden="true" />;
    default:
      return <Sparkles size={15} aria-hidden="true" />;
  }
}

interface PortAnchor {
  x: number;
  y: number;
}

interface DragWireState {
  fromNode: string;
  fromPort: string;
  x: number;
  y: number;
  color: string;
  snapTarget: { nodeId: string; portId: string; x: number; y: number } | null;
}

/**
 * Interactive dark dot-grid node-graph canvas for wiring AI pipelines. Drag output ports to input
 * ports to see a jagged magnetic electric arc snap and a neon border-beam sweep on the target node,
 * drag headers to reposition nodes, or click ports to wire and unwire with the keyboard.
 */
export const WorkflowCanvas = React.forwardRef<HTMLElement, WorkflowCanvasProps>(function WorkflowCanvas(
  {
    nodes: initialNodes,
    edges: controlledEdges,
    defaultEdges = [],
    onEdgesChange,
    height = 460,
    awaitingLabel = "Awaiting inputs",
    readyLabel = "All inputs ready",
    label = "AI workflow canvas",
    className,
    style,
    ...props
  },
  ref,
) {
  const uid = React.useId().replace(/:/g, "");
  const stageRef = React.useRef<HTMLDivElement>(null);
  const portEls = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const colorCursor = React.useRef(defaultEdges.length);
  const suppressClick = React.useRef(false);

  const [positions, setPositions] = React.useState<Record<string, { x: number; y: number }>>(() =>
    Object.fromEntries(initialNodes.map((n) => [n.id, { x: n.x, y: n.y }])),
  );
  const [innerEdges, setInnerEdges] = React.useState<WorkflowEdge[]>(() =>
    defaultEdges.map((e, i) => ({
      ...e,
      color: e.color ?? WORKFLOW_WIRE_COLORS[i % WORKFLOW_WIRE_COLORS.length],
    })),
  );
  const edges = controlledEdges ?? innerEdges;

  const [anchors, setAnchors] = React.useState<Record<string, PortAnchor>>({});
  const [dragWire, setDragWire] = React.useState<DragWireState | null>(null);
  const [draggingNode, setDraggingNode] = React.useState<string | null>(null);
  const [selectedSource, setSelectedSource] = React.useState<{ nodeId: string; portId: string } | null>(null);
  const [pulse, setPulse] = React.useState<{ nodeId: string; color: string; seq: number } | null>(null);
  const [arcSeed, setArcSeed] = React.useState(1);
  const [announcement, setAnnouncement] = React.useState("");

  const portKey = (nodeId: string, dir: "in" | "out", portId: string) => `${nodeId}:${dir}:${portId}`;

  const measurePorts = React.useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const next: Record<string, PortAnchor> = {};
    portEls.current.forEach((el, key) => {
      const r = el.getBoundingClientRect();
      next[key] = {
        x: r.left - sr.left + r.width / 2,
        y: r.top - sr.top + r.height / 2,
      };
    });
    setAnchors(next);
  }, []);

  React.useLayoutEffect(() => {
    measurePorts();
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measurePorts());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [measurePorts, positions, initialNodes]);

  // Animate electric arc crackle while magnetically snapped to a target input port
  React.useEffect(() => {
    if (!dragWire?.snapTarget) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduce) return;
    const id = window.setInterval(() => setArcSeed((s) => (s + 1) % 997), 60);
    return () => window.clearInterval(id);
  }, [dragWire?.snapTarget]);

  const commitEdges = React.useCallback(
    (next: WorkflowEdge[]) => {
      if (controlledEdges === undefined) setInnerEdges(next);
      onEdgesChange?.(next);
    },
    [controlledEdges, onEdgesChange],
  );

  const nextWireColor = React.useCallback((avoid?: string) => {
    let pick = WORKFLOW_WIRE_COLORS[colorCursor.current % WORKFLOW_WIRE_COLORS.length]!;
    colorCursor.current += 1;
    if (avoid && pick === avoid) {
      pick = WORKFLOW_WIRE_COLORS[colorCursor.current % WORKFLOW_WIRE_COLORS.length]!;
      colorCursor.current += 1;
    }
    return pick;
  }, []);

  const connectPorts = React.useCallback(
    (fromNode: string, fromPort: string, toNode: string, toPort: string, color?: string) => {
      if (fromNode === toNode) return;
      const existingOnInput = edges.find((e) => e.toNode === toNode && e.toPort === toPort);
      const wireColor = color ?? nextWireColor(existingOnInput?.color);
      const filtered = edges.filter(
        (e) => !(e.toNode === toNode && e.toPort === toPort) && !(e.fromNode === fromNode && e.fromPort === fromPort),
      );
      const created: WorkflowEdge = {
        id: `${fromNode}.${fromPort}->${toNode}.${toPort}`,
        fromNode,
        fromPort,
        toNode,
        toPort,
        color: wireColor,
      };
      commitEdges([...filtered, created]);
      setPulse((p) => ({ nodeId: toNode, color: wireColor, seq: (p?.seq ?? 0) + 1 }));
      setAnnouncement(`Connected ${fromPort} to ${toPort}`);
    },
    [edges, commitEdges, nextWireColor],
  );

  const disconnectInput = React.useCallback(
    (toNode: string, toPort: string) => {
      const next = edges.filter((e) => !(e.toNode === toNode && e.toPort === toPort));
      if (next.length !== edges.length) {
        commitEdges(next);
        setAnnouncement(`Disconnected ${toPort}`);
      }
    },
    [edges, commitEdges],
  );

  const findSnapTarget = React.useCallback(
    (x: number, y: number, fromNode: string) => {
      let best: { nodeId: string; portId: string; x: number; y: number; dist: number } | null = null;
      for (const n of initialNodes) {
        if (n.id === fromNode || !n.inputs?.length) continue;
        for (const p of n.inputs) {
          const anchor = anchors[portKey(n.id, "in", p.id)];
          if (!anchor) continue;
          const dist = Math.hypot(anchor.x - x, anchor.y - y);
          if (dist <= SNAP_DISTANCE && (!best || dist < best.dist)) {
            best = { nodeId: n.id, portId: p.id, x: anchor.x, y: anchor.y, dist };
          }
        }
      }
      return best ? { nodeId: best.nodeId, portId: best.portId, x: best.x, y: best.y } : null;
    },
    [initialNodes, anchors],
  );

  const startNodeDrag = (nodeId: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const pos = positions[nodeId] ?? { x: 0, y: 0 };
    const startX = e.clientX;
    const startY = e.clientY;
    setDraggingNode(nodeId);

    const onMove = (ev: PointerEvent) => {
      const stage = stageRef.current;
      const maxW = stage ? Math.max(240, stage.clientWidth - 180) : 900;
      const maxH = stage ? Math.max(200, stage.clientHeight - 100) : 500;
      const nx = Math.min(maxW, Math.max(8, pos.x + (ev.clientX - startX)));
      const ny = Math.min(maxH, Math.max(8, pos.y + (ev.clientY - startY)));
      setPositions((prev) => ({ ...prev, [nodeId]: { x: nx, y: ny } }));
    };

    const onUp = () => {
      setDraggingNode(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startWireDrag = (fromNode: string, fromPort: string, e: React.PointerEvent<HTMLButtonElement>, avoidColor?: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const stage = stageRef.current;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const x = e.clientX - sr.left;
    const y = e.clientY - sr.top;
    const color = nextWireColor(avoidColor);
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    let moved = false;
    let latestSnap = findSnapTarget(x, y, fromNode);

    setDragWire({ fromNode, fromPort, x, y, color, snapTarget: latestSnap });

    const onMove = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY) > 5) moved = true;
      const curX = ev.clientX - sr.left;
      const curY = ev.clientY - sr.top;
      latestSnap = findSnapTarget(curX, curY, fromNode);
      setDragWire({ fromNode, fromPort, x: curX, y: curY, color, snapTarget: latestSnap });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDragWire(null);
      if (moved) {
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
        if (latestSnap) {
          connectPorts(fromNode, fromPort, latestSnap.nodeId, latestSnap.portId, color);
          setSelectedSource(null);
        }
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleOutputClick = (nodeId: string, portId: string) => {
    if (suppressClick.current) return;
    setSelectedSource((cur) =>
      cur && cur.nodeId === nodeId && cur.portId === portId ? null : { nodeId, portId },
    );
  };

  const handleInputClick = (nodeId: string, portId: string) => {
    if (suppressClick.current) return;
    if (selectedSource) {
      connectPorts(selectedSource.nodeId, selectedSource.portId, nodeId, portId);
      setSelectedSource(null);
      return;
    }
    disconnectInput(nodeId, portId);
  };

  const handleInputPointerDown = (nodeId: string, portId: string, e: React.PointerEvent<HTMLButtonElement>) => {
    const existing = edges.find((edge) => edge.toNode === nodeId && edge.toPort === portId);
    if (!existing || selectedSource) return;
    // Unplug and allow immediately dragging the source wire to re-wire cleanly
    disconnectInput(nodeId, portId);
    startWireDrag(existing.fromNode, existing.fromPort, e, existing.color);
  };

  const wireOrigin = dragWire ? anchors[portKey(dragWire.fromNode, "out", dragWire.fromPort)] : undefined;

  return (
    <section
      ref={ref}
      aria-label={label}
      className={cn(styles.root, className)}
      style={{ height, ...style }}
      {...props}
    >
      <div ref={stageRef} className={styles.stage}>
        {/* SVG layer for cubic Bezier wires and magnetic electric snap arc */}
        <svg className={styles.wires} aria-hidden="true">
          <defs>
            <filter id={`${uid}-wire-glow`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={`${uid}-arc-glow`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {edges.map((edge) => {
            const from = anchors[portKey(edge.fromNode, "out", edge.fromPort)];
            const to = anchors[portKey(edge.toNode, "in", edge.toPort)];
            if (!from || !to) return null;
            const d = buildBezierWire(from.x, from.y, to.x, to.y);
            const color = edge.color ?? WORKFLOW_WIRE_COLORS[0];
            return (
              <g key={edge.id}>
                <path d={d} fill="none" stroke={color} strokeWidth="5" strokeOpacity="0.2" strokeLinecap="round" />
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  filter={`url(#${uid}-wire-glow)`}
                />
              </g>
            );
          })}

          {dragWire && wireOrigin && (
            <g>
              <path
                d={buildBezierWire(wireOrigin.x, wireOrigin.y, dragWire.x, dragWire.y)}
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx={dragWire.x} cy={dragWire.y} r="3.5" fill="#ffffff" />
              {dragWire.snapTarget && (
                <g filter={`url(#${uid}-arc-glow)`}>
                  <path
                    d={buildElectricArc(dragWire.x, dragWire.y, dragWire.snapTarget.x, dragWire.snapTarget.y, arcSeed)}
                    fill="none"
                    stroke={dragWire.color}
                    strokeWidth="4.5"
                    strokeOpacity="0.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={buildElectricArc(dragWire.x, dragWire.y, dragWire.snapTarget.x, dragWire.snapTarget.y, arcSeed)}
                    fill="none"
                    stroke={dragWire.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={buildElectricArc(dragWire.x, dragWire.y, dragWire.snapTarget.x, dragWire.snapTarget.y, arcSeed + 13)}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1"
                    strokeOpacity="0.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </g>
          )}
        </svg>

        {/* Draggable node cards */}
        {initialNodes.map((node) => {
          const pos = positions[node.id] ?? { x: node.x, y: node.y };
          const hasInputs = Boolean(node.inputs && node.inputs.length > 0);
          const connectedInputs = (node.inputs ?? []).filter((p) =>
            edges.some((e) => e.toNode === node.id && e.toPort === p.id),
          );
          const allInputsReady = hasInputs && connectedInputs.length === (node.inputs?.length ?? 0);
          const showPulse = pulse && pulse.nodeId === node.id;

          return (
            <article
              key={node.id}
              aria-label={`${node.title} node`}
              className={styles.node}
              data-node-id={node.id}
              data-dragging={draggingNode === node.id || undefined}
              data-ready={allInputsReady || undefined}
              style={{ left: pos.x, top: pos.y, width: node.width ?? 232 }}
            >
              {showPulse && (
                <span
                  key={pulse.seq}
                  className={styles.nodePulse}
                  style={{ ["--wc-pulse-color" as string]: pulse.color }}
                  aria-hidden="true"
                />
              )}

              <div className={styles.header} onPointerDown={(e) => startNodeDrag(node.id, e)}>
                <div className={styles.titleWrap}>
                  <span className={styles.nodeIcon}>{node.icon ?? defaultNodeIcon(node.kind)}</span>
                  <h3 className={styles.title}>{node.title}</h3>
                </div>
                <span className={styles.grip} aria-hidden="true">
                  <GripVertical size={14} />
                </span>
              </div>

              {node.promptText && <p className={styles.promptBox}>{node.promptText}</p>}
              {node.meta && <p className={styles.meta}>{node.meta}</p>}

              {node.inputs && node.inputs.length > 0 && (
                <ul className={styles.ports}>
                  {node.inputs.map((port) => {
                    const edge = edges.find((e) => e.toNode === node.id && e.toPort === port.id);
                    const isSnap =
                      dragWire?.snapTarget?.nodeId === node.id && dragWire?.snapTarget?.portId === port.id;
                    return (
                      <li key={port.id} className={styles.portRow}>
                        <button
                          ref={(el) => {
                            const k = portKey(node.id, "in", port.id);
                            if (el) portEls.current.set(k, el);
                            else portEls.current.delete(k);
                          }}
                          type="button"
                          className={cn(styles.portBtn, styles.portBtnIn)}
                          aria-label={`Input port ${port.label} on ${node.title}${edge ? ", connected" : ""}`}
                          data-connected={edge ? "true" : undefined}
                          data-snap={isSnap || undefined}
                          style={
                            isSnap && dragWire
                              ? {
                                  ["--wc-snap-color" as string]: dragWire.color,
                                  ["--wc-snap-ring" as string]: `${dragWire.color}55`,
                                }
                              : undefined
                          }
                          onPointerDown={(e) => handleInputPointerDown(node.id, port.id, e)}
                          onClick={() => handleInputClick(node.id, port.id)}
                        >
                          <span
                            className={styles.portDot}
                            style={edge?.color ? { background: edge.color } : undefined}
                            aria-hidden="true"
                          />
                        </button>
                        <span className={styles.portLabel}>{port.label}</span>
                        {edge && (
                          <span className={styles.portCheck} style={{ color: edge.color }} aria-hidden="true">
                            <Check size={13} strokeWidth={2.4} />
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {node.outputs && node.outputs.length > 0 && (
                <ul className={styles.ports}>
                  {node.outputs.map((port) => {
                    const edge = edges.find((e) => e.fromNode === node.id && e.fromPort === port.id);
                    const isSelected = selectedSource?.nodeId === node.id && selectedSource?.portId === port.id;
                    return (
                      <li key={port.id} className={cn(styles.portRow, styles.portRowOut)}>
                        <span className={styles.portLabel}>{port.label}</span>
                        <button
                          ref={(el) => {
                            const k = portKey(node.id, "out", port.id);
                            if (el) portEls.current.set(k, el);
                            else portEls.current.delete(k);
                          }}
                          type="button"
                          className={cn(styles.portBtn, styles.portBtnOut)}
                          aria-label={`Output port ${port.label} on ${node.title}${edge ? ", connected" : ""}`}
                          aria-pressed={isSelected}
                          data-connected={edge ? "true" : undefined}
                          data-selected={isSelected || undefined}
                          onPointerDown={(e) => startWireDrag(node.id, port.id, e, edge?.color)}
                          onClick={() => handleOutputClick(node.id, port.id)}
                        >
                          <span
                            className={styles.portDot}
                            style={edge?.color ? { background: edge.color } : undefined}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {hasInputs && (
                <div className={styles.footerStatus}>
                  <span className={styles.statusDot} data-ready={allInputsReady || undefined} aria-hidden="true" />
                  <span>{allInputsReady ? readyLabel : awaitingLabel}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </span>
    </section>
  );
});
