import { expect, test, type Page } from "@playwright/test";

import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";

const routes = async (page: Page) => {
  await page.goto("/getting-started");
  return page.locator("aside nav a").evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
};

test("every sidebar link resolves to a rendered page with live previews", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  const hrefs = await routes(page);
  expect(hrefs.length).toBeGreaterThan(40);
  // One navigation per sidebar link, and the sidebar keeps growing: about 3s each on a CI runner.
  test.setTimeout(Math.max(120_000, hrefs.length * 3_000));
  // Block template-preview iframes: they run heavy canvas work that crashes the tab on CI.
  await page.route("**/preview/**", (route) => route.abort());

  for (const href of hrefs) {
    await page.goto(href);
    // The builder previews a page (with its own h1) inside the docs page, so take the first.
    // The SPA needs to hydrate and render each route; CI runners can be slow.
    const h1 = page.locator("main h1").first();
    await expect(h1, href).toBeVisible({ timeout: 15_000 });
    await expect(h1, href).not.toHaveText("Page not found");
    await expect(page.getByText(/Demo failed|Missing example|Missing manifest/), href).toHaveCount(0);
    if (/^\/(components|patterns)\/./.test(href)) {
      const stages = page.locator('[data-testid="example-stage"], [data-testid="playground-stage"]');
      expect(await stages.count(), href).toBeGreaterThan(0);
      for (const stage of await stages.all()) {
        expect((await stage.innerHTML()).length, `${href} preview is empty`).toBeGreaterThan(20);
      }
      await expect(page.getByRole("heading", { name: "API" })).toBeVisible();
    }
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test.describe("copy controls", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("copy usage, import, source and install write the real text to the clipboard", async ({ page }) => {
    await page.goto("/components/button");
    const read = () => page.evaluate(() => navigator.clipboard.readText());

    await page.getByTestId("copy-usage").click();
    await expect(page.getByTestId("copy-usage")).toHaveText("Copied");
    expect(await read()).toContain('import { Button } from "@heigin/ui";');
    expect(await read()).toContain('<Button variant="secondary">Export</Button>');

    await page.getByTestId("copy-import").click();
    expect(await read()).toBe('import { Button } from "@heigin/ui";');

    await page.getByRole("tab", { name: "Source" }).click();
    await page.getByTestId("copy-source").click();
    const source = await read();
    expect(source).toContain("export const Button = React.forwardRef");
    expect(source).toContain('"use client";');

    await page.getByRole("button", { name: "button.module.css" }).click();
    await page.getByTestId("copy-source").click();
    expect(await read()).toContain(".button {");

    await page.getByRole("tab", { name: "Install" }).click();
    await page.getByTestId("copy-install").click();
    expect(await read()).toBe("npm install @heigin/ui");
    await page.getByTestId("copy-command").click();
    expect(await read()).toBe("node scripts/copy-component.mjs button --dest <your-app>/components/heigin");
  });

  test("playground controls change the live component and its snippet", async ({ page }) => {
    await page.goto("/components/button");
    const stage = page.getByTestId("playground-stage");
    await expect(stage.getByRole("button")).toHaveAttribute("data-variant", "primary");
    await page.getByRole("combobox", { name: "Variant" }).click();
    await page.getByRole("option", { name: "secondary" }).click();
    await expect(stage.getByRole("button")).toHaveAttribute("data-variant", "secondary");
    await page.getByTestId("pg-loading").click();
    await expect(stage.getByRole("button")).toHaveAttribute("aria-busy", "true");
    await page.getByRole("tab", { name: "Code", exact: true }).click();
    await page.getByTestId("copy-snippet").first().click();
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    expect(snippet).toContain('<Button variant="secondary" loading>');
  });
});

test.describe("preview toolbar", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("copies the install command for the chosen package manager and a prompt", async ({ page }) => {
    await page.goto("/components/button");
    const read = () => page.evaluate(() => navigator.clipboard.readText());

    await page.getByTestId("pv-copy-install").click();
    expect(await read()).toBe("npm install @heigin/ui");
    await page.getByTestId("pv-install-menu").click();
    await page.getByRole("menuitem", { name: "pnpm" }).click();
    await page.getByTestId("pv-copy-install").click();
    expect(await read()).toBe("pnpm add @heigin/ui");

    await page.getByTestId("pv-prompt-menu").click();
    await page.getByRole("menuitem", { name: "Claude Code" }).click();
    expect(await read()).toContain("Add the HeiGin UI Button component to this project.");
  });

  test("a community component switches between preview and its source", async ({ page }) => {
    await page.goto("/components/activity-terrain");
    await page.getByRole("tab", { name: "Code", exact: true }).click();
    await expect(page.getByTestId("copy-source")).toBeVisible();
    await page.getByTestId("copy-source").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("export default function ActivityTerrain");
    await page.getByRole("tab", { name: "Preview", exact: true }).click();
    await expect(page.getByTestId("example-stage")).toBeVisible();
    // The frame must render the component itself, not the docs app (a chunking regression once
    // made the frame boot the whole SPA and show "Page not found").
    const frame = page.frameLocator("[data-testid=example-stage] iframe");
    await expect(frame.getByText("Page not found")).toHaveCount(0);
    await expect(frame.locator("#root *").first()).toBeVisible();
  });
});

