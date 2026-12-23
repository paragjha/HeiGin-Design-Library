import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HeroArchive } from "@/components/heroes/hero-archive";
import { HeroCode } from "@/components/heroes/hero-code";
import { HeroFinance } from "@/components/heroes/hero-finance";
import { HeroMeadow } from "@/components/heroes/hero-meadow";
import { HeroTracer } from "@/components/heroes/hero-tracer";
import { HeroVoice } from "@/components/heroes/hero-voice";
import { HeroWall } from "@/components/heroes/hero-wall";
import { HeroWorkflow } from "@/components/heroes/hero-workflow";
import { heroesConfig } from "@/lib/heroes-config";
import "./heroes.css";

// The preview shows real photography. Paths are injected here rather than in the shipped config
// so downloaded templates fall back cleanly to gradients until buyers plug in their own imagery.
const cover = (file: string) => `${import.meta.env.BASE_URL}covers/${file}`;
heroesConfig.wall.covers = ["ember.webp", "meadow.webp", "aurora.webp", "chair.webp"].map(cover);
heroesConfig.finance.image = cover("twilight-ridge.jpg");
heroesConfig.workflow.image = cover("hills.webp");
heroesConfig.code.portrait = `${import.meta.env.BASE_URL}people/portrait.webp`;

// ?section=wall | archive | tracer | finance | workflow | voice | code | meadow | golden | shirt | robe renders that hero.
const HEROES = {
  wall: HeroWall,
  archive: HeroArchive,
  tracer: HeroTracer,
  finance: HeroFinance,
  workflow: HeroWorkflow,
  voice: HeroVoice,
  code: HeroCode,
  meadow: HeroMeadow,
  golden: () => <HeroMeadow scene="golden" />,
  shirt: () => <HeroMeadow scene="shirt" />,
  robe: () => <HeroMeadow scene="robe" />,
};

function Preview() {
  const section = new URLSearchParams(window.location.search).get("section") as keyof typeof HEROES | null;
  const Hero = (section && HEROES[section]) || HeroWall;
  return <Hero />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);
