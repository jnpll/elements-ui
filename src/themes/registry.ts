import alpha from "../collections/alpha/theme.json" with { type: "json" };
import britanniae from "../collections/britanniae/theme.json" with { type: "json" };
import cosmo from "../collections/cosmo/theme.json" with { type: "json" };
import pantheon from "../collections/pantheon/theme.json" with { type: "json" };

/** The colors that identify a palette: its primary and the label on it, its page background, and its border. */
export interface ElementsPaletteSwatch { primary: string; primaryForeground: string; background: string; border: string }
export interface ElementsPalette {
  id: string;
  name: string;
  stylesheet: string;
  modes: readonly string[];
  element?: number;
  /** The palette's identifying colors in each mode, the same values as its stylesheet. A picker can show them without loading the palette. */
  colors?: { light: ElementsPaletteSwatch; dark: ElementsPaletteSwatch };
}

/**
 * Props that draw an element as a swatch of a palette, in light and dark mode, whatever theme
 * is active: for a palette picker's buttons. The swatch is split on the diagonal: the palette's
 * primary color above, its background color below, and its border color around it. The label
 * takes the primary's label color, so keep it in the upper part. `--swatch-split` moves the
 * division (default 70%). The styles are the `palette-swatch` class in styles.css. Empty for a
 * palette without catalog colors.
 */
export function paletteSwatchProps(palette: ElementsPalette): { className?: string; style?: Record<string, string> } {
  if (!palette.colors) return {};
  const { light, dark } = palette.colors;
  return {
    className: "palette-swatch",
    style: {
      "--swatch-primary": light.primary,
      "--swatch-foreground": light.primaryForeground,
      "--swatch-background": light.background,
      "--swatch-border": light.border,
      "--swatch-primary-dark": dark.primary,
      "--swatch-foreground-dark": dark.primaryForeground,
      "--swatch-background-dark": dark.background,
      "--swatch-border-dark": dark.border,
    },
  };
}
export interface ElementsTheme {
  id: string;
  name: string;
  defaultPalette: string;
  palettes: readonly ElementsPalette[];
}
export interface ElementsThemeSelection { theme: string; palette: string }
export const elementsThemes: readonly ElementsTheme[] = [alpha, britanniae, cosmo, pantheon];
export const defaultThemeSelection: ElementsThemeSelection = { theme: "alpha", palette: "000" };
export const elementsThemeStorageKey = "elements-design-selection";

export function resolveThemeSelection(
  value: unknown,
  themes: readonly ElementsTheme[] = elementsThemes,
  fallback: ElementsThemeSelection = defaultThemeSelection,
): ElementsThemeSelection {
  const original = typeof value === "object" && value !== null ? value as Partial<ElementsThemeSelection> : {};
  const candidate = original.theme === "portfolio" && original.palette === "base" && !themes.some(theme => theme.id === "portfolio")
    ? { theme: "alpha", palette: "001" }
    : original.theme === "alpha" && (original.palette === "base" || original.palette === "neutral")
      ? { theme: "alpha", palette: "000" }
      : original;
  const selected = themes.find(theme => theme.id === candidate.theme);
  const theme = selected ?? themes.find(theme => theme.id === fallback.theme) ?? themes[0];
  if (!theme || !theme.palettes.some(palette => palette.id === theme.defaultPalette)) {
    throw new Error("An Elements theme registry must contain themes with valid default palettes.");
  }
  const palette = selected ? candidate.palette : fallback.palette;
  return { theme: theme.id, palette: theme.palettes.some(item => item.id === palette) ? palette! : theme.defaultPalette };
}
