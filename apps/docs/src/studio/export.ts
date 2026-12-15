import { strToU8, zipSync } from "fflate";
import license from "../../../../packages/ui/LICENSE?raw";
import { getManifest, getSource, tokensCss } from "../lib/source";
import { brandCSS, fontPackage, type Brand } from "./brand";
import { foundations } from "./library";

export function downloadSystem(brand: Brand) {
  const files: Record<string, Uint8Array> = {};
  const packages: Record<string, string> = { [fontPackage(brand)]: "^5" };
  const entries: string[] = [];
  for (const doc of foundations) {
    const manifest = getManifest(doc.manifest);
    if (!manifest) throw new Error("Missing " + doc.title);
    for (const path of manifest.files) {
      const source = getSource(path);
      if (!source) throw new Error("Missing " + path);
      files[path.replace(/^packages\/ui\/src\//, "")] = strToU8(source);
    }
    Object.assign(packages, manifest.npmDependencies);
    entries.push('export * from "./' + manifest.entry.replace(/\.tsx?$/, "") + '";');
  }
  delete packages.react;
  delete packages["react-dom"];
  files["index.ts"] = strToU8(entries.join("\n") + "\n");
  files["theme.css"] = strToU8(tokensCss + "\n" + brandCSS(brand));
  files["env.d.ts"] = strToU8(getSource("env.d.ts")!);
  files["LICENSE"] = strToU8(license);
  files["package.json"] = strToU8(JSON.stringify({
    name: "heigin-system", private: true, type: "module", main: "index.ts",
    dependencies: packages, peerDependencies: { react: ">=18.2", "react-dom": ">=18.2" },
  }, null, 2));
  files["README.md"] = strToU8(`# HeiGin UI · ${brand.font} · ${brand.color}

Copy this folder into src/heigin in a React project with TypeScript and CSS Modules.
From the project root, run:

    npm install ${Object.entries(packages).map(([name, range]) => name + "@" + range).join(" ")}

From src/App.tsx, import the theme once and use the components:

    import "${fontPackage(brand)}";
    import "./heigin/theme.css";
    import { Button } from "./heigin";

    export default function App() {
      return <Button>Save changes</Button>;
    }

See index.ts for all entry points and LICENSE for the terms of use.
`);
  const href = URL.createObjectURL(new Blob([new Uint8Array(zipSync(files))], { type: "application/zip" }));
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = "heigin-system.zip";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 30000);
}
