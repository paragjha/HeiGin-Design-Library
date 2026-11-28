import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { LaunchAgentsPage } from "@/components/launch/launch-agents-page";
import { LaunchCareers } from "@/components/launch/launch-careers";
import { LaunchPlatformPage } from "@/components/launch/launch-platform-page";
import { LaunchChangelog } from "@/components/launch/launch-changelog";
import { LaunchCta } from "@/components/launch/launch-cta";
import { LaunchHero } from "@/components/launch/launch-hero";
import { LaunchPricing } from "@/components/launch/launch-pricing";
import { LaunchRoutingPage } from "@/components/launch/launch-routing-page";
import { LaunchWaitlist } from "@/components/launch/launch-waitlist";
import { launchConfig } from "@/lib/launch-config";
import "./launch.css";

// The preview shows photos. They are set here, not in the template's config, so the download
// ships with no artwork of its own.
const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`;
launchConfig.waitlist.tiles = ["coupe", "ribbed-ember", "hills", "desk-field", "wave-grain", "ribbed-magenta"].map(img);
launchConfig.hero.image = img("hills");
launchConfig.cta.image = img("desk-field");
const backdrops = ["ribbed-ember", "wave-grain", "coupe", "ribbed-magenta"];
let b = 0;
for (const entry of launchConfig.changelog.entries) {
  for (const figure of [entry.figure, ...(entry.sections ?? []).map((s) => s.figure)]) {
    if (figure) figure.image = img(backdrops[b++ % backdrops.length]!);
  }
}

// The pricing pile: Microsoft Fluent Emoji 3D icons (MIT, see public/icons/LICENSE.txt), in the order of pricing.icons.
const ICONS = [
  ...["speech-balloon", "envelope", "telephone-receiver", "calendar", "bell", "file-folder", "light-bulb", "bar-chart", "rocket"],
  ...["robot", "high-voltage", "gear"], // unlimited agent runs
  ...["mobile-phone", "megaphone", "incoming-envelope"], // WhatsApp and phone channels
  ...["busts-in-silhouette", "trophy", "glowing-star"], // more workspace members
];
launchConfig.pricing.icons.forEach((icon, i) => (icon.src = `${import.meta.env.BASE_URL}icons/${ICONS[i]}.webp`));

launchConfig.careers.banner!.image = img("coupe");
// Crew portraits: greyscale Pexels stock photos, in the order the people are listed (see public/crew/NOTICE.txt).
launchConfig.careers.crew.groups
  .flatMap((g) => g.people)
  .forEach((p, i) => (p.photo = `${import.meta.env.BASE_URL}crew/crew-${String(i + 1).padStart(2, "0")}.webp`));
launchConfig.careers.values.items.forEach((v, i) => (v.image = img(["desk-field", "hills", "wave-grain"][i % 3]!)));
launchConfig.agentsPage.hero.image = img("hills");
launchConfig.agentsPage.features.forEach((f, i) => (f.image = img(["desk-field", "ribbed-magenta", "hills", "coupe"][i % 4]!)));

// The waitlist form pretends to send for a moment, so the preview shows its pending state.
const join = () => new Promise<void>((resolve) => setTimeout(resolve, 700));

// ?section=<name> (a key below) renders that piece; no parameter renders all of them.
const SECTIONS: Record<string, () => ReactElement> = {
  waitlist: () => <LaunchWaitlist onJoin={join} />,
  changelog: () => <LaunchChangelog />,
  cta: () => <LaunchCta />,
  hero: () => <LaunchHero />,
  careers: () => <LaunchCareers />,
  pricing: () => <LaunchPricing />,
  agents: () => <LaunchAgentsPage />,
  platform: () => <LaunchPlatformPage />,
  routing: () => <LaunchRoutingPage />,
};

function Preview() {
  const section = new URLSearchParams(window.location.search).get("section");
  const One = section ? SECTIONS[section] : undefined;
  if (One) return <One />;
  return (
    <>
      <LaunchHero />
      <LaunchWaitlist onJoin={join} />
      <LaunchChangelog />
      <LaunchPricing />
      <LaunchCareers />
      <LaunchAgentsPage />
      <LaunchPlatformPage />
      <LaunchRoutingPage />
      <LaunchCta />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);
