"use client";

import { PlayfulBrandSystem } from "./playful-brand";
import { PlayfulClosing } from "./playful-closing";
import { PlayfulHero, PlayfulPinnedNav } from "./playful-hero";
import { PlayfulSplits } from "./playful-splits";

/** The whole playfuls-app landing page: hero, feature splits, the brand system and the orange close. */
export function PlayfulPage() {
  return (
    <main className="sp-page">
      <PlayfulPinnedNav />
      <PlayfulHero nav={false} />
      <PlayfulSplits />
      <PlayfulBrandSystem />
      <PlayfulClosing />
    </main>
  );
}
