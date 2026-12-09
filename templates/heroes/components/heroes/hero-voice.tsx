"use client";

import * as React from "react";
import { ChevronDown, Play, Square } from "lucide-react";
import { HeiGinMark } from "@heigin/ui";
import { ServiceLogo } from "@/components/heroes/service-logos";
import { heroesConfig, serviceLabels } from "@/lib/heroes-config";
import { cn } from "@/lib/heroes-utils";

/**
 * Architectural sharp-cornered (`0px` radius) Swiss-grid voice agent hero: every control, badge,
 * console panel, play trigger and trust grid cell preserves crisp `0px` square geometry, paired
 * with sunlit snow-capped alpine mountain photography and HeiGin Inter typography.
 */
export function HeroVoice({ className }: { className?: string }) {
  const { voice, brand, cta } = heroesConfig;
  const [presetIdx, setPresetIdx] = React.useState(0);
  const [voiceIdx, setVoiceIdx] = React.useState(0);
  const [speaking, setSpeaking] = React.useState(false);

  const currentPreset = voice.presets[presetIdx] ?? voice.presets[0]!;
  const currentVoice = voice.voices[voiceIdx] ?? voice.voices[0]!;

  return (
    <div className={cn("min-h-screen bg-[#f4f5f7] font-sans text-[#111317]", className)}>
      {/* Strict Swiss vertical framing grid — 0px corner radius everywhere */}
      <div className="mx-auto min-h-screen w-[min(1160px,calc(100%-32px))] border-x border-[#e2e5ea] bg-white">
        {/* Sharp full-width architectural top bar */}
        <header className="flex h-16 items-center justify-between border-b border-[#e2e5ea] px-6 md:px-10">
          <a
            href={brand.href}
            className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[#111317]"
          >
            <HeiGinMark size={18} />
            <span className="lowercase">{brand.name}</span>
          </a>

          <nav aria-label="Main" className="hidden items-center gap-7 text-[13.5px] text-[#525866] md:flex">
            {voice.nav.map((link) => (
              <a key={link.href} href={link.href} className="transition-colors hover:text-[#111317]">
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href={cta.signIn.href}
            className="inline-flex h-9 items-center rounded-none border border-[#d6dae0] bg-[#f4f5f7] px-5 text-[13px] font-medium text-[#111317] transition-colors hover:bg-[#e8eaee]"
          >
            {voice.loginLabel}
          </a>
        </header>

        {/* Hero stage over crisp sunlit alpine snow-peak photography */}
        <main className="relative overflow-hidden border-b border-[#e2e5ea]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-[30%]"
            style={{
              backgroundImage: voice.image
                ? `url(${voice.image})`
                : "linear-gradient(180deg, #ffffff 0%, #dbeafe 45%, #93c5fd 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center bottom",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-white via-white/95 to-transparent"
          />

          <div className="relative z-10 mx-auto max-w-[780px] px-6 pb-20 pt-14 text-center md:px-10 md:pb-24 md:pt-16">
            {/* Sharp 0px eyebrow box */}
            <p className="mb-6 inline-flex items-center rounded-none border border-[#dde1e8] bg-white/95 px-3.5 py-1.5 text-[12px] font-medium text-[#525866]">
              {voice.eyebrow}
            </p>

            <h1 className="m-0 whitespace-pre-line text-[clamp(38px,5.2vw,60px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111317] hero-rise">
              {voice.title}
            </h1>

            <p className="mx-auto mt-5 max-w-[520px] text-[15px] leading-[1.6] text-[#3f4552] hero-rise [animation-delay:80ms]">
              {voice.subtitle}
            </p>

            {/* Sharp 0px dark obsidian interactive voice agent console */}
            <section
              aria-label="Interactive voice agent console"
              className="mx-auto mt-10 max-w-[660px] rounded-none border border-white/15 bg-[#111317] text-left text-[#f4f4f5] shadow-[0_28px_64px_-24px_rgb(10_24_48/0.55)]"
            >
              <div className="flex min-h-[126px] items-start justify-between gap-4 p-5 md:p-6">
                <p className="m-0 max-w-[520px] text-[15px] leading-[1.55] text-[#e6e8ec]" role="status" aria-live="polite">
                  {currentPreset.transcript}
                </p>

                {/* Minimal sharp square equalizer indicator while speaking */}
                <div className="flex h-5 shrink-0 items-end gap-1 pt-1" aria-hidden="true">
                  {[0, 120, 240, 80].map((delay, i) => (
                    <span
                      key={i}
                      className={cn(
                        "block w-[3px] rounded-none bg-[#60a5fa]",
                        speaking ? "h-5 hero-voice-bar" : "h-1.5 opacity-40",
                      )}
                      style={speaking ? { animationDelay: `${delay}ms` } : undefined}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0c0e11] px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {voice.presets.map((preset, idx) => (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={presetIdx === idx}
                      onClick={() => {
                        setPresetIdx(idx);
                        setSpeaking(true);
                      }}
                      className={cn(
                        "h-8 rounded-none border px-3 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]",
                        presetIdx === idx
                          ? "border-white/30 bg-white/15 text-white"
                          : "border-white/10 bg-white/5 text-[#a1a7b3] hover:bg-white/10 hover:text-white",
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceIdx((v) => (v + 1) % voice.voices.length)}
                    aria-label={`Active voice ${currentVoice.name} (${currentVoice.region}). Switch voice.`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-none border border-white/12 bg-white/6 px-3 text-[12px] font-medium text-[#e6e8ec] transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]"
                  >
                    <span className="font-mono text-[10.5px] text-[#94a3b8]">{currentVoice.region}</span>
                    <span>{currentVoice.name}</span>
                    <ChevronDown size={12} className="text-[#94a3b8]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={speaking}
                    aria-label={speaking ? "Stop voice preview" : "Play voice preview"}
                    onClick={() => setSpeaking((s) => !s)}
                    className="grid size-8 place-items-center rounded-none bg-white text-[#111317] transition hover:bg-[#e6e8ec] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6]"
                  >
                    {speaking ? (
                      <Square size={11} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <Play size={12} fill="currentColor" className="translate-x-[1px]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        {/* 5-column sharp 1px Swiss-grid trust band */}
        <section
          aria-label={voice.trustLabel}
          className="grid border-b border-[#e2e5ea] sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="flex items-center border-b border-[#e2e5ea] px-6 py-6 text-[12.5px] leading-[1.45] text-[#666d7c] sm:border-r lg:border-b-0">
            {voice.trustLabel}
          </div>
          {voice.trustPartners.map((partner, idx) => {
            const isWordmark = partner === "stripe" || partner === "hubspot" || partner === "salesforce" || partner === "aws";
            return (
              <div
                key={partner}
                className={cn(
                  "flex items-center justify-center gap-2 border-b border-[#e2e5ea] px-6 py-6 opacity-65 grayscale transition hover:opacity-100 hover:grayscale-0 lg:border-b-0",
                  idx < voice.trustPartners.length - 1 && "sm:border-r",
                )}
              >
                <ServiceLogo
                  name={partner}
                  size={partner === "salesforce" ? 28 : isWordmark ? 22 : 19}
                  title={isWordmark ? serviceLabels[partner] : undefined}
                />
                {!isWordmark && <span className="text-[13.5px] font-medium text-[#3f4552]">{serviceLabels[partner]}</span>}
              </div>
            );
          })}
        </section>

        {/* Off-white architectural integration statement block */}
        <section className="bg-[#f8f9fa] px-6 py-14 md:px-16 md:py-16">
          <p className="mx-auto max-w-[780px] text-[clamp(20px,2.4vw,26px)] font-normal leading-[1.45] tracking-[-0.02em] text-[#525866]">
            {voice.statementLead}{" "}
            <strong className="font-medium text-[#111317]">{voice.statementBold}</strong>
          </p>
        </section>
      </div>
    </div>
  );
}
