import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@heigin/ui/styles.css";
import "@heigin/ui/base.css";
import "./docs-theme.css";
import "./docs.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/source-serif-4";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./studio/studio.css";
import { BrandProvider } from "./studio/Customizer";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrandProvider><App /></BrandProvider>
  </StrictMode>,
);
