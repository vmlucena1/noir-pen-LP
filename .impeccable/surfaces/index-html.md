---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

## Landing page — NOIR PEN NP-001

**Platform**: Web · Static HTML · Single-file
**Visitor mode**: Browsing — first-time visitors discovering the product

### Audience and job

Designers, architects, and writers who buy instruments not objects. They are skeptical of luxury claims and responsive to material precision. They are deciding whether NOIR PEN's visual language matches its stated engineering intent.

### Action

Reserve NP-001 for $280. The page exists to earn that click by converting skepticism into desire through typographic precision.

### Proof required

- Weight (28g) and grip geometry (12.0mm) as felt evidence, not marketing claims
- Material designation (Al 6061-T6) with explanation of what the temper means
- Nib specification (Ir 0.5mm) as a technical commitment
- Complete specification table: all 15 dimensions

### Constraints

- Stack: static HTML · CDN (Inter, GSAP 3.12.2 + ScrollTrigger) · no build step
- Brand colors: #000000 / #FFFFFF only — no accent colors
- Brand font: Inter (weights 100, 300, 400 only)
- No product photography; no imagery
- Single black ink: the page reinforces the pen's one commitment

## Direction contract

### THESIS

Type as architecture. NOIR PEN at 240px flush left-bottom refuses the floating-product hero every luxury pen brand ships. The grid IS the product. The name occupies space at the scale of a building sign — it claims the viewport as territory, not as logo.

### OWN-WORLD

Two materials: #000000 ground, #FFFFFF text at four opacity stops (1.0 primary / 0.60 body / 0.30 labels / 0.07 ghost). No accent color — the design refuses every decoration that cannot be expressed as text weight and position.

Typography: Inter weight 100 at display scale (240px), weight 100 at section scale (40–72px), weight 300 at body (14–15px), weight 400 for tracked uppercase labels (11px). Letter-spacing: –0.04em for display, –0.02em for section heads, 0.3–0.5em for all labels. Monospace (Courier New) for all numeric specifications — the pen's precision is typeset in the precision face.

Grid: five mathematical column lines at x = 240, 480, 720, 960, 1120 px on 1440 canvas, running floor-to-ceiling at 0.03 opacity. Right panel: 320 px fixed, border-left at 0.08 opacity. Outer gutters: 60 px. No decorative elements, no icons, no imagery.

Rules: 1 px at rgba(255,255,255,0.08) only. Section dividers, spec rows, panel borders — all the same weight and opacity.

### STORY

Visitor lands → NOIR at full-bleed scale makes a territorial claim → PEN ghost below reads as an echo, not a logo → "WRITE IN BLACK" at whisper scale is the brand's one declarative sentence → right-panel specs give the visitor something to read while the type settles → scroll begins the grid's argument → Mechanism: weight, geometry, nib — three physical claims without photography → Material: Al 6061-T6 becomes a belief, not a spec → Precision table closes the technical case → Voices: short, laconic, from people who write for a living → Acquire: $280 at 180px declares the price at the scale of a commitment.

### FIRST VIEWPORT

- NOIR: Inter weight 100, clamp(80px, 16.67vw, 240px), left: 60px, flush bottom of content area, tracking –0.04em
- PEN: same spec but rgba(255,255,255,0.07), margin-top –0.06em so it bleeds below viewport
- Tagline: "Write in Black" — Inter weight 300, 11px, tracking 0.5em, uppercase, rgba(255,255,255,0.40), positioned above NOIR
- Right panel: 320px × (100vh – 72px nav – 80px footer), border-left 0.08, vertically centered specs + $280 CTA
- Nav: 72px fixed, border-bottom 0.08, "Noir Pen" 11px tracked caps left, three links 11px 0.3 opacity right
- Footer strip: 80px, border-top 0.05, three datums in 11px tracked at 0.18 opacity, "01" counter at 48px 0.05 opacity
- Grid lines: five lines, opacity 0.03, full height between nav and footer
- Entrance: grid lines draw top-to-bottom, NOIR sweeps in from y+60 with letter-spacing decompressing, spec panel slides from x+24

### FORM

Swiss International Style / Neue Grafik — position #1 on ordered grounded list. SEED REFERENCE: seed:fffb5feaef65e526

### FINISH

Unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
