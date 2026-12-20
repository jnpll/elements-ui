# Theme collections

Each folder is a design style. `alpha` is the original Elements theme.

`britanniae` is a serif-led, crafted theme with a subtle paper-grain background.
Its Arthur, Guinevere, Merlin, Percival, Lancelot, and Galahad palettes occupy
the six alkaline earth metal tiles. Alpha remains at Hydrogen.

`cosmo` is a dense working theme drawn like an instrument: flat surfaces,
squared corners, ruled tables, and small mono labels. It has nine palettes.
Astral, Solar, Lunar, Nebular, Quasar, Pulsar, and Stellar use the seven
noble-gas tiles. Magnetar N and Magnetar S have no tile yet. Host apps can load
Geist and Geist Mono to use the preferred faces; the theme includes local
fallbacks.

Every Cosmo palette has the same neutral surfaces and one hue of its own. The
hue is the palette's primary color and its identity color, which is held in four
extra tokens: `--workspace`, `--workspace-foreground`, `--workspace-muted`, and
`--workspace-border`. The theme uses the identity color for the active sidebar
section and page tab, for focus (a solid line, a translucent glow, and the
control's icon and label), and for a faint vignette on the sidebar. Each hue is
deep in light mode, so that a white label and colored text stay readable, and
at full strength in dark mode. The neon hues show as neon in dark mode only.

| Palette | Light | Dark |
| -- | -- | -- |
| Astral | violet `#6446aa` | `#a67ef5` |
| Solar | bright orange `#b84300` | `#ff8a1f` |
| Lunar | turquoise blue `#0b7285` | `#22c3e6` |
| Nebular | pink `#c2187a` | `#ff6ec7` |
| Quasar | neon mint cyan `#00765c` | `#4dffd2` |
| Pulsar | neon lime green `#417505` | `#b0ff2e` |
| Stellar | black | white |
| Magnetar N | garnet `#a50044` | `#eb4d7b` |
| Magnetar S | blue `#004d98` | `#4c94ec` |

Destructive is a red (`#a93642`, `#ff9aa3` in dark mode) in every palette except
the two Magnetar palettes, where it is an amber (`#7a5f00`, `#edbb00` in dark
mode) so that it is not taken for Magnetar N's garnet. Magnetar N and Magnetar S
are a pair: an app can use them as the two workspaces of one product. Both of
their hues are also available under every palette as `--magnetar-n` and
`--magnetar-s`. Any Cosmo palette can be scoped to part of a page by setting
`data-elements-palette` on an inner element.

With a left `Sidebar` and a `SidebarInset`, Cosmo wraps the page in the sidebar's
tone from 768px up: a band above and to the right of the page and two rounded
corners. Set `--top-bar-height` on the wrapper when a sticky bar sits above the
page. `PageTabs` and the sidebar sections share one rounded item style.

Cosmo used glass panels and a drifting starfield up to version 0.5.0. Both are
gone. The `--cosmo-glass*` tokens remain as flat aliases so older host styles
keep working. `CosmoBackdrop` from `@jnpll/elements-ui/cosmo-backdrop` still
draws the animated `jnpl` shader backdrop for apps that mount it.

`pantheon` occupies the first thirteen transition-metal tiles with Apollo,
Artemis, Loki, Freya, Ishtar, Shiva, Kali, Hades, Amun-Ra, Anubis, Osiris,
Horus, and Isis. The remaining transition-metal tiles are open for later work.
All palettes define the same semantic tokens in light and dark modes.

`alpha` has two neutral monochrome palettes. `000` is the original flat Base
palette; `001` uses Apple-like glass material with pill controls, soft edge
highlights, and blurred floating surfaces. Both have light and dark modes.
Only destructive actions use red. Joshua Esca's portfolio keeps its paper,
artwork, and accent colors as app-specific overrides.

Import `themes.css` to load every bundled collection, or import `styles.css`
and a specific collection's `theme.css`. Set `data-elements-theme` and
`data-elements-palette` on the root HTML element. The `dark` class controls
appearance independently. Most collections keep structural treatment constant
across palettes. Alpha's `001` is an intentional material variant: it changes
surface and control treatment while keeping its colors monochrome.

- `theme.json` stores the versioned design contract and palette catalog. Each
  palette entry repeats its stylesheet's primary, primary label, background, and
  border colors in `colors`, so a picker can draw a swatch of a palette that is
  not loaded: primary above a diagonal, background below, in the palette's border. `npm test` checks that they
  match. `paletteSwatchProps` from `@jnpll/elements-ui/themes` turns them into
  props, and `ThemeSelector` draws each palette's button with them.
- `theme.css` stores structural tokens and palette-scoped material treatments.
- `palettes/*.css` stores only semantic color tokens in `:root` and `.dark`.
  Cosmo palettes add the four identity tokens.

All palettes of a theme must define the same tokens. Components retain semantic
HTML and Base UI interactions, using the shared radius scale, control sizes,
spacing utilities, and color tokens. Palettes must not alter markup. Alpha `001`
is the only palette that also changes component geometry and material treatment.
Host apps can override the documented font variables.

`@jnpll/elements-ui/styles.css` remains the backwards-compatible Alpha entry
point. New palette exports must be added to `package.json`.
