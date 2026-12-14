import { useState } from "react";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import {
  BorderBeam, Button, Card, Field, HeiGinMark, Input, Kbd, OnboardingFlow, RadioGroup, Switch, TypeMotion,
  type OnboardingStep,
} from "@heigin/ui";

export default function Setup() {
  const [name, setName] = useState("Mira");
  const [accepted, setAccepted] = useState(false);
  const [tone, setTone] = useState("Friendly");
  const [reminders, setReminders] = useState(true);
  const [view, setView] = useState("Inbox");
  const [result, setResult] = useState("");
  const replies: Record<string, string> = {
    Friendly: "Thanks for the call! Does Friday work for a demo?",
    Formal: "Thank you for your time. Would Friday suit you for a demonstration?",
    Brief: "Demo on Friday?",
  };

  const steps: OnboardingStep[] = [
    {
      title: "Welcome to HeiGin",
      description: "Set up your inbox and try drafting a reply. You can change these preferences later.",
      content: <Field label="What should we call you?">
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} />
      </Field>,
      disabled: !name.trim(),
      artwork: <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
        <img alt="" src="/changelog-art/ribbed-ember.webp" style={{
          width: "100%", height: "clamp(124px, 32cqi, 260px)", objectFit: "cover", borderRadius: "50%",
          maskImage: "radial-gradient(ellipse, black 10%, transparent 70%)",
        }} />
        <HeiGinMark size={90} tile={false} style={{ position: "absolute" }} />
      </div>,
    },
    {
      category: "Writing", title: "Finish a thought.",
      description: "As you type, HeiGin suggests how to finish your reply. Try accepting the words in grey.",
      artwork: <div>
        <Sparkles size={26} />
        <p style={{ color: "inherit", fontSize: 20, letterSpacing: "-.03em" }}>Thanks for the call!{" "}
          <span style={{ color: accepted ? "inherit" : "var(--hg-color-muted)" }}>Does Friday work for a demo?</span>
        </p>
        <Button variant="secondary" disabled={accepted} onClick={() => setAccepted(true)}>
          {accepted ? "Suggestion accepted" : "Accept suggestion"}
        </Button>
      </div>,
    },
    {
      category: "Rewrite", title: "Find your tone.",
      description: "Keep the invitation and change the wording to suit your customer.",
      artwork: <div>
        <p aria-live="polite" style={{ color: "inherit", fontSize: 18, minHeight: 84 }}>{replies[tone]}</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {Object.keys(replies).map((choice) => (
            <Button key={choice} size="sm" aria-pressed={tone === choice}
              variant={tone === choice ? "primary" : "secondary"} onClick={() => setTone(choice)}>{choice}</Button>
          ))}
        </div>
      </div>,
    },
    {
      category: "Privacy", title: "You review every reply.",
      description: "Suggestions stay in your draft until you choose to send them.",
      artwork: <>
        <ShieldCheck size={104} strokeWidth={1.1} style={{ filter: "drop-shadow(0 0 16px var(--hg-color-border-strong))" }} />
        <Card padding="sm" style={{ marginTop: 20 }}>This walkthrough uses sample messages. No email is sent.</Card>
      </>,
    },
    {
      category: "Preferences", title: "Keep track of follow-ups.",
      description: "Choose whether to show a reminder for conversations waiting on a reply.",
      artwork: <Card><Switch label="Follow-up reminders" description="Show in Today after two days"
        checked={reminders} onCheckedChange={setReminders} /></Card>,
    },
    {
      category: "Workspace", title: "Pick a starting view.",
      description: "Where would you like to start each morning?",
      artwork: <RadioGroup label="Home view" value={view} onValueChange={setView}
        options={["Inbox", "Today", "Pipeline"].map((value) => ({ label: value, value }))} />,
    },
    {
      title: "You’re all set, " + name.trim() + ".",
      description: view + " opens first. Follow-up reminders are " + (reminders ? "on." : "off."),
      content: <><CheckCircle2 size={48} color="var(--hg-color-channel-whatsapp)" />
        <p style={{ color: "inherit" }}><Kbd>↵</Kbd> Start in {view}</p></>,
    },
  ];

  return (
    <div style={{
      width: "100%", display: "grid", justifyItems: "center", padding: "6% 4%", boxSizing: "border-box",
      background: "center / cover url(/changelog-art/hills.webp)", borderRadius: 12,
    }}>
      {result ? <Card style={{ position: "relative", textAlign: "center", padding: 32, overflowWrap: "anywhere" }}>
        <BorderBeam mood="excited" />
        <HeiGinMark size={44} />
        <div style={{ marginBlock: 18, fontSize: 20 }}><TypeMotion as="div" text={result} effect="burst" /></div>
        <Button onClick={() => setResult("")}>Replay setup</Button>
      </Card> : <OnboardingFlow steps={steps} onDismiss={() => setResult("Setup closed")}
        onFinish={() => setResult("Welcome to " + view + ", " + name.trim() + "!")} />}
    </div>
  );
}
