# E5 · About frmt

Implement only the homepage About section immediately after recommended combinations and before the footer or newsletter. Read AGENTS.md, the installed Next.js docs relevant to this change and frmt-kit/README.md. Inspect desktop.png alongside this brief. Reuse existing conventions, tokens, components and gutters. The screenshot's navigation is context only. Preserve the existing header, hero, catalogue, combinations and shared frame behaviour. Never render the mockup as the section.

## Content

- Eyebrow in uppercase DM Mono — ABOUT FRMT
- One h2 in regular Jost — Objects worth keeping.
- Paragraph — We choose the things you reach for every day. A favourite mug, a familiar watch, a glass that feels right in your hand.
- Underlined link — Discover our story ↗

Use the existing story route if available. If absent, omit the link until the route exists and flag it in the handoff. No dummy link or new page.

## Composition

Use a semantic section with a server-rendered heading and copy. Use a colocated CSS Module. Inherit paper, graphite and grain. No additional background, cards, numbering or border.

On desktop use three groups of four columns on the site's grid. Match the reference's relative proportions. The left photo begins higher and the right begins roughly 8.5vw lower, capped at 140px. Centre the text vertically against the pair as a whole. Each portrait occupies about 28vw with a 3:4 aspect ratio and square corners. Keep the centre column broad enough for one word per line on desktop. Start around 6.6vw for the heading with tight leading, scale within the site's typography and leave generous space around the paragraph and link. Use natural section height, no sticky stage.

At narrow tablet widths reduce the type and offset before collisions. At 760px and below, centre the copy first, let the heading wrap naturally, then place the two photos side by side on the four-column grid with a small stagger of about 32px. Preserve reading order and avoid overflow when text is enlarged. This mobile arrangement is a proposed adaptation.

## Photography

Use next/image with stable aspect ratios, object-fit cover and responsive sizes matching actual gutters (approximately 28vw desktop and 44vw mobile). Lazy-load both. Keep these paths swappable.

- Left /images/about/bedside.webp — A cream clock and an open book on a sunlit bedside table.
- Right /images/about/watch.webp — A person adjusting a denim cuff beside a silver wristwatch.

## Interaction

Use existing motion utilities if available. Otherwise a small isolated IntersectionObserver enhancement with CSS transforms and opacity is sufficient. Reveal once as the section enters view. Start the left photo 20px lower and the right 20px higher, settling into their permanent offset over roughly 650ms. Stagger the three desktop heading lines by 65ms, keeping natural spaces for assistive technology. Move the arrow 3px diagonally on hover and focus-visible. No scroll listeners, new dependencies or pinning.

Keep content visible by default without JS and show final states immediately for reduced motion. Clean up observers. The orange marks in the reference show an interaction state. Use only the existing shared frame for actionable targets like the story link. Never add permanent corners, fake interactive photos or extra tab stops. Keep independent focus styling.

## Scope and handoff

Do a focused code review of changed files only. Do not run lint, type checks, builds, tests, dev servers, browser checks or Lighthouse unless explicitly requested. Report changed files, route availability and anything left unverified.