test("dialog example: opens, validates, closes on Escape and restores focus", async ({ page }) => {
  await page.goto("/components/dialog");
  const trigger = page.getByRole("button", { name: "New lead" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Create lead" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Create lead" }).click();
  await expect(dialog.getByText("Enter a name")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("dropdown menu: keyboard open, arrow, select", async ({ page }) => {
  await page.goto("/components/dropdown-menu");
  await page.getByTestId("example-stage").getByRole("button", { name: "Actions" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.getByText("Last action: Assign owner")).toBeVisible();
});

test("tabs switch with arrow keys; table states switch between populated, loading and empty", async ({ page }) => {
  await page.goto("/components/table");
  const table = page.getByRole("table", { name: "Open leads" });
  await expect(table.getByRole("row")).toHaveCount(5);
  await page.getByRole("tab", { name: "Loading" }).click();
  await expect(table).toHaveAttribute("aria-busy", "true");
  await page.getByRole("tab", { name: "Empty" }).click();
  await expect(page.getByText("No open leads", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Empty" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Loading" })).toBeFocused();
});

test("form validation example marks fields invalid and recovers", async ({ page }) => {
  await page.goto("/components/field");
  await page.getByRole("button", { name: "Save lead" }).click();
  const mobile = page.getByLabel(/Mobile/);
  await expect(mobile).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel(/Name/).fill("Asha Rao");
  await mobile.fill("9876543210");
  await page.getByRole("button", { name: "Save lead" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved" })).toBeVisible();
});

test("agent decision tree: number keys inside the tree pick a path, an option commits", async ({ page }) => {
  await page.goto("/patterns/agent-decision-tree");
  const example = page.locator("section").filter({ has: page.getByRole("heading", { name: "Decisions" }) }).last();
  const rollback = example.getByRole("button", { name: /Roll back to #481/ });
  await rollback.focus();
  await page.keyboard.press("1");
  await expect(rollback).toHaveAttribute("aria-expanded", "true");
  await example.getByRole("button", { name: /Post on the status page/ }).click();
  await expect(example.getByText("Approved", { exact: true })).toBeVisible();
});

test("agent task trail: the running step switches between the orb and a spinner", async ({ page }) => {
  await page.goto("/patterns/agent-task-trail");
  const example = page.getByRole("group", { name: "Loader style" }).locator("..");
  const running = example.locator('[data-status="active"]').first();
  await expect(running.locator('[data-variant="orb"]')).toHaveCount(1);
  await example.getByRole("button", { name: "Spinner" }).click();
  await expect(example.getByRole("button", { name: "Spinner" })).toHaveAttribute("aria-pressed", "true");
  await expect(running.locator('[data-variant="orb"]')).toHaveCount(0);
});

test("agent patterns render under reduced motion, and the thinking visual paints a still frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of ["/patterns/agent-task-trail", "/patterns/agent-decision-tree", "/components/type-motion", "/patterns/agent-thinking"]) {
    await page.goto(route);
    await expect(page.locator("main h1").first()).toBeVisible();
  }
  const canvas = page.getByTestId("playground-stage").locator("canvas[data-thinking-visual]");
  await expect(canvas).toBeVisible();
  await expect
    .poll(() =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let on = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) on++;
        return on;
      }),
    )
    .toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test("storage scanner paints its dot bar under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/components/storage-scanner");
  const canvas = page.locator("canvas[data-storage-bar]").first();
  await canvas.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let on = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) on++;
        return on;
      }),
    )
    .toBeGreaterThan(2000);
  await expect(page.getByRole("meter", { name: "Workspace storage used" })).toHaveAttribute("aria-valuetext", /of 512 GB used/);
  expect(errors).toEqual([]);
});

