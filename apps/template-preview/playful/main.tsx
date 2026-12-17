import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { PlayfulBrandSystem } from "@/components/playful/playful-brand";
import { PlayfulClosing } from "@/components/playful/playful-closing";
import { PlayfulHero } from "@/components/playful/playful-hero";
import { PlayfulPage } from "@/components/playful/playful-page";
import { PlayfulSplits } from "@/components/playful/playful-splits";
import { playfulConfig } from "@/lib/playful-config";
import "./playful.css";

// The preview shows portraits. They are set here, not in the template's config, so the download
// ships with no photos of its own (Pexels stock models, see public/people/NOTICE.txt).
const photo = (n: number) => `${import.meta.env.BASE_URL}people/crew-0${n}.webp`;
playfulConfig.profile.photo = photo(3);
playfulConfig.group.people.forEach((p, i) => (p.photo = photo([1, 2, 4, 5, 6, 7][i]!)));
playfulConfig.closing.crew = [1, 2, 4, 3, 6, 8].map(photo);

// ?name=<word> tries the wordmark with another name.
const params = new URLSearchParams(window.location.search);
playfulConfig.brand.name = params.get("name") ?? playfulConfig.brand.name;

// ?section=<name> (a key below) renders that piece; no parameter renders the whole page.
const SECTIONS: Record<string, () => ReactElement> = {
  page: () => <PlayfulPage />,
  hero: () => <PlayfulHero />,
  splits: () => <PlayfulSplits />,
  brand: () => <PlayfulBrandSystem />,
  closing: () => <PlayfulClosing />,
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
