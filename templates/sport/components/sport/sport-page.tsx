"use client";

import { SportBrandSystem } from "./sport-brand";
import { SportClosing } from "./sport-closing";
import { SportHero, SportPinnedNav } from "./sport-hero";
import { SportSplits } from "./sport-splits";

/** The whole sports-app landing page: hero, feature splits, the brand system and the orange close. */
export function SportPage() {
  return (
    <main className="sp-page">
      <SportPinnedNav />
      <SportHero nav={false} />
      <SportSplits />
      <SportBrandSystem />
      <SportClosing />
    </main>
  );
}
