import { useState } from "react";
import {
  Bell, Briefcase, Calendar, CheckCircle2, CloudOff, Cpu, Inbox, LockKeyhole,
  Mail, Minimize2, Pencil, Rows3, Shield, Smile, Sparkles, SquareCheck, Users, WifiOff,
} from "lucide-react";
import {
  BorderBeam, Button, Card, Field, HeiGinMark, Input, Kbd, OnboardingFlow, RadioGroup, Switch, TypeMotion,
  type OnboardingStep,
} from "@heigin/ui";

const views = [
  ["Inbox", "Read and reply to new messages", Inbox],
  ["Today", "Plan your next follow-ups", Calendar],
  ["Pipeline", "Review open opportunities", Rows3],
  ["Leads", "Meet new contacts", Users],
  ["Tasks", "Work through your checklist", SquareCheck],
] as const;

const tones = [
  ["Formal", "Could we move our demonstration to Friday afternoon?", Briefcase],
  ["Friendly", "How about Friday afternoon for our demo?", Smile],
  ["Shorter", "Demo on Friday?", Minimize2],
] as const;

function Emblem({ welcome = false }: { welcome?: boolean }) {
  return <div className={welcome ? "hg-wreath" : "hg-medallion"} aria-hidden="true">
    {welcome && [0, 1].map((side) => <div className="hg-branch" key={side}>
      {Array.from({ length: 7 }, (_, i) => <i key={i} style={{
        top: (i * 13 - 6) + "%", left: (Math.pow(i - 2, 2) * 2.4 - (i % 2 ? 26 : 3)) + "%",
        transform: "rotate(" + (i * -11 + (i % 2 ? -35 : 10)) + "deg)",
      }} />)}
    </div>)}
    <div className="hg-seal"><HeiGinMark size={80} tile={false} /></div>
  </div>;
}

