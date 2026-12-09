import { useEffect, useState } from "react";
import { DeployStatusCard, type DeployStep } from "@heigin/ui";

interface PhaseTemplate {
  id: string;
  label: string;
  tone: DeployStep["tone"];
  durationMs: number;
  finalDuration: string;
  timestamp: string;
  logs: string[];
}

const PHASES: PhaseTemplate[] = [
  {
    id: "init",
    label: "Initializing",
    tone: "cyan",
    durationMs: 2000,
    finalDuration: "2.4s",
    timestamp: "11:34:27.231",
    logs: ["Running build in Washington, D.C. (iad1)"],
  },
  {
    id: "clone",
    label: "Cloning",
    tone: "indigo",
    durationMs: 1800,
    finalDuration: "1.9s",
    timestamp: "11:34:29.824",
    logs: ["Cloning github.com/heigin/storefront (Branch: main, Commit: 3f2a9c)"],
  },
  {
    id: "install",
    label: "Installing",
    tone: "pink",
    durationMs: 2600,
    finalDuration: "3.8s",
    timestamp: "11:34:31.729",
    logs: ['Running "npm ci"', "Resolving 1,284 packages…", "Linked 1,284 packages in 2.1s"],
  },
  {
    id: "build",
    label: "Building",
    tone: "amber",
    durationMs: 3000,
    finalDuration: "4.6s",
    timestamp: "11:34:35.352",
    logs: ['Running "next build"', "Creating an optimized production build…", "Compiled successfully"],
  },
  {
    id: "deploy",
    label: "Deploying",
    tone: "emerald",
    durationMs: 2200,
    finalDuration: "2.7s",
    timestamp: "11:34:39.957",
    logs: ["Uploading build outputs…", "Deploying to 18 regions…"],
  },
];

/** Steps through every terminal build phase, stacks completed cards above, and supports simulating a build failure. */
export default function DeployStatusPipeline() {
  const [runId, setRunId] = useState(0);
  const [failNext, setFailNext] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(3);
  const [progress, setProgress] = useState(0.58);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduce) return;
    if (failed || phaseIdx >= PHASES.length) return;

    const phase = PHASES[phaseIdx]!;
    const tickMs = 90;
    const stepDelta = tickMs / phase.durationMs;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepDelta;
        if (failNext && phase.id === "build" && next >= 0.56) {
          setFailed(true);
          return 0.56;
        }
        if (next >= 1) {
          setPhaseIdx((idx) => idx + 1);
          return 0.04;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [phaseIdx, failed, failNext, runId]);

  const redeploy = () => {
    setFailed(false);
    setPhaseIdx(0);
    setProgress(0.05);
    setRunId((n) => n + 1);
  };

  const steps: DeployStep[] = PHASES.map((p, idx) => {
    if (idx < phaseIdx) {
      return {
        id: p.id,
        label: p.label,
        tone: p.tone,
        status: "completed",
        duration: p.finalDuration,
      };
    }
    if (idx === phaseIdx) {
      const logIndex = Math.min(p.logs.length - 1, Math.floor(progress * p.logs.length));
      const elapsedSec = Math.max(0, Math.floor((progress * p.durationMs) / 1000));
      return {
        id: p.id,
        label: p.label,
        tone: failed ? "danger" : p.tone,
        status: failed ? "failed" : "active",
        progress,
        duration: `${elapsedSec}s`,
        timestamp: p.timestamp,
        log: failed ? "Building failed after 2.6s" : p.logs[logIndex],
      };
    }
    return { id: p.id, label: p.label, tone: p.tone, status: "pending" };
  });

  return (
    <div
      style={{
        width: "100%",
        background: "#050507",
        borderRadius: 12,
        padding: "42px 24px 32px",
        display: "grid",
        justifyItems: "center",
        gap: 24,
      }}
    >
      <DeployStatusCard
        steps={steps}
        completedDuration="15s"
        completedTimestamp="11:34:27.231"
        completedLog="Ready in 15s"
      />

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <button
          type="button"
          onClick={redeploy}
          style={{
            height: 30,
            padding: "0 14px",
            borderRadius: "var(--hg-radius-md)",
            border: "1px solid #26262c",
            background: "#121216",
            color: "#e4e4e7",
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Redeploy
        </button>
        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12.5,
            color: "#a1a1aa",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={failNext}
            onChange={(e) => setFailNext(e.target.checked)}
            style={{
              width: 15,
              height: 15,
              margin: 0,
              appearance: "none",
              WebkitAppearance: "none",
              borderRadius: "var(--hg-radius-sm)",
              border: failNext ? "1px solid #ef4444" : "1px solid #303038",
              background: failNext ? "#ef4444" : "#111115",
              boxShadow: failNext ? "inset 0 0 0 2.5px #111115" : "none",
              cursor: "pointer",
            }}
          />
          Fail the build next time
        </label>
      </div>
    </div>
  );
}
