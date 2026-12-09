"use client";

import * as React from "react";
import { ChevronRight, Globe, Newspaper, Sparkles } from "lucide-react";
import { Brand } from "@/components/heroes/brand";
import { ServiceLogo } from "@/components/heroes/service-logos";
import { heroesConfig, serviceLabels } from "@/lib/heroes-config";
import { cn } from "@/lib/heroes-utils";

/**
 * Light asymmetric AI finance & revenue intelligence hero: a two-column split header over a rounded
 * browser frame backed by twilight mountain photography and a dark frosted glassmorphic Q&A card.
 * Consistent with HeiGin typography (`Inter`) and radius tokens.
 */
export function HeroFinance({ className }: { className?: string }) {
  const { finance, cta } = heroesConfig;
  const [promptIndex, setPromptIndex] = React.useState(0);
  const current = finance.prompts[promptIndex] ?? finance.prompts[0]!;

  const cyclePrompt = () => setPromptIndex((i) => (i + 1) % finance.prompts.length);

  return (
    <div className={cn("min-h-screen bg-[#f7f7f8] font-sans text-[#1f1f1f]", className)}>
      {/* Subtle outer Swiss vertical guide rails */}
      <div className="mx-auto min-h-screen w-[min(1200px,calc(100%-32px))] border-x border-[#e7e7ea] bg-[#fcfcfc]">
        <header className="flex h-16 items-center justify-between border-b border-[#ebebeb] px-6 md:px-10">
          <div className="flex items-center gap-8">
            <Brand size={18} className="text-[15px] text-[#1f1f1f]" />
            <nav aria-label="Main" className="hidden items-center gap-6 text-[13.5px] text-[#5c5c5c] md:flex">
              {finance.nav.map((link) => (
                <a key={link.href} href={link.href} className="transition-colors hover:text-[#1f1f1f]">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
          <a
            href={cta.signIn.href}
            className="inline-flex h-8 items-center rounded-full border border-[#dcdcdc] bg-white px-4 text-[13px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f2f2f2]"
          >
            {finance.signInLabel}
          </a>
        </header>

        <main className="px-6 pb-16 pt-12 md:px-10 md:pt-16">
          {/* Asymmetric two-column split */}
          <div className="grid items-start gap-8 md:grid-cols-[1.15fr_0.85fr] md:gap-12">
            <h1 className="m-0 whitespace-pre-line text-[clamp(36px,4.6vw,58px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#1f1f1f] hero-rise">
              {finance.title}
            </h1>

            <div className="flex flex-col items-start gap-5 md:pt-1 hero-rise [animation-delay:80ms]">
              <p className="m-0 max-w-[440px] text-[15px] leading-[1.6] text-[#5c5c5c]">{finance.subtitle}</p>
              <a
                href={cta.primary.href}
                className="hero-pill bg-[#1f1f1f] text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] hover:bg-[#3a3a3a]"
              >
                {finance.ctaLabel}
              </a>
              <ul
                aria-label="Featured integrations"
                className="mt-1 flex flex-wrap items-center gap-6 text-[#737373]"
              >
                {finance.partners.map((p) => {
                  const isWordmark = p === "stripe" || p === "hubspot" || p === "salesforce" || p === "aws";
                  return (
                    <li key={p} className="inline-flex items-center gap-1.5 opacity-65 grayscale transition hover:opacity-100 hover:grayscale-0">
                      <ServiceLogo
                        name={p}
                        size={p === "salesforce" ? 24 : isWordmark ? 20 : 17}
                        title={isWordmark ? serviceLabels[p] : undefined}
                      />
                      {!isWordmark && <span className="text-[12.5px] font-medium text-[#5c5c5c]">{serviceLabels[p]}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Rounded browser showcase over twilight mountain ridge photography */}
          <section
            aria-label="AI finance workspace preview"
            className="mt-12 overflow-hidden rounded-[var(--hg-radius-xl)] border border-[#dcdcdc] bg-[#13173a] shadow-[0_28px_70px_-32px_rgb(15_15_28/0.55)]"
          >
            {/* Browser chrome */}
            <div className="relative flex h-11 items-center justify-center border-b border-white/10 bg-[#1a2048]/85 px-4 backdrop-blur-md">
              <div className="absolute left-4 flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-white/25" />
                <span className="size-2.5 rounded-full bg-white/25" />
                <span className="size-2.5 rounded-full bg-white/25" />
              </div>
              <span className="inline-flex h-6 min-w-[200px] items-center justify-center rounded-full border border-white/12 bg-white/10 px-4 text-[11.5px] font-medium text-white/80">
                {finance.urlBar}
              </span>
            </div>

            {/* Twilight landscape backdrop + frosted Q&A card */}
            <div
              className="relative grid min-h-[420px] place-items-center px-5 py-12 md:min-h-[470px] md:px-10"
              style={{
                backgroundImage: finance.image
                  ? `url(${finance.image})`
                  : "linear-gradient(180deg, #161b52 0%, #7d257c 48%, #f06529 76%, #0b1812 100%)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0e2a]/20 via-transparent to-[#070d0a]/45"
              />

              <div className="relative z-10 w-full max-w-[540px] rounded-[var(--hg-radius-xl)] border border-white/20 bg-[#181624]/65 p-5 text-white shadow-[0_24px_60px_-20px_rgb(0_0_0/0.65)] backdrop-blur-xl md:p-6">
                {/* Floating circular spark badge */}
                <span
                  aria-hidden="true"
                  className="absolute -left-3.5 top-5 grid size-7 place-items-center rounded-full border border-white/25 bg-[#7c3aed] text-white shadow-lg"
                >
                  <Sparkles size={13} />
                </span>

                <p className="m-0 text-[15px] font-medium leading-[1.45] text-white">
                  Q. {current.question}
                </p>

                <p className="mt-2.5 flex items-center gap-1.5 text-[12px] text-white/70">
                  <Sparkles size={11} className="text-amber-300" aria-hidden="true" />
                  {current.analyzed}
                </p>

                <p className="mt-3.5 text-[13.5px] leading-[1.6] text-white/90">{current.answer}</p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-[var(--hg-radius-lg)] border border-white/12 bg-black/25 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {current.chips.map((chip, idx) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-[var(--hg-radius-md)] bg-white/10 px-2.5 py-1 text-[11.5px] text-white/85"
                      >
                        {idx === 0 ? <Globe size={11} aria-hidden="true" /> : <Newspaper size={11} aria-hidden="true" />}
                        {chip}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={cyclePrompt}
                    aria-label="Try next sample question"
                    className="inline-flex h-7 items-center gap-1 rounded-[var(--hg-radius-md)] border border-white/15 bg-white/10 px-2.5 text-[12px] font-medium text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Next <ChevronRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
