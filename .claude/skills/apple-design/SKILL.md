---
name: apple-design
description: Apple-inspired web design system — photography-first, near-invisible UI, a single Action Blue (#0066cc) accent, SF Pro / Inter typography with tight negative letter-spacing, alternating full-bleed light/dark tiles, pill CTAs and one product-only drop-shadow. Use when the user asks for an "Apple style", "Apple-like", "minimal premium", "clean product showcase" website, landing page, product page or UI, or says "use DESIGN.md" / "apple-design".
---

# Apple Design

Build web pages and UI in the visual language documented in `references/DESIGN.md` (a third-party analysis of apple.com, from VoltAgent/awesome-design-md). It is a style reference, not an official Apple document.

## Workflow

1. Read `references/DESIGN.md` before writing any code. The YAML front matter (lines 1–274) holds the exact tokens: `colors`, `typography`, `rounded`, `spacing`, `components`. The prose below it explains how to use them.
2. Turn the tokens into CSS variables (or a Tailwind theme) first, then build components that only reference those variables — never inline hex values.
3. Lay the page out as a stack of full-bleed tiles, each about one viewport tall: headline, one-line tagline, up to two pill CTAs, a large product/hero image. Alternate light (`canvas` / `canvas-parchment`) and dark tiles — the color change is the section divider.
4. Check the result against the rules below and the "Do's and Don'ts" section of DESIGN.md before finishing.

## Non-negotiable rules

- One accent only: Action Blue `#0066cc` for every link, CTA and focus ring on light surfaces; `#2997ff` only on dark tiles. No second brand color.
- Typography: display headlines weight 600 with negative letter-spacing; body 17px / 400 / line-height 1.47. Weight ladder is 300 / 400 / 600 / 700 — never 500.
- Font stack: `system-ui, -apple-system, BlinkMacSystemFont, "Inter", sans-serif`. Load Inter from Google Fonts as the off-Apple fallback (see "Note on Font Substitutes").
- No decorative gradients, borders or shadows on chrome. The only shadow is `rgba(0, 0, 0, 0.22) 3px 5px 30px`, and only under product imagery resting on a surface.
- Radii: `rounded.sm` for compact utility buttons, `rounded.lg` (18px) for utility cards, `rounded.pill` for primary CTAs. Full-bleed tiles are never rounded.
- Buttons press with `transform: scale(0.95)`.
- Navigation: slim black global nav plus a frosted sub-nav (`backdrop-filter: saturate(180%) blur(20px)`) with a right-aligned primary CTA.
- Responsive: follow the breakpoints, 44px minimum touch targets and collapsing strategy in DESIGN.md's "Responsive Behavior".

## Branding boundary

Use the style, not Apple's identity. Never use the Apple logo, Apple product names or photos, or copy that implies the site belongs to Apple. Fill the layout with the client's own brand name, logo, products and imagery; if a client logo or reference photo is provided, keep it unchanged.

## Gaps to fill yourself

DESIGN.md does not document form validation/error states, hover states or dark-mode variants of utility cards. Derive them from existing tokens (e.g. error text in a muted red at body size, focus ring in Action Blue) and keep them as quiet as the rest of the system.
