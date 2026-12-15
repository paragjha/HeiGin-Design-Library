import { useState } from "react";
import { Bell, Check, LayoutGrid, Settings, Users, ArrowUpRight, Plus } from "lucide-react";
import { Button, Checkbox, Input, Field, SidebarNav, Tab, Tabs, TabsList, TabsPanel, Switch, Badge } from "@heigin/ui";
import { PageMeta } from "../components/PageMeta";
import { Customizer } from "./Customizer";
import { docPath, foundations } from "./library";

const pages = [
  { label: "Projects", icon: <LayoutGrid size={16} />, href: "#projects" },
  { label: "Members", icon: <Users size={16} />, href: "#members" },
  { label: "Settings", icon: <Settings size={16} />, href: "#settings" },
];

function Workspace() {
  const [page, setPage] = useState("#projects");
  const [name, setName] = useState("Fieldwork");
  const [saved, setSaved] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [projects, setProjects] = useState(["Website redesign", "Mobile checkout", "Product launch"]);
  const [archived, setArchived] = useState(["Brand guidelines"]);
  const [tab, setTab] = useState("active");
  const active = tab === "active";
  return <div className="workspace">
    <div className="workspace-side">
      <strong><span>{name.trim()[0] || "F"}</span>{name || "Workspace"}</strong>
      <SidebarNav label="Sample workspace" groups={[{ items: pages }]} currentHref={page}
        renderLink={props => <a {...props} onClick={e => { e.preventDefault(); setPage(props.href); }} />} />
    </div>
    <div className="workspace-view">
      <div className="studio-row">
        <h2>{pages.find(p => p.href === page)?.label}</h2>
        {page === "#projects" && <Button leadingIcon={<Plus />} onClick={() => setAdding(!adding)}>{adding ? "Cancel" : "New project"}</Button>}
      </div>
      {page === "#projects" && <>
        {adding && <form onSubmit={e => {
          e.preventDefault();
          if (!draft.trim()) return;
          setProjects([draft.trim(), ...projects]); setAdding(false); setDraft(""); setTab("active");
        }}>
          <Input aria-label="Project name" placeholder="Project name" value={draft} onChange={e => setDraft(e.target.value)} />
          <Button type="submit" disabled={!draft.trim()}>Create</Button>
        </form>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList variant="underline" aria-label="Project status">
            <Tab value="active" count={projects.length}>Active</Tab>
            <Tab value="archived" count={archived.length}>Archived</Tab>
          </TabsList>
          <TabsPanel value={tab}>
            {(active ? projects : archived).map((project, index) => <div className="studio-row workspace-item" key={index}>
              <Checkbox checked={!active} label={project} onCheckedChange={() => {
                const rest = (active ? projects : archived).filter((_, i) => i !== index);
                setArchived(active ? [...archived, project] : rest);
                setProjects(active ? rest : [...projects, project]);
              }} />
              <Badge tone={active ? "success" : "outline"} dot>{active ? "Active" : "Archived"}</Badge>
            </div>)}
            {!(active ? projects : archived).length && <p>No {tab} projects</p>}
          </TabsPanel>
        </Tabs>
      </>}
      {page === "#members" && ["Parag Jha", "Noor Ali", "Dev Kumar"].map((member, i) =>
        <div key={member} className="studio-row workspace-item">{member}<Badge>{i ? "Editor" : "Owner"}</Badge></div>)}
      {page === "#settings" && <div className="workspace-form" onChange={() => setSaved(false)}>
        <Field label="Workspace name"><Input maxLength={22} value={name} onChange={e => setName(e.target.value)} /></Field>
        <Switch label="Email notifications" defaultChecked onCheckedChange={() => setSaved(false)} />
        <Button disabled={!name.trim()} leadingIcon={saved ? <Check /> : <Bell />} onClick={() => setSaved(true)}>{saved ? "Saved" : "Save changes"}</Button>
      </div>}
    </div>
  </div>;
}

export default function SystemPage() {
  return <article className="system-page">
    <PageMeta title="Design System" description="Preview and export your HeiGin React design system." />
    <h1>Design system</h1>
    <p>Try your color and typeface in a live workspace. Your choices follow you across the library.</p>
    <div className="system-studio">
      <Customizer />
      <Workspace />
    </div>
    <h2>Included primitives <span>{foundations.length}</span></h2>
    <div className="system-list">{foundations.map(d => <a key={d.slug} href={docPath(d)}>{d.title}<ArrowUpRight size={15} /></a>)}</div>
  </article>;
}
