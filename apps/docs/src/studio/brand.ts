export const fonts = ["Geist", "Inter", "DM Sans", "Manrope", "Space Grotesk", "Source Serif 4"] as const;
export type Brand = { color: string; font: typeof fonts[number] };
export const initialBrand: Brand = { color: "#18181B", font: "Geist" };
export const isColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
export const fontPackage = (brand: Brand) => "@fontsource-variable/" + brand.font.toLowerCase().replaceAll(" ", "-");

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
function luminance(hex: string) {
  return rgb(hex).reduce((sum, channel, i) => {
    const x = channel / 255;
    return sum + [0.2126, 0.7152, 0.0722][i]! * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  }, 0);
}
function mix(hex: string, target: number, amount: number) {
  return "#" + rgb(hex).map(x => Math.round(x + (target - x) * amount).toString(16).padStart(2, "0")).join("");
}

function textColor(hex: string, dark: boolean) {
  for (let step = 0; step <= 10; step++) {
    const tint = mix(hex, dark ? 255 : 0, step / 10);
    if (dark ? luminance(tint) >= 0.48 : luminance(tint) <= 0.12) return tint;
  }
  return dark ? "#ffffff" : "#000000";
}

export function brandCSS({ color, font }: Brand, includeBody = true) {
  const brightness = luminance(color);
  const blackText = brightness > 0.179;
  const lighten = brightness < 0.04 || (blackText && brightness < 0.65);
  const dark = `  --hg-color-bg: #161618;
  --hg-color-sidebar: #111114;
  --hg-color-surface: #1e1e21;
  --hg-color-surface-hover: #27272b;
  --hg-color-surface-active: #303035;
  --hg-color-border: #2e2e32;
  --hg-color-border-strong: #3a3a3f;
  --hg-color-ink: #ececef;
  --hg-color-muted: #a1a1aa;
  --hg-color-faint: #777780;
  --hg-color-accent-soft-bg: ${mix(color, 30, 0.8)};
  --hg-color-accent-soft-ink: ${textColor(color, true)};
  --hg-color-focus: ${textColor(color, true)};
  --hg-color-input-focus-border: var(--hg-color-focus);`;
  return `html:root, html:root:not([data-theme]) {
  --hg-color-accent: ${color};
  --hg-color-accent-hover: ${mix(color, lighten ? 255 : 0, 0.10)};
  --hg-color-on-accent: ${blackText ? "#000000" : "#ffffff"};
  --hg-color-accent-soft-bg: ${mix(color, 255, 0.91)};
  --hg-color-accent-soft-ink: ${textColor(color, false)};
  --hg-color-focus: ${textColor(color, false)};
  --hg-color-input-focus-border: var(--hg-color-focus);
  --hg-font-family-sans: "${font} Variable", "${font}", ${font === "Source Serif 4" ? "Georgia, serif" : "system-ui, sans-serif"};
}
html:root[data-theme="dark"] {
${dark}
}
@media (prefers-color-scheme: dark) {
  html:root:not([data-theme]) {
${dark}
  }
}
${includeBody ? "body { font-family: var(--hg-font-family-sans); background-color: var(--hg-color-bg); color: var(--hg-color-ink); }" : ""}
`;
}
