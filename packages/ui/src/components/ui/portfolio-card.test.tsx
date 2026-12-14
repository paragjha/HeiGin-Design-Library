import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../../../../tests/setup/axe";
import { PortfolioCard } from "./portfolio-card";

describe("PortfolioCard", () => {
  it("keeps previews decorative and projects and contact links in keyboard order", async () => {
    const user = userEvent.setup();
    const { container } = render(<PortfolioCard name="Mira" bio="Designer"
      projects={[{ name: "Orbit", description: "Gallery", image: "/cover.webp", href: "/orbit" }]}
      links={[{ label: "Email", href: "mailto:mira@example.com" }]} />);
    expect(screen.getByRole("article", { name: "Mira" })).toBeInTheDocument();
    await user.tab();
    const link = screen.getByRole("link", { name: "Orbit Gallery" });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("href", "/orbit");
    expect(link.querySelector("img")).toHaveAttribute("alt", "");
    await user.tab();
    expect(screen.getByRole("link", { name: "Email" })).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
