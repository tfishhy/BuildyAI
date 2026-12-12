---
name: buildy
description: A hands-free voice assistant for flat-pack assembly, shown as the booklet lying on the box it came in.
colors:
  kraft: "#C9A676"
  ink: "#1B1916"
  ink-kraft: "#3D2F1C"
  paper: "#FBFAF6"
  ink-2: "#4A4740"
  ink-3: "#6E6A61"
  rule: "rgba(27, 25, 22, 0.14)"
  light: "#FFD23F"
  light-tint: "#FFF3C4"
typography:
  display:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(160px, 27vw, 400px)"
    fontWeight: 900
    lineHeight: 0.76
    letterSpacing: "-0.05em"
    fontVariation: "'wdth' 125"
    fontFeature: "'tnum' 1"
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(44px, 6vw, 92px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(26px, 2.4vw, 36px)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(17px, 1.35vw, 20px)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.35
    fontFeature: "'tnum' 1"
  wordmark:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
rounded:
  plate: "2px"
  page: "3px"
  label: "6px"
  soft: "10px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  voice-pill:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "64px"
    padding: "0 28px 0 10px"
  voice-pill-listening:
    backgroundColor: "{colors.light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "64px"
  carton-tab:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "38px"
    padding: "0 16px"
  carton-tab-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.kraft}"
    rounded: "{rounded.pill}"
    height: "38px"
  step-arrow:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  step-arrow-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.kraft}"
  booklet-page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.page}"
    padding: "clamp(28px, 4vw, 64px)"
  caution:
    backgroundColor: "{colors.light-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.soft}"
    padding: "14px 16px"
  figure-switch-option:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    height: "30px"
    padding: "0 14px"
  figure-switch-option-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  part-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.soft}"
    padding: "12px 10px"
  notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.label}"
    padding: "12px 12px 12px 18px"
---

# Design System: buildy

## Overview

**Creative North Star: "The Booklet on the Box"**

The screen is the assembly booklet lying on the carton it came in. A kraft board field, faintly corrugated, runs edge to edge; on it sits one uncoated white page holding one step. Everything is printed in a single black ink, the way a flat-pack manual is: line drawings at one stroke weight, a giant expanded numeral, plain Archivo text. The carton itself carries the chrome, printed straight onto the board: the lowercase wordmark, the product name, the Parts tab, and at the bottom edge the voice pill and step ticks.

The system is built for a glance from a metre away. Density is deliberately low: one numeral, one title, one instruction, a few part callouts. The step picture, either a real manual page rendered from the PDF or a line drawing in the booklet's stroke weight, sits on the page like a printed plate. Motion is a single grammar: the page turns horizontally between steps, and nothing else moves unless something is happening (voice listening, a drawing being made).

Yellow is the only light in the world. It appears when the assistant is live and when a step carries a caution, and nowhere else. The category default it refuses is a glowing gradient voice orb floating over a dashboard of cards.

