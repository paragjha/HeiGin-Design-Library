import { AgentStatus, type AgentStatusKind } from "@heigin/ui";

const all: AgentStatusKind[] = ["thinking", "searching", "writing", "running", "asking"];

export default function AgentStatusDemo() {
  return (
    <div
      style={{
        display: "grid",
        gap: 40,
        justifyContent: "center",
        padding: "56px 24px",
        borderRadius: 12,
        background: "var(--hg-color-night)",
        color: "var(--hg-color-paper)",
      }}
    >
      {all.map((status) => (
        <AgentStatus key={status} status={status} />
      ))}
    </div>
  );
}
