"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { Brand } from "@/components/heroes/brand";
import { ServiceLogo } from "@/components/heroes/service-logos";
import { heroesConfig, serviceLabels } from "@/lib/heroes-config";
import { cn } from "@/lib/heroes-utils";

/**
 * Airy pastel mint-sky editorial hero: floating pill navbar, centered sans + emerald italic serif
 * headline over sunlit cloud photography, partner row, and a rounded founder video player showcase.
 */
export function HeroBrokerage({ className }: { className?: string }) {
  const { brokerage, cta } = heroesConfig;
  const [playing, setPlaying] = React.useState(false);

  return (
    <div
      className={cn("relative min-h-screen overflow-hidden font-sans text-[#1f1f1f]", className)}
      style={{
        backgroundImage: brokerage.skyImage
          ? `url(${brokerage.skyImage})`
          : "linear-gradient(180deg, #cfece3 0%, #e4f5ee 48%, #f4fbf8 100%)",
        backgroundSize: "cover",
        backgroundPosition: "center top",
      }}
    >
      {/* Delicate pastel mint veil so dark HeiGin typography stays above AA contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#d6f0e7]/75 via-[#e6f6f0]/55 to-[#eef9f5]/85"
      />

      <div className="relative z-10 mx-auto max-w-[1060px] px-5 pb-16 pt-6 md:px-8">
        {/* Floating white pill navbar */}
        <header className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-4 rounded-full border border-white/80 bg-white/90 px-4 pl-5 shadow-[0_12px_32px_-16px_rgb(15_80_55/0.18)] backdrop-blur-md">
          <Brand size={18} className="text-[14.5px] text-[#1f1f1f]" />
          <nav aria-label="Main" className="hidden items-center gap-6 text-[13px] font-medium text-[#52525b] md:flex">
            {brokerage.nav.map((link) => (
              <a key={link.href} href={link.href} className="transition-colors hover:text-[#1f1f1f]">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={cta.signIn.href}
              className="hidden text-[13px] font-medium text-[#404040] transition-colors hover:text-[#1f1f1f] sm:inline"
            >
              {brokerage.signInLabel}
            </a>
            <a
              href={cta.primary.href}
              className="inline-flex h-9 items-center rounded-full bg-[#0f9d58] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#0c854a]"
            >
              {brokerage.navCtaLabel}
            </a>
          </div>
        </header>

        {/* Centered editorial headline stack */}
        <main className="mx-auto max-w-[760px] pt-14 text-center md:pt-16">
          <p className="mb-5 inline-flex items-center rounded-full border border-[#0f9d58]/20 bg-white/80 px-3.5 py-1 text-[12px] font-medium text-[#0c7a44] backdrop-blur-sm">
            {brokerage.badge}
          </p>

          <h1 className="m-0 whitespace-pre-line text-[clamp(38px,5.2vw,62px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#141f1a] hero-rise">
            {brokerage.titleLead}
            <span className="hero-editorial-italic text-[#0f9d58]">{brokerage.titleAccent}</span>
          </h1>

          <p className="mx-auto mt-5 max-w-[540px] text-[15px] leading-[1.6] text-[#3f524a] hero-rise [animation-delay:80ms]">
            {brokerage.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 hero-rise [animation-delay:140ms]">
            <a
              href={cta.primary.href}
              className="hero-pill bg-[#0f9d58] text-white shadow-[0_8px_22px_-8px_rgb(15_157_88/0.6)] hover:bg-[#0c854a]"
            >
              {brokerage.primaryCta}
            </a>
            <a
              href={cta.secondary.href}
              className="hero-pill border border-white/90 bg-white/85 text-[#141f1a] backdrop-blur-sm hover:bg-white"
            >
              {brokerage.secondaryCta}
            </a>
          </div>

          {/* Partner strip */}
          <div className="mt-10">
            <p className="m-0 text-[12px] font-medium text-[#4d6359]">{brokerage.partnersHeading}</p>
            <ul className="mt-3.5 flex flex-wrap items-center justify-center gap-7">
              {brokerage.partners.map((p) => {
                const isWordmark = p === "stripe" || p === "hubspot" || p === "salesforce" || p === "aws";
                return (
                  <li key={p} className="inline-flex items-center gap-1.5 opacity-65 grayscale transition hover:opacity-100 hover:grayscale-0">
                    <ServiceLogo
                      name={p}
                      size={isWordmark ? 20 : 17}
                      title={isWordmark ? serviceLabels[p] : undefined}
                    />
                    {!isWordmark && <span className="text-[12.5px] font-medium text-[#2c3e36]">{serviceLabels[p]}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </main>

        {/* Founder talking-head video showcase with soft mint border glow */}
        <section
          aria-label="Founder story video"
          className="mx-auto mt-10 max-w-[820px] rounded-[calc(var(--hg-radius-xl)+6px)] border-4 border-[#9ce2c6]/60 bg-[#0b1f1c] p-0 shadow-[0_28px_70px_-28px_rgb(8_48_35/0.45)]"
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-[var(--hg-radius-xl)] bg-[#0b1f1c]">
            {brokerage.videoImage ? (
              <img
                src={brokerage.videoImage}
                alt="Founder speaking in a warmly lit studio"
                className="size-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="size-full bg-[radial-gradient(60%_70%_at_30%_30%,#19473e,#091714)]"
              />
            )}

            {/* Subtle top-left partner tag */}
            <span className="absolute left-4 top-4 rounded-[var(--hg-radius-md)] bg-black/45 px-2.5 py-1 text-[11.5px] font-medium text-white/90 backdrop-blur-md">
              {brokerage.videoBadge}
            </span>

            {/* Translucent circular play/pause button */}
            <button
              type="button"
              aria-pressed={playing}
              aria-label={playing ? "Pause founder story" : "Play founder story"}
              onClick={() => setPlaying((v) => !v)}
              className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/25 text-white shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {playing ? (
                <Pause size={22} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={22} fill="currentColor" className="translate-x-0.5" aria-hidden="true" />
              )}
            </button>

            {/* Caption strip shown when playing */}
            {playing && (
              <div
                role="status"
                className="absolute inset-x-4 bottom-4 rounded-[var(--hg-radius-lg)] border border-white/15 bg-black/70 px-4 py-2.5 text-left text-[13px] text-white backdrop-blur-md"
              >
                {brokerage.videoCaption}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
