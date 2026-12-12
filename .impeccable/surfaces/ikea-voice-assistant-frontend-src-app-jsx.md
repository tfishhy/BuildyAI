---
version: 1
slug: "ikea-voice-assistant-frontend-src-app-jsx"
primary_target: "ikea-voice-assistant/frontend/src/App.jsx"
related_targets: ["ikea-voice-assistant/frontend/src/index.css"]
---

# Build screen (ikea-voice-assistant/frontend)

Scope: the single app screen of buildy. Mode: Operate. Audience and job per PRODUCT.md: a builder on the floor glancing at a propped phone or laptop; also must read cleanly on camera for a portfolio video. Constraint: the current step leads; parts and the full step list are one tap away. User chose a fusion of the rolled direction (Flat-pack Box) and Impeccable's pick (Wordless Booklet).

## Direction contract

THESIS: The screen is the assembly booklet lying on the box it came in. One white page, one step, read aloud. Refuses the category default of a glowing gradient voice orb over a three-panel dashboard of cards.

OWN-WORLD: Kraft carton field (#C9A676 family, fine corrugation flutes) framing one uncoated white page. Black one-colour print, line drawings at one stroke weight, a giant expanded numeral. Archivo only: expanded black for numerals, normal width for text. Yellow (#FFD23F) is the single light colour, used only for live voice state and warnings. Part IDs are the only label system.

STORY: The builder sees which step they are on from a metre away, hears it, says "next". If they need parts they tap the Parts tab printed on the carton; the page turns to the parts sheet. Nothing else competes.

FIRST VIEWPORT: Kraft field edge to edge. Top: lowercase "buildy" printed in black left, product name centre, "Parts 3/8" tab right. Centre: the white booklet page, about 70% of the width, holding a giant step numeral left and the step title, instruction and part callouts right. Bottom of the kraft: the voice button left (a black pill labelled with its state; it turns yellow while listening) with a one-line hint, step ticks and arrows right. Primary action: the voice button. When the step has a picture (a real manual page via pdf.js, or a Claude-drawn SVG), the picture takes the left column and the numeral sits above the title.

FORM: Fused assigned direction (grounded candidate 3, Flat-pack Box) with the pick (grounded candidate 1, Wordless Booklet). seed:e58aec3ef4928077. Signature move: the step picture on the booklet page, a real manual page or a line drawing in the booklet's one stroke weight, switchable when both exist. The die-cut voice button was built, then rejected by the user as ugly (2026-12-12) and replaced by the black/yellow state pill. Motion grammar: page turn between steps (one horizontal slide with ease-out), nothing else animates unprompted.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
