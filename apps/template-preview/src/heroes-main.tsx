import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HeroArchive } from "@/components/heroes/hero-archive";
import { HeroBrokerage } from "@/components/heroes/hero-brokerage";
import { HeroFinance } from "@/components/heroes/hero-finance";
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
heroesConfig.brokerage.skyImage = cover("mint-clouds.jpg");
heroesConfig.brokerage.videoImage = cover("founder-studio.jpg");
heroesConfig.voice.image = cover("alpine-peaks.jpg");

// ?section=wall | archive | tracer | finance | workflow | brokerage | voice renders that hero.
const HEROES = {
  wall: HeroWall,
  archive: HeroArchive,
  tracer: HeroTracer,
  finance: HeroFinance,
  workflow: HeroWorkflow,
  brokerage: HeroBrokerage,
  voice: HeroVoice,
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
