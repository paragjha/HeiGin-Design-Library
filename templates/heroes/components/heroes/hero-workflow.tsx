"use client";

import * as React from "react";
import { Check, ChevronDown, Code2, Database, Sparkles } from "lucide-react";
import { Brand } from "@/components/heroes/brand";
import { ServiceLogo } from "@/components/heroes/service-logos";
import { heroesConfig, serviceLabels } from "@/lib/heroes-config";
import { cn } from "@/lib/heroes-utils";

/**
 * Crisp Swiss-margin AI workflow platform hero: floating pill navbar, asymmetric two-column header,
 * monochrome integration strip, and dual light/dark cards floating over misty emerald mountain hills.
 */
export function HeroWorkflow({ className }: { className?: string }) {
  const { workflow, cta } = heroesConfig;
  const [modelIdx, setModelIdx] = React.useState(0);
  const [addedKb, setAddedKb] = React.useState(false);
  const [showRawYaml, setShowRawYaml] = React.useState(false);

  const currentModel = workflow.models[modelIdx] ?? workflow.models[0]!;

  return (
    <div className={cn("min-h-screen bg-[#fafafa] font-sans text-[#1f1f1f]", className)}>
      <div className="mx-auto min-h-screen w-[min(1200px,calc(100%-32px))] border-x border-[#ebebeb] bg-white px-6 pb-16 md:px-10">
        {/* Top bar with centered floating pill navigation */}
        <header className="flex h-20 items-center justify-between gap-4">
          <Brand size={18} className="text-[15px] text-[#1f1f1f]" />
          <nav
            aria-label="Main"
            className="hidden items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] p-1 text-[13px] text-[#5c5c5c] lg:flex"
          >
            {workflow.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white hover:text-[#1f1f1f]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={cta.signIn.href}
              className="inline-flex h-9 items-center rounded-full border border-[#dcdcdc] bg-white px-4 text-[13px] font-medium text-[#1f1f1f] transition hover:bg-[#f2f2f2]"
            >
              Sign up
            </a>
            <a
              href={cta.secondary.href}
              className="inline-flex h-9 items-center rounded-full bg-[#1f1f1f] px-4 text-[13px] font-medium text-white transition hover:bg-[#3a3a3a]"
            >
              {cta.secondary.label}
            </a>
          </div>
        </header>

        <main className="pt-8 md:pt-12">
          {/* Asymmetric header */}
          <div className="grid items-end gap-8 md:grid-cols-[1.12fr_0.88fr] md:gap-12">
            <div>
              <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1 text-[12px] font-medium text-[#5c5c5c]">
                <Sparkles size={12} className="text-[#1f1f1f]" aria-hidden="true" />
                {workflow.eyebrow}
              </p>
              <h1 className="m-0 whitespace-pre-line text-[clamp(36px,4.5vw,56px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#1f1f1f] hero-rise">
                {workflow.title}
              </h1>
            </div>

            <div className="flex flex-col items-start gap-4 hero-rise [animation-delay:80ms]">
              <p className="m-0 max-w-[440px] text-[14.5px] leading-[1.6] text-[#5c5c5c]">{workflow.subtitle}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={cta.primary.href}
                  className="hero-pill bg-[#1f1f1f] text-white hover:bg-[#3a3a3a]"
                >
                  {workflow.primaryCta}
                </a>
                <a
                  href={cta.secondary.href}
                  className="hero-pill border border-[#dcdcdc] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2]"
                >
                  {workflow.secondaryCta}
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#737373]">
                {workflow.reassurances.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check size={12} className="text-[#1f1f1f]" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 8-logo monochrome trust strip */}
          <ul
            aria-label="Supported ecosystem"
            className="mt-12 grid grid-cols-2 items-center justify-items-center gap-4 border-y border-[#ebebeb] py-5 sm:grid-cols-4 lg:grid-cols-8"
          >
            {workflow.trustLogos.map((logo) => {
              const isWordmark = logo === "stripe" || logo === "hubspot" || logo === "salesforce" || logo === "aws";
              return (
                <li
                  key={logo}
                  className="inline-flex items-center gap-1.5 opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0"
                >
                  <ServiceLogo
                    name={logo}
                    size={isWordmark ? 20 : 16}
                    title={isWordmark ? serviceLabels[logo] : undefined}
                  />
                  {!isWordmark && <span className="text-[12px] font-medium text-[#5c5c5c]">{serviceLabels[logo]}</span>}
                </li>
              );
            })}
          </ul>

          {/* Misty emerald mountain landscape backdrop + dual floating light & dark cards */}
          <section
            aria-label="Workflow memory and schema preview"
            className="relative mt-8 overflow-hidden rounded-[var(--hg-radius-xl)] border border-[#dcdcdc] px-5 py-12 md:px-10 md:py-16"
            style={{
              backgroundImage: workflow.image
                ? `url(${workflow.image})`
                : "linear-gradient(155deg, #c6dcd0 0%, #6b967c 55%, #375745 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#1a3326]/15" />

            <div className="relative z-10 mx-auto grid max-w-[920px] items-stretch gap-5 md:grid-cols-[1.18fr_0.82fr]">
              {/* Left light card: memory & model controls */}
              <div className="flex flex-col justify-between gap-6 rounded-[var(--hg-radius-xl)] border border-black/8 bg-white/95 p-6 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] backdrop-blur-md">
                <p className="m-0 text-[13.5px] leading-[1.68] text-[#404040]">
                  {workflow.memoryCopy}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ebebeb] pt-4">
                  <button
                    type="button"
                    onClick={() => setModelIdx((i) => (i + 1) % workflow.models.length)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--hg-radius-md)] border border-[#dcdcdc] bg-[#f7f7f7] px-3 text-[12px] font-medium text-[#1f1f1f] transition hover:bg-[#ebebeb]"
                  >
                    {currentModel}
                    <ChevronDown size={13} className="text-[#737373]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={addedKb}
                    onClick={() => setAddedKb((v) => !v)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--hg-radius-md)] bg-[#eef4ff] px-3 text-[12px] font-medium text-[#2563eb] transition hover:bg-[#dbeafe]"
                  >
                    {addedKb ? <Check size={13} aria-hidden="true" /> : <Database size={13} aria-hidden="true" />}
                    {addedKb ? "Added to Knowledge Base" : "Add to Knowledge Base"}
                  </button>
                </div>
              </div>

              {/* Right dark card: monospace YAML schema */}
              <div className="flex flex-col justify-between gap-5 rounded-[var(--hg-radius-xl)] border border-white/10 bg-[#14171a]/95 p-6 text-[#e4e4e7] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.55)] backdrop-blur-md">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-[#a1a1aa]">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[#f4f4f5]">
                      <Code2 size={13} className="text-emerald-400" aria-hidden="true" />
                      {workflow.schemaTitle}
                    </span>
                    <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  </div>
                  {showRawYaml ? (
                    <pre className="mt-4 overflow-x-auto rounded-[var(--hg-radius-md)] bg-black/40 p-3 font-mono text-[11.5px] leading-[1.6] text-[#cbd5e1]">
{`agent: pipeline-router
memory: vector-cluster-v3
approval:
  mode: human-in-loop
  sla: 120s`}
                    </pre>
                  ) : (
                    <p className="mt-4 font-mono text-[12px] leading-[1.65] text-[#cbd5e1]">
                      {workflow.schemaBody}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <span className="inline-flex items-center rounded-[var(--hg-radius-sm)] bg-[#dc2626]/20 px-2 py-0.5 font-mono text-[11px] font-medium text-[#fca5a5]">
                    {workflow.schemaTag}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRawYaml((v) => !v)}
                    className="inline-flex h-7 items-center rounded-[var(--hg-radius-md)] border border-white/15 bg-white/8 px-3 text-[11.5px] font-medium text-white transition hover:bg-white/15"
                  >
                    {showRawYaml ? "Show summary" : "View source"}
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
