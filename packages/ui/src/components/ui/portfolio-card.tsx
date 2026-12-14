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
          <a className={styles.project} href={href} key={href}>
            <span><strong>{name}</strong> {description}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className={styles.preview} aria-hidden="true">
              <span className={styles.window}><i /><i /><i />{name}</span>
              <img src={image} alt="" loading="lazy" />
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
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} style={{ transform: "rotate(" + i * 360 / 14 + "deg)" }} />
        ))}
      </div>
    </Card>
  );
});