test("border beam paints its dither frame under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/components/border-beam");
  const canvas = page.locator("canvas[data-border-beam]").first();
  await canvas.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let on = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) on++;
        return on;
      }),
    )
    .toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test("deploy status card, segmented chart and workflow canvas render and interact cleanly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/components/deploy-status-card");
  const matrix = page.locator("canvas[data-deploy-matrix]").first();
  await matrix.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      matrix.evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let on = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) on++;
        return on;
      }),
    )
    .toBeGreaterThan(200);

  await page.goto("/components/segmented-chart");
  const plot = page.getByRole("region", { name: /Chart plot area/ });
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.down("Shift");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.up("Shift");
  await expect(page.getByTestId("chart-selection")).toBeVisible();

  await page.goto("/components/workflow-canvas");
  await page.getByRole("button", { name: "Output port sampler on Sampler" }).click();
  await page.getByRole("button", { name: "Input port sampler on Processing" }).click();
  await expect(page.getByTestId("example-stage").getByText("All inputs ready")).toBeVisible();

  expect(errors).toEqual([]);
});

test("disabled button cannot be activated", async ({ page }) => {
  await page.goto("/components/button");
  const disabled = page.getByRole("button", { name: "Disabled", exact: true });
  await expect(disabled).toBeDisabled();
});

test("visual reference screenshots (desktop)", async ({ page }) => {
  for (const [name, route] of [
    ["overview", "/"],
    ["button", "/components/button"],
    ["table", "/components/table"],
    ["colors", "/tokens/colors"],
    ["approval", "/patterns/approval-card"],
  ] as const) {
    await page.goto(route);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `test-results/screens/docs-desktop-${name}.png`, fullPage: false });
  }
});

