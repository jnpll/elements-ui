import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createElement } from "react";
import { runInNewContext } from "node:vm";
import { renderToStaticMarkup } from "react-dom/server";

const files = (await readdir(new URL("../dist/components/", import.meta.url))).filter((file) => file.endsWith(".js"));
for (const file of files) {
  const module = await import(`@jnpll/elements-ui/${file.slice(0, -3)}`);
  assert.ok(Object.keys(module).length, `${file} must export its components`);
  const source = await readFile(new URL(`../dist/components/${file}`, import.meta.url), "utf8");
  const original = await readFile(new URL(`../src/components/${file.slice(0, -3)}.tsx`, import.meta.url), "utf8");
  if (/^["']use client["']/.test(original)) assert.match(source, /^["']use client["']/, `${file} must preserve its client directive`);
  await readFile(new URL(`../dist/components/${file.slice(0, -3)}.d.ts`, import.meta.url));
}
const root = await import("@jnpll/elements-ui");
const themeAPI = await import("@jnpll/elements-ui/themes");
const provider = await import("@jnpll/elements-ui/theme-provider");
assert.equal(root.ElementsThemeProvider, provider.ElementsThemeProvider);
assert.equal(root.useElementsTheme, provider.useElementsTheme);
assert.equal(typeof root.ThemeSelector, "function");
assert.equal(themeAPI.elementsThemes.length, 4);
assert.equal(typeof themeAPI.getElementsThemeScript(), "string");
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "britanniae", palette: "merlin" }), { theme: "britanniae", palette: "merlin" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "cosmo", palette: "astral" }), { theme: "cosmo", palette: "astral" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "pantheon", palette: "isis" }), { theme: "pantheon", palette: "isis" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "cosmo", palette: "magnetar-s" }), { theme: "cosmo", palette: "magnetar-s" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "cosmo", palette: "magnetar-w" }), { theme: "cosmo", palette: "astral" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "portfolio", palette: "base" }), { theme: "alpha", palette: "001" });
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "alpha", palette: "base" }), { theme: "alpha", palette: "000" });
for (const [stored, expectedPalette] of [[{ theme: "alpha", palette: "base" }, "000"], [{ theme: "portfolio", palette: "base" }, "001"]]) {
  const document = { documentElement: { dataset: {} } };
  runInNewContext(themeAPI.getElementsThemeScript(), { document, localStorage: { getItem: () => JSON.stringify(stored) } });
  assert.equal(document.documentElement.dataset.elementsTheme, "alpha");
  assert.equal(document.documentElement.dataset.elementsPalette, expectedPalette);
}
assert.match(await readFile(new URL("../dist/themes/provider.js", import.meta.url), "utf8"), /^"use client"/);
await readFile(new URL("../dist/themes/index.d.ts", import.meta.url));
assert.match(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/themes.css")), "utf8"), /britanniae\/theme.css/);
assert.match(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/themes.css")), "utf8"), /cosmo\/theme.css/);
assert.match(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/themes.css")), "utf8"), /pantheon\/theme.css/);
const { Pattern } = await import("@jnpll/elements-ui/pattern");
assert.equal(root.Pattern, Pattern);
for (const pattern of ["dots", "grid", "none"]) {
  const html = renderToStaticMarkup(createElement(Pattern, { pattern, fade: true, spacing: 24, size: 1, id: "surface" }, "Content"));
  assert.match(html, /data-slot="pattern"/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /background-size:24px 24px/);
  assert.match(html, /mask-image:radial-gradient/);
  assert.match(html, /Content/);
  assert.ok(html.includes(pattern === "dots" ? "background-image:radial-gradient" : pattern === "grid" ? "background-image:linear-gradient" : "background-image:none"));
}
const styles = await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/styles.css")), "utf8");
assert.doesNotMatch(styles, /--(?:color-)?glow-/);
assert.match(styles, /\.glass-ring::after\s*\{[^}]*var\(--primary\),\s*var\(--secondary\),\s*var\(--primary\)/);
assert.match(styles, /\.text-gradient\s*\{[^}]*var\(--primary\),\s*var\(--secondary\) 55%,\s*var\(--primary\)/);
const icons = await import("@jnpll/elements-ui/icons");
for (const [name, file, source] of [["alphaIcon", "alpha.svg", "token/atomic.svg"], ["crown2BoldIcon", "crown-2-bold.svg", "glyphs/crown-2-bold.svg"], ["ringedPlanetIcon", "ringed-planet.svg", "game-icons/ringed-planet.svg"], ["pantheonFilledIcon", "pantheon-filled.svg", "bitcoin-icons/pantheon-filled.svg"]]) {
  const original = await readFile(new URL(`../src/assets/icons/${source}`, import.meta.url), "utf8");
  const exported = await readFile(new URL(import.meta.resolve(`@jnpll/elements-ui/icons/${file}`)), "utf8");
  assert.equal(exported, original);
  assert.equal(decodeURIComponent(icons[name].split(",").slice(1).join(",")), original.trim());
}
await readFile(new URL("../dist/icons.d.ts", import.meta.url));
assert.ok(root.Button && root.Dialog && root.Calendar && root.ChartContainer && root.toast);
const hooks = await import("@jnpll/elements-ui/hooks/use-mobile");
assert.equal(typeof hooks.useIsMobile, "function");
const alpha = JSON.parse(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/alpha/theme.json")), "utf8"));
assert.equal(alpha.id, "alpha");
assert.equal(alpha.defaultPalette, "000");
assert.deepEqual(alpha.palettes.map(palette => palette.element), [1, 8]);
assert.deepEqual(themeAPI.resolveThemeSelection({ theme: "alpha", palette: "neutral" }), { theme: "alpha", palette: "000" });
assert.ok(alpha.palettes.some(palette => palette.id === alpha.defaultPalette));
for (const palette of alpha.palettes) {
  const css = await readFile(new URL(import.meta.resolve(palette.stylesheet)), "utf8");
  assert.match(css, /:root[^\n]*\{/);
  assert.match(css, /\.dark\s*\{/);
  const [light, dark] = css.split(/\n(?::root[^\n]*)?\.dark\s*\{/);
  const tokens = source => [...source.matchAll(/(--[\w-]+):/g)].map(match => match[1]).sort();
  assert.deepEqual(tokens(light), tokens(dark), "Palette modes must define the same semantic tokens");
  assert.ok(!css.includes("--radius:"), "Palettes must not change theme geometry");
}
const alphaThemeCSS = await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/alpha/theme.css")), "utf8");
assert.match(alphaThemeCSS, /\[data-elements-palette="001"\]/);
// Alpha 001 draws liquid glass: secondary and outline buttons blur what is behind them, and buttons lift on hover.
assert.match(alphaThemeCSS, /--alpha-glass-fill:/);
assert.match(alphaThemeCSS, /backdrop-filter: blur\(18px\) saturate\(140%\)/);
assert.match(alphaThemeCSS, /\[data-elements-button\]:not\(:disabled\):hover \{\s*transform: translateY\(-2px\);/);
const alpha001 = await readFile(new URL(import.meta.resolve(alpha.palettes[1].stylesheet)), "utf8");
assert.doesNotMatch(alpha001, /#(?:f5f3ed|508df9|ed65aa|50e6d2|b99839)/i);
assert.match(alpha001, /--destructive: #ae2638;/);
assert.match(alpha001, /\.dark\s*\{\s*--background: #000;/);
assert.match(alphaThemeCSS, /\.dark body\s*\{\s*background-image: none;/);
await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/alpha/palettes/base.css")), "utf8");
const britanniae = JSON.parse(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/britanniae/theme.json")), "utf8"));
assert.equal(britanniae.palettes.length, 6);
assert.deepEqual(britanniae.palettes.map(palette => palette.element), [4, 12, 20, 38, 56, 88]);
const tokenNames = source => [...source.matchAll(/(--[\w-]+):/g)].map(match => match[1]).sort();
const alphaCSS = await readFile(new URL(import.meta.resolve(alpha.palettes[0].stylesheet)), "utf8");
assert.match(alphaCSS, /\.dark\s*\{\s*--background: #000;/);
const expectedTokens = tokenNames(alphaCSS.split(".dark {")[0]);
for (const palette of britanniae.palettes) {
  const css = await readFile(new URL(import.meta.resolve(palette.stylesheet)), "utf8");
  const [light, dark] = css.split(/:root[^\n]+\.dark\s*\{/);
  assert.ok(dark, `${palette.id} must support dark mode`);
  assert.deepEqual(tokenNames(light), expectedTokens);
  assert.deepEqual(tokenNames(dark), expectedTokens);
  assert.ok(!css.includes("--radius:"), "Palettes must not change geometry");
  assert.doesNotMatch(css, /--glow-/, "Effects must derive colors from semantic palette tokens");
  if (["arthur", "merlin", "percival", "lancelot", "galahad"].includes(palette.id)) {
    assert.match(light, /--border: rgb\(151 113 36 \/ 26%\);/);
    assert.match(dark, /--border: rgb\(225 190 103 \/ 28%\);/);
  }
  if (palette.id === "arthur") {
    assert.match(light, /--primary: #ad3040;/);
    assert.match(dark, /--primary: #dd8791;/);
    assert.match(dark, /--background: #2b171e;/);
  }
  if (palette.id === "merlin") {
    assert.match(dark, /--primary: #e4c65b;/);
  }
  if (["percival", "lancelot", "galahad"].includes(palette.id)) {
    assert.match(dark, /--primary: #cbd2d8;/);
    assert.match(dark, /--ring: #cbd2d8;/);
  }
  if (palette.id === "galahad") {
    assert.match(light, /--primary: #4e6859;/);
    assert.match(dark, /--background: #212b25;/);
  }
}
await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/britanniae/theme.css")), "utf8");
await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/britanniae/paper-grain.svg")), "utf8");
// Cosmo palettes also carry an identity color. Magnetar N and S have no periodic-table tile yet.
const identityTokens = ["--workspace", "--workspace-border", "--workspace-foreground", "--workspace-muted"];
for (const [id, elements, extraTokens] of [["cosmo", [2, 10, 18, 36, 54, 86, 118, undefined, undefined, undefined], identityTokens], ["pantheon", [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 39, 40, 41], []]]) {
  const paletteTokens = [...expectedTokens, ...extraTokens].sort();
  const theme = JSON.parse(await readFile(new URL(import.meta.resolve(`@jnpll/elements-ui/collections/${id}/theme.json`)), "utf8"));
  assert.deepEqual(theme.palettes.map(palette => palette.element), elements);
  assert.ok(theme.palettes.some(palette => palette.id === theme.defaultPalette));
  for (const palette of theme.palettes) {
    const css = await readFile(new URL(import.meta.resolve(palette.stylesheet)), "utf8");
    const [light, dark] = css.split(/:root[^\n]+\.dark\s*\{/);
    assert.ok(dark, `${id}/${palette.id} must support dark mode`);
    assert.deepEqual(tokenNames(light), paletteTokens);
    assert.deepEqual(tokenNames(dark), paletteTokens);
    assert.ok(!css.includes("--radius:"), "Palettes must not change geometry");
  }
  await readFile(new URL(import.meta.resolve(`@jnpll/elements-ui/collections/${id}/theme.css`)), "utf8");
}
const cosmoThemeCSS = await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/cosmo/theme.css")), "utf8");
assert.match(cosmoThemeCSS, /--radius: 0\.125rem;/);
assert.match(cosmoThemeCSS, /--magnetar-n: #a50044;/);
assert.match(cosmoThemeCSS, /--magnetar-s: #004d98;/);
assert.doesNotMatch(cosmoThemeCSS, /backdrop-filter|stars-/, "Cosmo is flat: no glass and no starfield");
// Every Cosmo palette has the same neutral surfaces. Only the hue (primary) and destructive differ:
// destructive is amber in the Magnetar palettes and red in the others.
const cosmoCatalog = JSON.parse(await readFile(new URL(import.meta.resolve("@jnpll/elements-ui/collections/cosmo/theme.json")), "utf8"));
const neutralTokens = css => css.split("\n").filter(line => /^\s+--/.test(line) && !/--(primary|workspace|workspace-muted|workspace-border|destructive):/.test(line) && !/--primary-foreground:/.test(line)).join("\n");
let cosmoNeutrals;
for (const palette of cosmoCatalog.palettes) {
  const css = await readFile(new URL(import.meta.resolve(palette.stylesheet)), "utf8");
  cosmoNeutrals ??= neutralTokens(css);
  assert.equal(neutralTokens(css), cosmoNeutrals, `cosmo/${palette.id} must share the neutral surfaces`);
  assert.match(css, palette.id.startsWith("magnetar-") ? /--destructive: #7a5f00;[^]*--destructive: #edbb00;/ : /--destructive: #a93642;[^]*--destructive: #ff9aa3;/);
}
for (const pole of ["n", "s"]) {
  const css = await readFile(new URL(import.meta.resolve(`@jnpll/elements-ui/collections/cosmo/palettes/magnetar-${pole}.css`)), "utf8");
  assert.match(css, new RegExp(`--workspace: var\\(--magnetar-${pole}\\);`));
  assert.match(css, new RegExp(`\\[data-elements-theme="cosmo"\\] \\[data-elements-palette="magnetar-${pole}"\\]`), "Magnetar palettes can be scoped to part of a page");
}
// Each palette's catalog colors are the primary colors of its stylesheet, so a picker can draw a true swatch.
for (const theme of themeAPI.elementsThemes) {
  for (const palette of theme.palettes) {
    const css = await readFile(new URL(import.meta.resolve(palette.stylesheet)), "utf8");
    const declared = [...css.matchAll(/--(?:primary|primary-foreground):\s*([^;]+);/g)].map(match => match[1]);
    const [lightBackground, darkBackground] = [...css.matchAll(/^\s*--background:\s*([^;]+);/gm)].map(match => match[1]);
    const [lightBorder, darkBorder] = [...css.matchAll(/^\s*--border:\s*([^;]+);/gm)].map(match => match[1]);
    const pole = /^var\(--magnetar-([ns])\)$/.exec(declared[0])?.[1];
    const resolved = pole ? [...cosmoThemeCSS.matchAll(new RegExp(`--magnetar-${pole}: ([^;]+);`, "g"))].map(match => match[1]) : [declared[0], declared[2]];
    assert.deepEqual(palette.colors, { light: { primary: resolved[0], primaryForeground: declared[1], background: lightBackground, border: lightBorder }, dark: { primary: resolved[1], primaryForeground: declared[3], background: darkBackground, border: darkBorder } }, `${theme.id}/${palette.id} catalog colors must match its stylesheet`);
    assert.equal(themeAPI.paletteSwatchProps(palette).className, "palette-swatch");
    assert.equal(themeAPI.paletteSwatchProps(palette).style["--swatch-border-dark"], darkBorder);
  }
}
assert.match(styles, /\.palette-swatch \{[^]*to bottom right/, "styles.css must draw the palette swatch");
console.log(`Verified ${files.length} component exports, type declarations, root exports, and hooks.`);