export default function Setup() {
  const [name, setName] = useState("Mira Shah");
  const [accepted, setAccepted] = useState(false);
  const [reply, setReply] = useState("can we do the demo on friday instead? my week is packed");
  const [editing, setEditing] = useState(false);
  const [settings, setSettings] = useState([true, true, false]);
  const [view, setView] = useState("Inbox");
  const [result, setResult] = useState("");

  const steps: OnboardingStep[] = [
    {
      title: "Welcome to HeiGin",
      description: "Draft replies, track leads and plan your next follow-up in one workspace.",
      content: <Field label="What should we call you?" description="We’ll use this name in your drafts. You can change it later.">
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} />
      </Field>,
      disabled: !name.trim(),
      artworkPosition: "left",
      artwork: <Emblem welcome />,
    },
    {
      category: "How it works", title: "Type. Review. Send.",
      description: "HeiGin suggests the rest of your reply as you write. Accept the words in grey to complete this message.",
      artwork: <div>
        <Emblem />
        <div className="hg-draft">Thanks for the call!{" "}
          <span style={{ color: accepted ? "inherit" : "var(--hg-color-muted)", transition: "color .25s" }}>Does Friday work for a demo?</span>
        </div>
        <Button variant="ghost" size="sm" aria-label="Accept suggestion" onClick={() => setAccepted(true)}
          leadingIcon={accepted ? <CheckCircle2 color="var(--hg-color-channel-whatsapp)" /> : <Kbd>↵</Kbd>}>
          {accepted ? "Sentence completed" : "Accept suggestion"}
        </Button>
      </div>,
    },
    {
      category: "Rewrite", title: "Say it another way.",
      description: "Select a tone to rephrase your invitation, or edit the draft in your own words.",
      artwork: <div style={{ width: "100%" }}>
        <div style={{ display: "flex" }}><Emblem /><Sparkles size={15} color="var(--hg-color-apricot)" /></div>
        <div className="hg-draft" aria-live="polite">
          {editing ? <Input aria-label="Edit reply" value={reply} onChange={(e) => setReply(e.target.value)} /> :
            <span style={{ background: "color-mix(in srgb, var(--hg-color-info) 48%, transparent)" }}>{reply}</span>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {tones.map(([label, text, Icon]) => <Button key={label} size="sm" variant="secondary"
            leadingIcon={<Icon />} onClick={() => { setEditing(false); setReply(text); }}>{label}</Button>)}
          <Button size="sm" variant="secondary" leadingIcon={<Pencil />} onClick={() => setEditing(!editing)}>
            {editing ? "Done" : "Edit"}
          </Button>
        </div>
      </div>,
    },
    {
      category: "Privacy", title: "Stays on this device.",
      description: "Explore the walkthrough with sample conversations. Your changes last until you close this page.",
      artwork: <>
        <div className="hg-shield">
          <Shield strokeWidth={.28} fill="var(--hg-color-surface)" color="var(--hg-color-border-strong)" />
          <Shield strokeWidth={.22} strokeDasharray="22 60" />
          <LockKeyhole />
        </div>
        <div className="hg-facts">
          {([["Local drafts", "Only in this tab.", Cpu], ["Nothing sent", "No live emails.", CloudOff],
            ["No sync", "No account needed.", WifiOff]] as const).map(([title, text, Icon]) =>
            <Card key={title} padding="sm"><Icon size={15} /><strong>{title}</strong>{text}</Card>)}
        </div>
      </>,
    },
    {
      category: "Preferences", title: "Choose your updates.",
      description: "Decide which notifications you want to see in your workspace.",
      artwork: <div className="hg-prefs">
        {([["Follow-up reminders", "After two days without a reply", Bell],
          ["New messages", "When a customer replies", Mail],
          ["Daily summary", "A morning list of open tasks", Calendar]] as const).map(([label, note, Icon], i) =>
          <div key={label}><Icon size={18} /><span><strong>{label}</strong>{note}</span>
            <Switch aria-label={label} checked={settings[i]}
              onCheckedChange={(value) => setSettings(settings.map((old, j) => i === j ? value : old))} /></div>)}
      </div>,
    },
    {
      category: "Workspace", title: "Pick a starting view.",
      description: "Choose the first view you’ll see in HeiGin. You can change it in workspace settings.",
      artwork: <RadioGroup className="hg-views" label="Home view" value={view} onValueChange={setView}
        options={views.map(([value, description, Icon]) => ({
          value, label: <><Icon size={16} />{value}</>, description,
        }))} />,
    },
    {
      title: "You’re all set, " + name.trim().split(/\s/)[0] + ".",
      description: view + " opens first. Follow-up reminders are " + (settings[0] ? "on." : "off."),
      artworkPosition: "top",
      artwork: <div className="hg-ready"><Emblem /><CheckCircle2 size={20} /></div>,
      content: <div className="hg-keys">
        <Kbd>↵</Kbd> Start in {view}
        <Kbd>Tab</Kbd> Next control
        <Kbd>⇧ Tab</Kbd> Previous control
        <Kbd>Esc</Kbd> Close setup
      </div>,
    },
  ];

  return (
    <div className="hg-setup">
      <style>{`
        .hg-setup { width:100%; display:grid; place-items:center; box-sizing:border-box; padding:10% 12.5% 8%;
          background:center / cover url(/changelog-art/alpenglow.webp); border-radius:12px; }
        .hg-setup button { font-size:11px; }
        .hg-setup label, .hg-setup input { font-size:12px; }
        .hg-setup label { color:var(--hg-color-ink); }
        .hg-setup label ~ p { font-size:10px; line-height:1.45; color:var(--hg-color-muted); }
        .hg-wreath { width:min(34cqi,300px); position:relative; aspect-ratio:2; display:grid; place-items:center; }
        .hg-seal { height:93%; aspect-ratio:1; display:grid; place-items:center; border-radius:45% 52% 48% 52%;
          background:linear-gradient(145deg,white 20%,var(--hg-color-paper) 45%,var(--hg-color-muted));
          color:var(--hg-color-night); transform:rotate(-12deg); box-shadow:inset 3px 3px 4px white; }
        .hg-seal svg { width:80%; height:80%; }
        .hg-medallion { display:grid; width:52px; aspect-ratio:1; }
        .hg-branch { position:absolute; width:20%; height:91%; left:5%; top:6%; border-left:2px solid var(--hg-color-apricot);
          border-radius:60% 0 0 55%; transform:rotate(-10deg); filter:drop-shadow(0 0 10px #ffbf322b); }
        .hg-branch + .hg-branch { left:auto; right:5%; transform:scaleX(-1) rotate(-10deg); }
        .hg-branch i { position:absolute; width:50%; height:28%; border-radius:100% 0 100% 0;
          background:linear-gradient(135deg,#fff2a9,#e4b032 65%,#996622); }
        .hg-draft { font-size:clamp(17px,2.35cqi,23px); line-height:1.4; letter-spacing:-.03em;
          min-height:3em; margin:18px 0 12px; font-weight:500; }
        .hg-shield { display:grid; place-items:center; width:min(26cqi,220px); aspect-ratio:1; margin-bottom:14px; }
        .hg-shield svg { grid-area:1/1; width:100%; height:100%; }
        .hg-shield svg:nth-child(2) { filter:drop-shadow(0 0 3px white); }
        .hg-shield svg:last-child { width:25%; height:25%; }
        .hg-shield svg:last-child rect { fill:currentColor; }
        .hg-facts { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
        .hg-facts > div, .hg-views label { background:linear-gradient(var(--hg-color-surface),color-mix(in srgb,var(--hg-color-surface),transparent 55%)); }
        .hg-facts > div { font-size:10px; padding:9px; color:var(--hg-color-muted); }
        .hg-facts svg, .hg-prefs svg { padding:6px; background:var(--hg-color-border); border-radius:7px; box-sizing:content-box; }
        .hg-setup strong { font-size:11px; display:block; color:var(--hg-color-ink); }
        .hg-prefs, .hg-views { width:100%; max-width:360px; text-align:left; }
        .hg-prefs > div { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:12px;
          padding:12px 0; color:var(--hg-color-muted); font-size:11px; border-bottom:1px solid var(--hg-color-border); }
        .hg-views { gap:6px; }
        .hg-views label { align-items:center; flex-direction:row-reverse; justify-content:space-between;
          padding:8px 12px 8px 42px; position:relative; border:1px solid transparent; border-radius:10px; }
        .hg-views label:has([data-checked]) { background:var(--hg-color-surface-hover); border-color:var(--hg-color-info); }
        .hg-views label svg { position:absolute; top:calc(50% - 8px); left:14px; }
        .hg-views label span { font-size:11px; }
        .hg-ready { position:relative; }
        .hg-ready .hg-medallion { width:72px; }
        .hg-ready > svg { position:absolute; right:0; bottom:0; fill:var(--hg-color-success); filter:drop-shadow(0 0 6px var(--hg-color-success)); }
        .hg-keys { display:grid; grid-template-columns:auto auto; align-items:center; text-align:left;
          width:fit-content; gap:10px 12px; margin:auto; color:var(--hg-color-muted); font-size:12px; }
        .hg-keys kbd { justify-self:end; }
        @media (prefers-reduced-motion:no-preference) {
          .hg-shield svg:nth-child(2) { animation:hg-trace 3s linear infinite; }
          .hg-wreath { animation:hg-unveil 1.3s cubic-bezier(.2,.8,.2,1) both; }
          .hg-setup [data-layout=left] > :first-child { animation:hg-copy 1.35s both; }
        }
        @keyframes hg-trace { to { stroke-dashoffset:-82; } }
        @keyframes hg-copy { 0%,55% { opacity:0; translate:16px; } 100% { opacity:1; translate:0; } }
        @keyframes hg-unveil { 0% { opacity:0; transform:translateX(68%) scale(.65); }
          35%,55% { transform:translateX(68%) scale(1.15); opacity:1; } 100% { transform:none; } }
        @media (max-width:900px) { .hg-setup { padding:7% 4%; } }
        @container (max-width:589px) {
          .hg-wreath { animation:none; width:55cqi; }
          .hg-setup [data-layout=left] > :first-child { animation:none; }
          .hg-setup input { font-size:16px; }
          .hg-facts > div { padding:5px; }
        }
      `}</style>
      {result ? <Card style={{ position: "relative", textAlign: "center", padding: 32 }}>
        <BorderBeam mood="excited" />
        <HeiGinMark size={44} />
        <div style={{ marginBlock: 18, fontSize: 20 }}><TypeMotion as="div" text={result} effect="burst" /></div>
        <Button onClick={() => setResult("")}>Replay setup</Button>
      </Card> : <OnboardingFlow steps={steps} onDismiss={() => setResult("Setup closed")}
        onFinish={() => setResult("Welcome to " + view + ", " + name.trim() + "!")} />}
    </div>
  );
}