**Key Characteristics:**
- Kraft carton field with fine vertical flutes and one soft fall of light across it.
- One white booklet page, barely lifted off the board.
- One-colour black print; line art at one stroke weight.
- Archivo as the only face, using its width axis: expanded black for numerals and display, normal width for reading.
- Yellow (#FFD23F) as the single light colour, reserved for live voice and cautions.
- Part IDs and counts are the only label system; no eyebrows or section kickers.

## Colors

A printed-matter palette: corrugated board, uncoated paper, one black ink and one signal yellow.

### Primary
- **Signal Yellow** (light): the one light colour. Fills the voice pill while listening, colours the mic glyph and connecting spinner, borders cautions, and is the text-selection colour. It is a state, not a decoration.
- **Caution Tint** (light-tint): the pale yellow ground of caution notes on the page, always paired with a Signal Yellow border.

### Neutral
- **Carton Kraft** (kraft): the full-bleed field everything sits on, and the text colour of pressed ink controls on the carton (an ink fill knocks the kraft back out).
- **Press Black** (ink): all primary text, line drawings, the voice pill at rest, outlines of carton controls, step ticks and part marks. A warm near-black, never pure #000.
- **Board Brown** (ink-kraft): secondary text printed on kraft (product name, voice hint), tinted from the board so it reads as ink soaked into cardboard.
- **Booklet White** (paper): the booklet page, the notice label, the active segment of the figure switch, and text on the black voice pill.
- **Soft Ink** (ink-2): secondary text on paper: step instructions, cover lede, part names, tools list.
- **Faint Ink** (ink-3): tertiary text on paper: folio, part IDs, callout sub-labels, waiting states.
- **Hairline** (rule): 14% ink. Dividers, the manual-page plate border, the dashed outline of a pending drawing.

### Named Rules
**The One Light Rule.** Yellow means "live" or "careful". It appears only on the voice control in an active state, on cautions, and on selection. Never use it for emphasis, links, hover, or decoration.

**The One Ink Rule.** Everything printed is Press Black or a tint of it. Interaction washes are ink at low alpha (5 to 8% for hover, 35% for a tick hover), never a new hue.

## Typography

**Display Font:** Archivo variable (wdth 62 to 125, wght 100 to 900), self-hosted, with -apple-system, Segoe UI fallback
**Body Font:** Archivo, normal width
**Label/Mono Font:** Archivo, with tabular figures

**Character:** One grotesque stretched across its width axis does all the work. Expanded heavy cuts read as the stamped numerals and headings of a flat-pack manual; normal-width regular text reads calmly at arm's length.

### Hierarchy
- **Display** (900, wdth 125, clamp(160px, 27vw, 400px), 0.76): the step numeral, the single loudest thing on screen. Shrinks to clamp(110px, 12vw, 190px) above the title when a step picture takes the left column, and to 96 to 112px on phones.
- **Headline** (800, wdth 112, clamp(44px, 6vw, 92px), 0.95, max 9ch): the cover heading. The parts sheet heading uses the same cut at clamp(32px, 3.4vw, 48px).
- **Title** (700, clamp(26px, 2.4vw, 36px), 1.12, balanced wrap): the step title.
- **Body** (400, clamp(17px, 1.35vw, 20px), 1.55, max 46ch): step instructions and cover lede.
- **Label** (600, 13px, tabular): folio, part IDs, figure switch, callout sub-labels.
- **Wordmark** (800, wdth 118, 26px, -0.03em): "buildy", always lowercase, printed top-left on the carton.

Counts (callout quantities 22px/800, part quantities 24px/800, Parts tab tally) use tabular figures so they do not jitter as they change.

### Named Rules
**The One Face Rule.** Archivo is the only typeface. Contrast comes from its width and weight axes, never from a second family.

**The Stretch Means Print Rule.** Expanded widths (112 to 125) are for numerals, the wordmark and headings only. Reading text stays at normal width.

## Layout

The shell is a three-row grid filling the viewport: carton print strip on top, the booklet page in the middle, the deck at the bottom. Side gutters are clamp(16px, 3vw, 48px) and the shell caps at 1360px; the page caps at 1120px and is centred, with a minimum height of min(600px, 100dvh minus 240px).

The top strip is a 1fr / auto / 1fr grid: wordmark left, product name centred, Parts tab right. The step spread is two columns at 0.9fr / 1.1fr with a clamp(24px, 4vw, 72px) gap: numeral (or picture) left, copy right. The parts sheet is an auto-fill grid of 210px-minimum rows with 8px / 20px gaps.

Spacing steps run 8, 12, 16, 24 and 32px; component gaps sit at 12px, section breaks inside the page at 28 to 32px.

At 760px and below the product name is hidden, the spread collapses to one column and reorders to numeral, title, picture, instruction, callouts, caution. The deck becomes a sticky kraft strip at the bottom with safe-area padding; the step ticks stretch to the full width.

## Elevation & Depth

Depth is physical and minimal: paper resting on board. The booklet page carries a tight contact shadow plus a long soft fall, both tinted warm brown from the kraft rather than grey. The voice pill sits slightly proud of the carton, and the notice label floats above everything. Nothing else casts a shadow; carton controls are printed flat with outlines.

### Shadow Vocabulary
- **Page rest** (`box-shadow: 0 1px 1px rgba(70, 45, 10, 0.18), 0 22px 44px -22px rgba(70, 45, 10, 0.55)`): the booklet page on the board.
- **Pill lift** (`box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08) inset, 0 10px 24px -12px rgba(40, 25, 5, 0.7)`): the voice pill.
- **Label float** (`box-shadow: 0 14px 30px -12px rgba(40, 25, 5, 0.5)`): the notice label pinned to the top of the screen.
- **Segment lift** (`box-shadow: 0 1px 3px rgba(40, 25, 5, 0.18)`): the active option of the figure switch.
- **Deck edge** (`box-shadow: 0 -10px 24px -16px rgba(70, 45, 10, 0.6)`): the sticky deck on phones only.

### Named Rules
**The Warm Shadow Rule.** Shadows are brown, tinted from the board (rgba 70, 45, 10 or 40, 25, 5). Grey or black shadows break the material.

## Shapes

Paper is nearly square-cornered (3px page, 2px manual plate); the printed carton controls are full pills and circles with 2px ink outlines; soft rows and notes on the page use 10px corners; the notice label uses 6px. Line art is drawn on a 48-unit grid at a 1.6 stroke with round caps and joins, and generated drawings are forced to non-scaling stroke so the weight stays constant at any size. State marks are printed geometry: a 12px ring that fills when a part is found, step ticks as 8px outlined bars that fill when done and thicken to 12px for the current step.

## Components

### Voice Pill
The primary action, printed bottom-left of the carton.
- **Shape:** full pill (999px), 64px tall (56px on phones), with a 44px round icon well on the left.
- **Rest / Connecting:** Press Black fill, Booklet White label, the mic glyph or spinner in Signal Yellow inside a 12% white well.
- **Listening:** the whole pill turns Signal Yellow with black text; the icon well inverts to black with a yellow glyph.
- **Speaking:** pill stays black; the icon well turns yellow and shows four animated level bars.
- **Hover / Active:** lifts 1px on hover, scales to 0.97 on press. Colour changes ease over 280ms.
- A one-line hint in Board Brown sits beside it, announced politely to screen readers.

### Carton Tab and Step Arrows
Outlined controls printed on the board.
- **Tab:** 38px pill, 2px ink outline, 14px/700 tabular tally ("Parts 3/8"). Hover adds an 8% ink wash; pressed fills with ink and knocks the text out to kraft.
- **Arrows:** 44px circles, 2px ink outline; hover fills ink with kraft glyph. Disabled at 30 to 35% opacity.
- **Step ticks:** a row of 30px hit targets, each drawing an outlined 8px bar; done fills ink, current fills and grows to 12px.

### Booklet Page
- **Corner Style:** 3px.
- **Background:** Booklet White on kraft.
- **Shadow Strategy:** Page rest (see Elevation).
- **Internal Padding:** clamp(28px, 4vw, 64px).
- A tabular folio ("3 / 12") sits bottom-right in Faint Ink. Between steps the content slides 28px in the travel direction and fades in over 520ms.

### Step Picture
The signature component: the step's picture printed on the page as a plate.
- **Manual page:** the real manual page rendered by pdf.js onto a canvas, pure white, with a 1.5px Hairline border and 2px corners. Shows "Opening the manual…" while loading.
- **Drawing:** a Claude-drawn line SVG in the booklet's one stroke weight, contained top-left.
- **Pending:** a 4:3 dashed Hairline box (10px corners) with a slowly breathing "Drawing step N…" line.
- **Switch:** when both exist, a segmented control sits under the picture: a 7% ink trough, 30px pill options at 13px/600 in Soft Ink, the active option lifted on Booklet White with Press Black text.

### Part Callouts and Parts Sheet
- **Callout:** a 44px hardware line drawing beside a bold tabular quantity (22px/800) and a 13px part ID in Faint Ink.
- **Part row:** a borderless button, 10px corners, 5% ink wash on hover. Quantity at 24px/800 with the printed ring mark; name in Soft Ink, ID in Faint Ink. Found parts fill the ring and strike the name through.
- **Tools:** a single line under a Hairline rule, each tool a small drawing plus its name.

### Caution
- **Style:** Caution Tint ground, 1.5px Signal Yellow border, 10px corners, 14px/16px padding, 15px/500 text, max 52ch, with a leading warning glyph.

### Notice
A printed label pinned top-centre: Booklet White, 6px corners, Label float shadow, 15px/500 text, with a small outlined pill button for its action. Enters with the same slide as the page turn.

## Do's and Don'ts

### Do:
- **Do** keep exactly one booklet page on the kraft field, holding one step at a time.
- **Do** reserve Signal Yellow (#FFD23F) for live voice states, cautions and selection.
- **Do** get hierarchy from Archivo's width and weight axes: expanded 900 for the numeral, normal-width text for reading.
- **Do** draw every line illustration on the 48 grid at one stroke weight (1.6) with round caps, in currentColor.
- **Do** tint shadows and secondary text on kraft from the board's brown.
- **Do** use the page turn (horizontal 28px slide, 520ms, cubic-bezier(0.16, 1, 0.3, 1)) as the only unprompted motion, and drop it under reduced motion.
- **Do** set every count in tabular figures.

### Don't:
- **Don't** build a glowing gradient voice orb or a dashboard of cards; the voice control is the black pill that turns yellow.
- **Don't** add a second accent colour or a second typeface.
- **Don't** use grey or black shadows, or stack more than one page on the board.
- **Don't** add eyebrows or section kickers; part IDs and counts are the only labels.
- **Don't** use pure black (#000) for ink or pure white for the page; pure white belongs only to the real manual page plate.
