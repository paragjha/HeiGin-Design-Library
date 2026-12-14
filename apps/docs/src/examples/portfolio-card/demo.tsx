import { HeiGinMark, PortfolioCard, TypeMotion } from "@heigin/ui";

export default function Studio() {
  return (
    <div style={{
      width: "100%", padding: "10.8% 9%", boxSizing: "border-box", borderRadius: 12,
      background: "center / cover url(/changelog-art/alpenglow.webp)",
    }}>
      <PortfolioCard
        name="Mira Shah"
        bio={<>
          I design tools for sales teams at <HeiGinMark size={13} tile={false} /> HeiGin.
          Before that I built prototypes at Fieldwork, a small studio in Pune. On weekends I photograph the Western Ghats and turn the colours into small experiments in motion.
          <TypeMotion as="div" text="Try a little colour →" effect="lens" />
        </>}
        work={[
          { company: "HeiGin", role: "Product designer", dates: "2025 – Now" },
          { company: "Fieldwork", role: "Design engineer", dates: "2023 – 25" },
        ]}
        projects={[
          { name: "Orbit", description: "Photo gallery", href: "/templates/motion-orbit-gallery", image: "/changelog-art/coupe.webp" },
          { name: "Voice", description: "Alpine study", href: "/templates/hero-voice", image: "/changelog-art/hills.webp" },
          { name: "Archive", description: "Visual index", href: "/templates/hero-archive", image: "/changelog-art/studio.webp" },
          { name: "Careers", description: "Studio site", href: "/templates/launch-careers", image: "/changelog-art/desk-field.webp" },
        ]}
        links={[
          { label: "Library", href: "/components" },
          { label: "Gallery", href: "/templates/motion-diagonal-gallery" },
          { label: "GitHub", href: "https://github.com/paragjha/HeiGin-Design-Library" },
          { label: "Email", href: "mailto:mira@example.com" },
        ]}
        location="Pune, India · IST"
      />
    </div>
  );
}