test("walk through setup and inspect portfolio, chart and upload previews", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/components/onboarding-flow");
  const flow = page.getByRole("region", { name: "Onboarding" });
  await flow.getByRole("textbox").fill("Noor");
  await flow.getByRole("textbox").press("Enter");
  await flow.getByRole("button", { name: "Accept suggestion" }).click();
  for (let i = 0; i < 5; i++) await flow.getByRole("button", { name: "Continue" }).click();
  await expect(flow.getByRole("heading")).toContainText("Noor");
  await flow.getByRole("button", { name: "Get started" }).click();
  await expect(page.getByRole("button", { name: "Replay setup" })).toBeVisible();

  await page.goto("/components/portfolio-card");
  const orbit = page.getByRole("link", { name: "Orbit Photo gallery" });
  await orbit.focus();
  await expect(orbit.locator("img")).toBeVisible();

  await page.goto("/components/dotted-chart");
  const chart = page.getByRole("slider");
  await chart.press("End");
  await expect(chart).toHaveAttribute("aria-valuetext", /93 replies/);
  await page.getByRole("tab", { name: /pie/i }).click();
  await expect(chart).toHaveAccessibleName("Replies by channel");

  await page.goto("/components/image-upload");
  await page.getByRole("button", { name: "Try sample image" }).click();
  await expect(page.getByRole("progressbar", { name: "Image upload" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel upload" }).click();
  await expect(page.getByRole("button", { name: "Try sample image" })).toBeVisible();

  await page.goto("/components/otp-input");
  const code = page.getByRole("textbox", { name: "One-time code" });
  await code.pressSequentially("246810");
  await expect(page.getByRole("status").filter({ hasText: "Code accepted." })).toBeAttached({ timeout: 4000 });

  await page.goto("/components/agent-status");
  await expect(page.getByRole("status").filter({ hasText: "Running code.." }).first()).toBeVisible();

  await page.goto("/components/distortion-wave");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Arrived", { exact: true })).toBeVisible({ timeout: 5000 });
  expect(errors).toEqual([]);
});

test("hold to delete, hold to confirm and drag a card", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/components/hold-delete-button");
  const pill = page.getByRole("button", { name: "Delete pipeline" }).first();
  await pill.click({ delay: 300 });
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
  await pill.click({ delay: 1800 });
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

  await page.goto("/components/hold-to-confirm");
  await page.getByRole("button", { name: "Hold to delete workspace" }).click({ delay: 2000 });
  await expect(page.getByRole("status").filter({ hasText: "Workspace deleted" })).toBeAttached();

  await page.goto("/components/kanban-board");
  const card = page.getByRole("button", { name: /Late invoice replies/ });
  const review = page.getByRole("region", { name: /Review/ });
  await card.scrollIntoViewIfNeeded();
  const from = (await card.boundingBox())!;
  const to = (await review.boundingBox())!;
  await page.mouse.move(from.x + 40, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 70, { steps: 12 });
  await expect(review.getByRole("listitem")).toHaveCount(3);
  await page.mouse.up();
  await expect(review.getByRole("button", { name: /Late invoice replies/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("each ASCII scene draws and keeps moving", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // a row of characters must be as wide as the canvas, whatever spacing the page's own text has, or they slide off their colours
  await page.addInitScript(() => {
    const { fillText } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y) {
      if (this.canvas.isConnected && text.length > 60) document.documentElement.dataset.drift = String(Math.abs(this.measureText(text).width - this.canvas.width));
      fillText.call(this, text, x, y);
    };
  });
  await page.goto("/components/ascii-scene");
  const canvas = page.locator('[role="img"] canvas');
  for (const [tab, label] of [["Fireworks", /Fireworks/], ["Snowfall", /street lamp/], ["Ginkgo", /ginkgo/], ["Winter tree", /fir tree/], ["Lily", /butterfly/], ["Night desk", /glowing computer/], ["Daylight screen", /dark meadow/], ["Sleeping knight", /knight asleep/], ["Crossing", /pedestrian signal/], ["Evening train", /train window/], ["Sunlit lake", /glittering/]] as const) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByRole("img", { name: label })).toBeVisible();
    const before = await canvas.screenshot();
    await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false);
    expect(Number(await page.locator("html").getAttribute("data-drift"))).toBeLessThan(1);
  }
  expect(errors).toEqual([]);
});

test("the import tree reports progress, finishes, and can be cancelled", async ({ page }) => {
  await page.goto("/components/ascii-scene");
  const bar = page.getByRole("progressbar", { name: "Import of spring-leads.csv" });
  await page.getByRole("button", { name: "Start import" }).click();
  await expect(bar).not.toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", { name: "Start import" }).click();
  await expect(page.getByText("Import complete")).toBeVisible({ timeout: 20_000 });
  await expect(bar).toHaveAttribute("aria-valuenow", "100");
});

test("the import tree is drawn at the import's progress, even with motion off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/ascii-scene");
  const bar = page.getByRole("progressbar", { name: "Import of spring-leads.csv" });
  await bar.scrollIntoViewIfNeeded();
  const picture = () => bar.locator("canvas").evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const bare = await picture();
  await page.getByRole("button", { name: "Start import" }).click();
  await expect(bar).not.toHaveAttribute("aria-valuenow", "0");
  expect(await picture()).not.toBe(bare);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  expect(await picture()).toBe(bare);
});

