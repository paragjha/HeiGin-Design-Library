import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { SportBrandSystem } from "@/components/sport/sport-brand";
import { SportClosing } from "@/components/sport/sport-closing";
import { SportHero } from "@/components/sport/sport-hero";
import { SportPage } from "@/components/sport/sport-page";
import { SportSplits } from "@/components/sport/sport-splits";
import { sportConfig } from "@/lib/sport-config";
import "./sport.css";

// The preview shows portraits. They are set here, not in the template's config, so the download
// ships with no photos of its own (Pexels stock models, see public/people/NOTICE.txt).
const photo = (n: number) => `${import.meta.env.BASE_URL}people/crew-0${n}.webp`;
sportConfig.profile.photo = photo(3);
sportConfig.group.people.forEach((p, i) => (p.photo = photo([1, 2, 4, 5, 6, 7][i]!)));
sportConfig.closing.players = [1, 2, 4, 3, 6, 8].map(photo);

// ?name=<word> tries the wordmark with another name.
const params = new URLSearchParams(window.location.search);
sportConfig.brand.name = params.get("name") ?? sportConfig.brand.name;

// ?section=<name> (a key below) renders that piece; no parameter renders the whole page.
const SECTIONS: Record<string, () => ReactElement> = {
  page: () => <SportPage />,
  hero: () => <SportHero />,
  splits: () => <SportSplits />,
  brand: () => <SportBrandSystem />,
  closing: () => <SportClosing />,
};

function Preview() {
  const One = SECTIONS[params.get("section") ?? "page"] ?? SECTIONS.page!;
  return <One />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);
