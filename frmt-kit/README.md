# frmt / development handoff

Keep frmt-kit at the project root, outside public. Extract the separate catalogue ZIP into catalogue/ so catalogue/catalogue.json and catalogue/images/ are siblings. Start with FIRST-TASK.md. Keep the references out of the production bundle.

## Source of truth

- **T5** — references/frmt-T5.png sets the overall proportions and typography. Open frmt-T5.html for the working type switcher, hover and grain study. Use T5 only. The guide headings and controls are internal. Use assets/frmt-logo.svg as supplied. Its letterforms are outlines. Orange corners are a separate layer.
- **N4b** — N4b.png shows the transparent camera navigation at rest and on hover. N4b-B1.png shows it on paper above the product grid. Use these icons and the fine divider with centre ticks even where T5 omits them. Set navigation in uppercase DM Mono, titles and body in Jost regular. Use the actual catalogue names and EUR prices.
- **A4** — A4.mp4 and A4.html demonstrate the scroll choreography only. Ignore their earlier type, nav and duplicate corner sets. Rebuild with semantic DOM and CSS. Never display the reference video or mockups as the homepage.
- **B1** — N4b-B1.png governs card proportions, spacing and the hover plus. Filter by featured and preserve catalogue order. Use the photo area as the frame target.
- **B3** — B3.png is for later Recommended combos. Its example products differ from the actual bundles. Use catalogue combo membership and priceCents when implementing. No final combo photography yet.

## Asset map

Copy the contents of assets/ to public/frmt/ including font licences. Copy starter CSS into the app and import globally. Inline the SVG icons to inherit currentColor. The separate catalogue images go in public/images/ with URL paths formed by prefixing the gallery src with a slash. Keep JSON in source. No external services required.

window.webp is the clean temporary hero. Use cover, horizontal focal point 50% desktop and about 69% mobile. Preserve the mug. Editorial photography should feel like natural light, warm stone, olive glass and silver with quiet shadows. The product photos and hero can be replaced without changing layout.

## Behaviour

- Start full bleed with white nav, white title “Everyday objects.” and underlined “Shop collection ↗” over shaded edges. Sticky hero stage spans one viewport with one extra viewport of scroll. Let p be smoothstep of clamped progress. End with side margins 6.1vw, top 14svh, bottom 20.5svh. Mobile targets 5.5vw, 10svh and 22svh. Adjust to fit copy. Switch text to graphite as paper clears it. Release into the grid. Reverse on scroll up. No scroll hijacking.
- One frame on the entire page. Idle on logo. Transfer to photo during shrink, then logo when photo exits. Hover or keyboard focus overrides idle. On leave wait 120ms, cancelling on re-entry. Use one fixed aria-hidden .frmt-frame at body level, measure viewport rectangles, apply translate and dimensions. Add .move during target switches for 220ms easing. Remove .move for continuous scroll tracking. Allow 6px clearance for controls and 3px for cards. Recalculate after fonts load, layout changes and scrolling. Keep independent focus outlines.
- One .frmt-grain overlay. Reduced motion freezes grain, disables frame travel and skips pinning in favour of final inset layout. Touch goes straight to actions. Keep tap targets at least 44px.
- Desktop uses 12 columns, 3 products per row. Up to 760px use 4 columns, 2 products per row. Collapse nav to Menu, Search and Bag before links collide. Mobile layout is a starting point for review. Avoid decorative numbering, extra accent colours and rounded dashboard panels.