test("View on GitHub stays in the top bar and links to the repository", async ({ page }) => {
  for (const route of ["/", "/components/button"]) {
    await page.goto(route);
    const link = page.getByTestId("github-link");
    await expect(link, route).toBeVisible();
    await expect(link).toHaveAttribute("href", "https://github.com/paragjha/HeiGin-Design-Library");
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await page.mouse.wheel(0, 2000);
  const box = await page.getByTestId("github-link").boundingBox();
  expect(box!.y).toBeLessThan(48); // still pinned after scrolling
});

test("brand preferences persist and the system ZIP contains configured React source", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Violet", exact: true }).click();
  await page.getByLabel("Typography", { exact: true }).selectOption("Manrope");
  await page.getByRole("link", { name: "Explore design system" }).click();
  await expect(page).toHaveURL(/\/design-system$/);
  await page.reload();
  await expect(page.getByRole("button", { name: "New project" })).toHaveCSS("background-color", "rgb(128, 69, 237)");
  await page.getByRole("button", { name: "Export design system" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download ZIP" }).click();
  const archive = unzipSync(await readFile(await (await download).path()));
  expect(strFromU8(archive["theme.css"]!)).toContain("#8045ED");
  expect(strFromU8(archive["theme.css"]!)).toContain("Manrope Variable");
  for (const file of ["ui/button", "ui/tabs", "crm/app-sidebar", "crm/sidebar-nav"]) {
    expect(archive["components/" + file + ".tsx"]).toBeDefined();
  }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await expect(page.getByLabel("Typography", { exact: true })).toHaveValue("Geist");
});

test("catalog filters focus on composed components and preserve primitive documentation", async ({ page }) => {
  await page.goto("/components");
  await page.getByRole("button", { name: "Data & charts" }).click();
  await expect(page.getByRole("link", { name: "Dotted chart" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Image upload" })).toHaveCount(0);
  await page.getByRole("link", { name: "Design System", exact: true }).click();
  await page.getByRole("link", { name: "Tabs", exact: true }).click();
  await expect(page).toHaveURL(/\/components\/tabs$/);
});

test("the component gallery mixes sources by use and provides light and dark previews", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/components");
  const gallery = page.locator(".catalog");
  const galleryItems: { slug: string }[] = JSON.parse(await readFile("apps/docs/src/kokonut/meta.json", "utf8"));
  const shots = gallery.locator("img.catalog-shot");
  await expect(shots).toHaveCount(galleryItems.length);
  await expect(gallery.getByText(/Community/i)).toHaveCount(0);
  for (const mode of ["dark", "light"]) {
    if (mode === "light") await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(shots.first()).toHaveAttribute("src", new RegExp(mode + "\\.webp$"));
    const paths = await shots.evaluateAll(async nodes => Promise.all(nodes.map(async node => {
      const image = node as HTMLImageElement;
      image.loading = "eager";
      await image.decode();
      return image.getAttribute("src");
    })));
    expect(paths.sort()).toEqual(galleryItems.map(i => "/component-art/" + i.slug + "-" + mode + ".webp").sort());
  }
  await gallery.getByRole("button", { name: "Data & charts" }).click();
  await expect(gallery.getByRole("link", { name: "Dotted chart" })).toBeVisible();
  await expect(gallery.getByRole("link", { name: "Activity Terrain" })).toBeVisible();
  await gallery.getByRole("searchbox").fill("metric");
  await gallery.getByRole("link", { name: "Metric Card" }).click();
  await expect(page).toHaveURL(/\/components\/metric-card$/);
  await expect(page.getByTestId("kokonut-page-metric-card")).toBeVisible();
});

test("space terminal and watercolor footer respect reduced motion and resume", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/space-loader");
  const loaders = page.getByRole("progressbar");
  await expect(loaders).toHaveCount(6);
  for (const scene of ["Moon", "Saturn", "Eclipse", "Comet", "Landing", "Black hole"]) {
    const pick = page.getByRole("button", { name: "Select " + scene + " loader" });
    await pick.click();
    await expect(pick).toHaveAttribute("aria-pressed", "true");
    const name = scene === "Black hole" ? "BlackHoleLoader" : scene + "Loader";
    await expect(page.locator(".example .inline-code")).toContainText("import { " + name + " }");
    await expect(page.locator(".code-panel .inline-code").first()).toContainText(name);
  }
  await page.getByRole("button", { name: "Show code" }).click();
  await expect(page.locator(".example pre").first()).toContainText("<BlackHoleLoader />");
  await expect(loaders.first()).toHaveAttribute("aria-valuenow", "51");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(loaders.first()).not.toHaveAttribute("aria-valuenow", "51");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/motion-watercolor-footer");
  const preview = page.getByTitle("Watercolor footer preview");
  await preview.scrollIntoViewIfNeeded();
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => preview.evaluate((frame: HTMLIFrameElement) => {
      const footer = frame.contentDocument?.querySelector("footer");
      return footer ? Math.abs(frame.clientHeight - footer.getBoundingClientRect().height) : Infinity;
    })).toBeLessThan(2);
  }
  await page.goto("/preview/motion/index.html?section=watercolor-footer");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: /explore heigin/i })).toBeVisible();
  const canvas = page.locator("footer canvas");
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) =>
    node.getContext("2d")!.getImageData(948, 716, 1, 1).data[3])).toBeGreaterThan(0);
  const frame = () => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const still = await frame();
  await page.waitForTimeout(200);
  expect((await frame()) === still).toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(async () => (await frame()) === still).toBe(false);
});
