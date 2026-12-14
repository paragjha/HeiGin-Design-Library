"use client";

import * as React from "react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { cn } from "../../lib/cn";
import palette from "../../lib/night.module.css";
import { Card } from "./card";
import styles from "./portfolio-card.module.css";

export interface PortfolioProject {
  name: string;
  description: string;
  href: string;
  image: string;
}

export interface PortfolioCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Display name at the top of the profile. */
  name: string;
  /** Short introduction, optionally including inline links. */
  bio: React.ReactNode;
  /** Roles in display order. */
  work?: { company: string; role: string; dates: string }[];
  /** Linked projects with decorative preview images. */
  projects: PortfolioProject[];
  /** Contact or social links. */
  links?: { label: string; href: string }[];
  /** Place or local time shown in the footer. */
  location?: string;
}

// A shallow scallop with rounded crests and narrow valleys. All glitch bands share the silhouette.
const petals = "polygon(" + Array.from({ length: 360 }, (_, degree) => {
  const angle = degree * Math.PI / 180;
  const radius = 39 + 11 * Math.abs(Math.sin(angle * 7));
  return (50 + radius * Math.cos(angle)).toFixed(2) + "% " + (50 + radius * Math.sin(angle)).toFixed(2) + "%";
}).join(",") + ")";

function trackPreview(event: React.PointerEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  const bounds = link.getBoundingClientRect();
  link.style.setProperty("--dx", (event.clientX - bounds.left - bounds.width * .7) * .22 + "px");
  link.style.setProperty("--dy", link.offsetTop - (link.offsetParent?.clientHeight ?? 0) / 2 + event.clientY - bounds.top + "px");
}

/** Compact portfolio with cascading project windows and a dimensional, colour-shifting rosette. */
export const PortfolioCard = React.forwardRef<HTMLDivElement, PortfolioCardProps>(function PortfolioCard(
  { name, bio, work, projects, links, location, className, ...props }, ref,
) {
  const id = React.useId();
  return (
    <Card ref={ref} as="article" aria-labelledby={id} padding="none" {...props}
      className={cn(palette.night, styles.card, className)}>
      <div className={styles.column}>
        <h2 id={id}>{name}</h2>
        <div>{bio}</div>
        {!!work?.length && <>
          <h3>Work</h3>
          {work.map(({ company, role, dates }) => (
            <div className={styles.row} key={company + dates}>
              <span><strong>{company}</strong> {role}</span>
              <span>{dates}</span>
            </div>
          ))}
        </>}
        {!!projects.length && <h3>Projects</h3>}
        {projects.map(({ name, href, description, image }) => (
          <a className={styles.project} href={href} key={href} onPointerMove={trackPreview}>
            <span><strong>{name}</strong> {description}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className={styles.preview} aria-hidden="true">
              {Array.from({ length: 12 }, (_, j) => (
                <span className={styles.frame} key={j} style={{ "--depth": 11 - j } as React.CSSProperties}>
                  <span className={styles.window}><i /><i /><i />{name}</span>
                  {j === 11 && <img src={image} alt="" loading="lazy" />}
                </span>
              ))}
            </span>
          </a>
        ))}
        {!!links?.length && <>
          <h3>Elsewhere</h3>
          <div className={styles.links}>
            {links.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}
          </div>
        </>}
        {location && <div className={styles.location}><Clock3 size={13} aria-hidden="true" />{location}</div>}
      </div>
      <div className={styles.flower} aria-hidden="true">
        <div className={styles.bloom} style={{ clipPath: petals }}>
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} style={{ animationDelay: -i * .137 + "s" }} />
          ))}
        </div>
      </div>
    </Card>
  );
});
