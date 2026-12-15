import { createContext, useContext, useState, type ReactNode } from "react";
import { Check, ChevronDown, Download, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button, Dialog, DialogContent, DialogTrigger, Tabs, Tab, TabsList, TabsPanel } from "@heigin/ui";
import { CopyButton } from "../components/CopyButton";
import { brandCSS, fonts, fontPackage, initialBrand, isColor, type Brand } from "./brand";
import { foundations } from "./library";

const BrandContext = createContext<{ brand: Brand; change: (next: Brand) => void } | null>(null);
const key = "hg-brand-v1";

function readBrand(): Brand {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (typeof saved?.color === "string" && isColor(saved.color) && fonts.includes(saved.font)) return saved;
  } catch { /* Private browsing may disable storage. */ }
  return initialBrand;
}

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState(readBrand);
  function change(next: Brand) {
    setBrand(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep using in-memory settings. */ }
  }
  return <BrandContext.Provider value={{ brand, change }}>
    <style>{brandCSS(brand, false)}</style>
    {children}
  </BrandContext.Provider>;
}

const swatches = [
  ["Ink", initialBrand.color], ["Blue", "#2662F5"], ["Violet", "#8045ED"], ["Pink", "#E43B88"],
  ["Red", "#F34445"], ["Orange", "#FF7A1A"], ["Green", "#12AF73"],
] as const;

function ExportSystem({ brand }: { brand: Brand }) {
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  const css = brandCSS(brand);
  const font = fontPackage(brand);
  const command = `npm install @heigin/ui ${font}`;
  const imports = `import "@heigin/ui/styles.css";\nimport "${font}";\nimport "./heigin-theme.css";`;
  async function download() {
    setStatus("busy");
    try {
      (await import("./export")).downloadSystem(brand);
      setStatus("idle");
    } catch { setStatus("error"); }
  }
  return <Dialog>
    <DialogTrigger render={<Button fullWidth className="studio-export" leadingIcon={<Download />} />}>
      Export design system
    </DialogTrigger>
    <DialogContent title="Export design system" description={brand.font + " · " + brand.color + " · " + foundations.length + " primitives"} className="studio-dialog">
      <Tabs defaultValue="zip">
        <TabsList aria-label="Export format">
          <Tab value="zip">Source ZIP</Tab><Tab value="cli">CLI</Tab><Tab value="css">Theme CSS</Tab>
        </TabsList>
        <TabsPanel value="zip">
          <p>React and TypeScript source, CSS Modules, theme tokens and setup instructions. Includes buttons, tabs and both sidebars.</p>
          <Button leadingIcon={<Download />} onClick={download} loading={status === "busy"}>Download ZIP</Button>
          {status === "error" && <p role="alert">Couldn’t create the ZIP. Reload and try again.</p>}
        </TabsPanel>
        <TabsPanel value="cli">
          <p>Install the library and your selected typeface in a React project.</p>
          <pre>{command}</pre><CopyButton text={command} label="Copy command" />
          <p>Save <a download="heigin-theme.css" href={"data:text/css;charset=utf-8," + encodeURIComponent(css)}>heigin-theme.css</a> next to your app entry and import the styles in this order.</p>
          <pre>{imports}</pre><CopyButton text={imports} label="Copy imports" />
        </TabsPanel>
        <TabsPanel value="css">
          <p>Load after HeiGin styles and import {font} in your project.</p>
          <pre>{css}</pre><CopyButton text={css} label="Copy theme" />
        </TabsPanel>
      </Tabs>
      <small>Preview for internal use under the current HeiGin license.</small>
    </DialogContent>
  </Dialog>;
}

export function Customizer() {
  const { brand, change } = useContext(BrandContext)!;
  const [draft, setDraft] = useState(brand.color);
  function setColor(color: string) {
    const hex = color.toUpperCase();
    setDraft(hex);
    if (isColor(hex)) change({ ...brand, color: hex });
  }
  return <section className="studio-panel" aria-label="Customize your design system">
    <div className="studio-row studio-title">
      <SlidersHorizontal size={17} /> Customize
      <button className="studio-reset" type="button" aria-label="Reset to defaults" title="Reset to defaults"
        onClick={() => { change(initialBrand); setDraft(initialBrand.color); }}><RotateCcw size={15} /></button>
    </div>
    <div className="studio-row">
      <label htmlFor="studio-hex">Primary color</label>
      <input aria-label="Primary color hex" id="studio-hex" spellCheck={false} value={draft}
        onFocus={e => e.currentTarget.select()} maxLength={7} aria-invalid={!isColor(draft)}
        onChange={e => setColor(e.target.value.replace(/^#?/, "#"))}
        onBlur={() => setDraft(brand.color)}
        onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
    </div>
    <div className="studio-swatches">
      {swatches.map(([name, color]) =>
        <button type="button" key={color} aria-pressed={brand.color === color} aria-label={name} title={name}
          style={{ backgroundColor: color }} onClick={() => setColor(color)}>
          {brand.color === color && <Check size={15} strokeWidth={2.5} />}
        </button>)}
      <label className="studio-spectrum" title="Custom color">
        <input type="color" value={brand.color} onChange={e => setColor(e.target.value)} aria-label="Custom color" />
      </label>
    </div>
    <label htmlFor="studio-font">Typography</label>
    <div className="studio-font">
      <span aria-hidden="true">Aa</span>
      <select id="studio-font" value={brand.font} onChange={e => change({ ...brand, font: e.target.value as Brand["font"] })}>
        {fonts.map(font => <option key={font} value={font} style={{ fontFamily: font + " Variable" }}>{font}</option>)}
      </select>
      <ChevronDown size={15} />
    </div>
    <ExportSystem brand={brand} />
  </section>;
}
