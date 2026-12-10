# Soulcraft brand, v2 ("Calm")

Chosen by Ed on 2026-12-10 (issue #57) from three mocks (A Calm, B Fiesta, C Eucalyptus). v1 "Eucalyptus & dusty rose" (Literata serif on bone, rounded cards, uppercase eyebrows) read as the generic AI-built look, so v2 follows Apple's restraint: white and soft grey grounds, the system font, one eucalyptus accent kept from v1 so the family tie to Wellmate survives. Built with the `frontend-design` and `apple-design` skills.

## 1. Colour tokens

Define exactly these in `:root`; use nothing else (tints via `color-mix()` are fine).

```css
:root{
  --white:      #FFFFFF;  /* page ground */
  --tile:       #F5F5F7;  /* alternate sections, tiles, form fields */
  --ink:        #1D1D1F;  /* headings, body */
  --muted:      #6E6E73;  /* secondary text */
  --hair:       #D2D2D7;  /* hairlines, chip borders */
  --accent:     #2C6A64;  /* eucalyptus: links, kickers, buttons */
  --accent-hover:#245752;
  --accent-soft:#E3EEEC;  /* focus halo, badge fill */
  --night:      #1D1D1F;  /* the one dark tile, dark sections on thanks.html */
  --on-dark:    #F5F5F7;
  --on-dark-muted:#A1A1A6;
  --accent-on-dark:#8FD3C9;
  --photo:      #E8E2D2;  /* matches the portrait's own backdrop exactly */
}
```

Section rhythm: hero white, services white, chat grey, podcast white, Path grey, join white, footer grey. One dark surface only: the first service tile.

Contrast pairs are listed and checked in `tools/contrast.mjs` (all AA). Muted text is never placed on `--photo`.

## 2. Typography

- One family: the **system font** (`-apple-system`, SF Pro on Apple devices, Segoe UI on Windows). No webfont download; it ships optical sizing and is the fastest option.
- Tracking is size-specific: h1 `-0.035em`, h2 `-0.03em`, h3 `-0.015em`, body near 0.
- Scale: h1 `clamp(2.6rem, 6.4vw, 4.75rem)` / 1.04 / 700 · h2 `clamp(2rem, 4.6vw, 3.25rem)` / 1.06 / 700 · h3 1.3125rem / 600 · body 1.0625rem / 1.5 · section intros `clamp(1.125rem, 1.8vw, 1.3125rem)` in muted.
- `.eyebrow` is a short kicker: sentence case, 1.0625rem, 600, accent colour. No uppercase, no rule before it, no middle dots.
- No italic accents inside headlines or sentences. No arrows after link or button text.
- The wordmark keeps its Literata roman + italic form (section 5); it is an outlined SVG, so it needs no webfont.

## 3. Shape, surface, motion

- Buttons: pill, solid accent with white text, 500 weight; hover `--accent-hover`; press `scale(.97)`. Secondary: grey `--tile` fill. Small variant in the nav.
- Tiles and cards: `--tile` on white or white on grey, radius 28 px (large) or 18 px (the three hats), no border, no shadow. Services are a bento grid (4+2, 3+3 columns of 6), the first tile dark.
- Inputs: 12 px radius, grey fill, no border; on focus white fill, accent border and a 4 px `--accent-soft` halo.
- Nav: translucent white layer with `backdrop-filter: saturate(180%) blur(20px)`, content scrolls under it; no bottom border.
- Motion: only in answer to a person (hover scale 1.015 on the hats, press scale on buttons), spring easing `cubic-bezier(.2,.8,.2,1)`. Nothing moves on its own. All off under `prefers-reduced-motion`.

## 4. Icons

- One set, outline, 1.75 px stroke, round caps and joins, 24 px grid, `currentColor`. Base on Lucide (MIT), hand-adjusted to feel drawn. Inline `<svg aria-hidden="true">` with a visible text label, never icon-only controls.
- The chat list uses an outline check-circle in accent. Numbers only for real sequences.
- Social: Spotify, Apple Podcasts, YouTube, Instagram, port the paths from wellmate.me, recolour via `currentColor`.

## 5. Logo, wordmark only (chosen: "roman + italic halves")

- **No pictorial mark.** The logo is the word set in Literata 500: `Soul` in roman + `Craft` in italic with a capital C (Ed, 2026-10-05), no space, no colour change, ink on light / bone on dark. Letter-spacing −0.01em. Example: <span>Soul<em>Craft</em></span>. The written name in prose stays "Soulcraft".
- Provide `assets/logo.svg` (text converted to outlines so it does not depend on the webfont), plus `assets/logo-on-dark.svg`.
- **Exact settings, measured from the shipped asset on 2026-10-05 and used to regenerate it:** Literata variable, **weight 400**, **opsz 36**, tracking **-0.02em**. (This paragraph previously said 500 and -0.01em; the asset never matched that, so the asset won.) Regenerate with `fontkit`: lay out `Soul` in the roman and `Craft` in the italic, advance by `xAdvance + (-0.02 x unitsPerEm)` between glyphs, union the glyph paths, and wrap in `<g transform="scale(1,-1)">` with `viewBox="0 -maxY width height"` taken from the real ink box. Resulting ratio 4.262:1.
- The wordmark also exists as `assets/logo-email.png` and `assets/logo-email-on-dark.png` (both **exactly 680x168**, the wordmark fitted inside with padding). Keep that canvas size: emails already in inboxes hardcode `width="150" height="37"` and `width="116" height="29"`, so changing the aspect ratio would squash the logo in mail already sent.
- **Favicon / app icon** (a wordmark does not read at 16 px): a rounded square (radius 22%) filled euc, with a single Literata italic lowercase **s** in bone centred, optically sized to ~62% of the tile. `assets/favicon.svg`, `assets/apple-touch-icon.png` (180 px), and `assets/og.png` (1200×630: wordmark large on bone, tagline in Karla beneath, a rose rule between them, the favicon tile small in a corner).
- Nav uses the wordmark at 26 px height, footer at 22 px; both the ink version on light grounds (v2). `logo-on-dark.svg` stays for the emails.

## 6. Imagery & decoration

- Only the portrait (`assets/portrait.jpg`) and the Path Collective logo. No stock photos, no illustrations of robots/circuits/laptops.
- Portrait treatment (v2): set inside the hero panel on `--photo`, which matches its own backdrop, so the cut-out reads as one surface. No arcs, no frames.
- Real photos of Ed's sessions and events are the next upgrade; they go in the hero panel or a full-width band, never stock.

## 7. Voice (for layout decisions; copy is fixed in CONTENT.md)

Short lines. One idea per card. Numbers are plain (`30 minutes`, `five more hours`). No prices on the page (v2). Headings are sentences, not titles. The page should feel like a calm person explaining what they do, not a brochure.
