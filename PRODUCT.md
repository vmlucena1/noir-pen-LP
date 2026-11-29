# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS — single `index.html`, no build step, no framework. Libraries loaded via CDN: Three.js r128, GSAP 3.12.2 + ScrollTrigger, Inter (Google Fonts).

## Users

**Portfolio audience (primary):** Developers, designers, and hiring managers evaluating the author's front-end and motion design skills. They look at visual craft, 3D WebGL execution, scroll animation fluency, and code quality.

**Fictional product buyers (in-world):** Luxury stationery enthusiasts across four overlapping segments — creative professionals (writers, journalists, editors), designers and architects who sketch with ink, collectors of premium writing instruments (Montblanc, Lamy, Pilot tier), and executives seeking a distinctive everyday-carry or corporate gift. All share a willingness to pay $200–$400 for a writing instrument they will keep for years.

## Product Purpose

NOIR PEN is a fictional luxury rollerball pen used as the subject of a portfolio landing page. The page exists to demonstrate premium dark-web aesthetics, Three.js programmatic 3D, GSAP scroll-driven animation, and responsive layout — not to sell a real product. Its success is measured by the visual impression it makes on a portfolio reviewer, not by conversion.

## Positioning

The in-world product claim: a writing instrument that disappears into the hand because every dimension — grip circumference, weight distribution, nib pressure — was optimized for 3-hour sessions, not shelf presence. No ornament without purpose. The landing page's portfolio claim: an end-to-end luxury dark WebGL experience built in a single HTML file with no bundler.

## Operating Context

The page is opened directly in a browser (`file://` or static host). No server-side logic, no database, no authentication. CDN availability is assumed; offline use is not a goal. The Three.js canvas is `position: fixed`, rendering behind all HTML content; GSAP ScrollTrigger drives the pen rotation and section entrance animations.

## Capabilities and Constraints

- Single-file delivery (`index.html`): all CSS and JS are inline.
- 6 sections in order: Hero, Features, Story, Showcase, Testimonials, Buy.
- Three.js pen: programmatic geometry only (CylinderGeometry, ConeGeometry, TorusGeometry, BoxGeometry, SphereGeometry) — no `.glb` or `.obj` assets.
- 300-particle field: `THREE.Points` with per-frame drift and boundary wrapping.
- Scroll animation: pen rotates 0 → 2π (Y) with ±15° oscillation (X) from Hero → Features via GSAP ScrollTrigger scrub.
- Section animations: fade-in + slide-up (`opacity`, `transform` only), `once: true`.
- Mobile breakpoints: 768px (two-column features, single-column story/testimonials) and 480px (single-column features/specs).
- Canvas resizes on `window.resize`.
- No checkout, no form, no real payment flow. The "Buy Now" CTA is `<a href="#">`.
- Fictional specs: $280 price, 28g / 36g posted, 138mm / 160mm posted, 12mm grip, 14mm barrel, International cartridge/converter.

## Brand Commitments

- **Name:** NOIR PEN (all-caps display treatment)
- **Tagline:** "Write in Black"
- **Color system:** #000000 background, #FFFFFF text — no accent color. Hierarchy via opacity only.
- **Voice:** Understated, precise, declarative. Short sentences. No adjective stacking. No exclamation marks. The product speaks for itself.
- **Typography:** Inter, ultra-light (100–200) for headlines and decorative text, light (300) for body.

## Evidence on Hand

Fictional content only. No real photography, no real testimonials, no real customers, no real certifications. All specs, quotes, and reviewer attributions are placeholder copy. Future work must not present this content as factual outside the portfolio context.

## Product Principles

1. **Purpose over ornament.** Every element — visual or functional — earns its place. Remove anything that only decorates.
2. **The material is the message.** The page's own craft (3D, motion, restraint) is the product demo. The pen is the vehicle, not the point.
3. **Precision at every scale.** Ultra-light type, tight kerning, controlled opacity ramps, and millimeter-specified pen geometry signal the same design sensibility as the in-world product.
4. **Black is a decision, not a default.** The monochrome palette is a commitment, not a placeholder for color. Hierarchy comes from space, weight, and opacity — never from hue.
5. **Single-file, no excuses.** The build constraint is the constraint. No bundler, no framework, no shortcuts — only clean, readable inline code.
