"use client";

import { SportBrandSystem } from "./sport-brand";
import { SportClosing } from "./sport-closing";
import { SportHero } from "./sport-hero";
import { SportSplits } from "./sport-splits";

/** The whole sports-app landing page: hero, feature splits, the brand system and the orange close. */
export function SportPage() {
  return (
    <main className="sp-page">
      <SportHero />
      <SportSplits />
      <SportBrandSystem />
      <SportClosing />
    </main>
  );
}
