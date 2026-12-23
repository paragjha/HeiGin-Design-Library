import * as React from "react";
import { CircleCheck, CircleDashed, CircleDot, FileText, MessageSquare, Phone, Plug, RefreshCcwDot, Sparkles } from "lucide-react";
import { KanbanBoard, type KanbanColumn } from "@heigin/ui";

// Soft blurs of colour, layered.
const SKY = "radial-gradient(70% 70% at 78% 118%, #e9c95c, transparent), radial-gradient(60% 60% at 18% 112%, #e6e2a4, transparent), linear-gradient(#8ccaf0, #a9d8ea)";
const LILAC = "radial-gradient(26% 62% at 44% 82%, #f6f0ff, transparent), radial-gradient(26% 58% at 74% 108%, #8d80f0, transparent), radial-gradient(34% 60% at 18% 118%, #f3b9d6, transparent), radial-gradient(22% 70% at 104% 100%, #f4b3d6, transparent), linear-gradient(#bfb3f4, #bfb3f4)";
const MINT = "radial-gradient(24% 66% at 48% 62%, #5fa88a, transparent), radial-gradient(34% 62% at 72% 100%, #f4fff8, transparent), radial-gradient(40% 40% at 10% 116%, #e6efc0, transparent), linear-gradient(#b4ddcb, #c3e4d6)";

const start: KanbanColumn[] = [
  {
    id: "todo",
    title: "To do",
    icon: <CircleDashed color="#8a8a8a" strokeWidth={2.5} />,
    cards: [
      { id: "1", title: "Call about the renewal", tag: "Call", tagIcon: <Phone fill="currentColor" />, date: "Dec 28", assignee: "Asha Rao" },
      { id: "2", title: "Onboarding sequence", cover: SKY, coverLabel: "Sprint goal", tag: "Content", tagIcon: <FileText />, date: "Jan 5", assignee: "Ravi Menon" },
      { id: "3", title: "WhatsApp inbox setup", tag: "Integration", tagIcon: <Plug fill="currentColor" />, date: "Jan 8", assignee: "Grace Lee" },
    ],
  },
  {
    id: "doing",
    title: "In progress",
    icon: <CircleDot color="#fff" fill="#d9902f" strokeWidth={2.5} />,
    cards: [
      { id: "4", title: "Teach refund policy", cover: LILAC, coverLabel: "Sprint goal", tag: "Agent", tagIcon: <Sparkles fill="currentColor" />, date: "Dec 23", assignee: "Grace Lee" },
      { id: "5", title: "Late invoice replies", tag: "Content", tagIcon: <FileText />, date: "Dec 24", assignee: "Asha Rao" },
    ],
  },
  {
    id: "review",
    title: "Review",
    icon: <RefreshCcwDot color="#8a8a8a" strokeWidth={2.5} />,
    cards: [
      { id: "6", title: "Lead scoring rules", tag: "Agent", tagIcon: <Sparkles fill="currentColor" />, date: "Dec 22", assignee: "Ravi Menon" },
      { id: "7", title: "Follow up with ops", tag: "Inbox", tagIcon: <MessageSquare fill="currentColor" />, date: "Dec 22", assignee: "Asha Rao" },
    ],
  },
  {
    id: "done",
    title: "Done",
    icon: <CircleCheck color="#fff" fill="#2f9142" strokeWidth={2.5} />,
    done: true,
    cards: [
      { id: "8", title: "Import old contacts", cover: MINT, coverLabel: "Sprint goal", tag: "Integration", tagIcon: <Plug fill="currentColor" />, date: "Dec 18", assignee: "Grace Lee" },
      { id: "9", title: "Call back Kolkata", tag: "Call", tagIcon: <Phone fill="currentColor" />, date: "Dec 19", assignee: "Ravi Menon" },
    ],
  },
];

export default function KanbanBoardDemo() {
  const [columns, setColumns] = React.useState(start);
  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <KanbanBoard label="This week’s work" columns={columns} onColumnsChange={setColumns} />
    </div>
  );
}
