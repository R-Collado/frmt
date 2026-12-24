<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# frmt engineering standards

Treat placeholder content with the same care as production commerce content. Preserve existing work, including the original kit and catalogue. Use npm and the installed Next.js App Router conventions.

## Architecture and data

- Compose routes, layouts and metadata in `src/app`. Render meaningful HTML in Server Components by default. Keep client boundaries close to interactive controls, browser storage and motion. Pass server-rendered children through interactive wrappers where practical. Keep providers local to their consumers.
- Keep TypeScript strict. Use concrete types, narrow unknown inputs and avoid unnecessary `any`. Separate product types, data access, business rules, UI, hooks and utilities by responsibility. Colocate component CSS Modules and reserve global CSS for tokens, base styles and shared effects.
- Read `catalogue/catalogue.json` on the server. Pass only fields needed by each interaction to the browser. Preserve catalogue order when filtering featured items. Format `priceCents / 100` with `Intl.NumberFormat` in EUR. Keep variant identity and quantity explicit in bag logic. Isolate local persistence so future checkout can validate prices and stock on the server.
- Use semantic URLs and the Metadata API. Define shared title templates and descriptions in the layout. When adding product routes, derive unique metadata and Product structured data from the same product record as the visible page.
- Prefer small, composable components and pure functions. Derive values during rendering where possible. Avoid redundant effects, broad state subscriptions, speculative abstractions and unnecessary dependencies. Use consistent names and named design tokens. Document complex choreography and architectural tradeoffs. Remove unused code, imports and dependencies. Fix type and lint errors at their source.

## Visual decisions and delivery

- Read `frmt-kit/README.md` and inspect relevant references before visual changes. T5 governs typography and proportions, N4b the camera navigation and divider, A4 scroll choreography only, and N4b-B1 the featured grid and hover plus. Keep B3 for the later combos feature. Use the supplied outlined logo, separate orange corners and currentColor icons. Avoid extra accents, decorative numbering and rounded dashboard panels.
- Use the supplied starter tokens and effects. Load only required local faces with `next/font/local` and retain licences. Use uppercase DM Mono for navigation and regular Jost for titles and body. Match fallback metrics and check wrapping during font swap.
- Keep references, prototypes and source JSON outside public assets and client bundles. Avoid duplicate requests and defer noncritical resources.
- Use `next/image` where appropriate. Reserve intrinsic dimensions or a stable aspect ratio and match `sizes` to actual grid widths and gutters. Make the LCP hero discoverable in initial HTML with eager loading and appropriate fetch priority. Check the production waterfall before adding a preload. Never lazy-load critical above-the-fold images. Lazy-load below the fold. Use cover for `/images/homepage/hero.webp` with horizontal focus near 50% on desktop and 69% on mobile, keeping the mug visible.
- Use fluid type, spacing, intrinsic sizing, Grid and Flexbox. Use 12 columns with three products per row, switching to four columns with two products per row at 760px and below. Collapse navigation to Menu, Search and Bag before collisions. Account for mobile browser chrome and ultrawide screens. Fix overflow at its source.

### Production assets

- Use `public/images/` for production images. Reference them from JSX, metadata and CSS with root-relative URLs beginning with `/images/`.
- Use `brand/logo.svg` for the navigation and site icon, `brand/grain.png` for the overlay, `homepage/hero.webp` for the hero and `categories/<category>.webp` for category images.
- Store product photography under `products/<slug>/`. Catalogue gallery entries use `images/products/<slug>/main.webp` without a leading slash. Prefix the gallery src with one slash when rendering.
- Keep fonts and licences in `public/frmt/fonts/` and navigation SVGs inline. Preserve the original kit, references and source catalogue outside the public directory. Do not copy their images into additional production paths.

## Motion and the shared frame

- Start the hero full bleed with white navigation and copy over shaded edges. Use native scrolling and a sticky viewport stage with one extra viewport of travel. Smoothstep clamped progress toward side/top/bottom insets of 6.1vw/14svh/20.5svh on desktop and 5.5vw/10svh/22svh on mobile. Allow room for copy. Switch to graphite as paper clears the text. Release into the grid and reverse smoothly on scroll up.
- Mount one fixed, aria-hidden `.frmt-frame` at body level. Rest on the logo, follow the hero photo during shrink and return to the logo when the photo exits. Hover and keyboard focus override idle targeting. Frame the card photo with 3px clearance and controls with 6px. Delay return by 120ms and cancel on re-entry. Use delegated events for dynamic targets and fall back safely when a target disappears. Touch activates actions directly.
- Coalesce updates with requestAnimationFrame. Read viewport rectangles before writing transforms and dimensions. Refresh on scroll, resize, font readiness and relevant layout changes. Avoid per-frame React state and global pointer-driven renders. Apply `.move` for 220ms target switches only. Disable easing during continuous scroll tracking.
- Prefer CSS transitions on opacity and transforms. Reserve GSAP for coordinated sequences. Use will-change sparingly. Keep one lightweight `.frmt-grain` layer. Decorative overlays must ignore pointer events. Pause background work while hidden and resync on return. Clean up GSAP contexts, ScrollTriggers, observers, listeners, timers and pending frames on teardown. Check Strict Mode remounts for duplicates.
- Honor prefers-reduced-motion throughout, including preference changes. Freeze grain, disable frame travel and show the final inset hero without pinning.

## Accessibility

Aim for WCAG 2.2 AA. Use semantic landmarks, logical headings, descriptive alt text, accessible names, native links and buttons, sufficient contrast throughout transitions and at least 44px tap targets. Provide visible keyboard focus independently of the frame. Make every action available without hover. Label dialogs, manage initial focus, contain modal focus, support Escape and restore focus on close.

## Normal development workflow

- Apply all engineering, performance and accessibility standards above. Review changes logically for correctness, edge cases and regressions without running validation commands. Report issues encountered during the work. Never claim untested code has been verified.
- Do not automatically run tests, linting, type checks, production builds, Lighthouse or browser automation. Run validation only when explicitly requested. Launch a development server only when explicitly requested.
- Inspect only files needed for the current task. Reuse prior context unless a file has changed or its contents are needed again. Keep edits focused and avoid unnecessary refactoring or unrelated changes.
- Keep explanations, progress updates and completion summaries concise. Avoid repeated planning and generate documentation only when requested.

## On-demand validation

Run only the requested level or explicitly named checks. Completing an implementation phase does not trigger validation.

- **Run quick checks** — Run ESLint (`npm run lint`) and TypeScript (`npx tsc --noEmit`).
- **Run build checks** — Run quick checks followed by the production build (`npm run build`).
- **Run full validation** — Follow the complete procedure below, including build checks, browser testing, responsiveness, accessibility and performance.

### Full validation procedure and targets

1. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`. Investigate failures and warnings. Verify existing flows affected by the change.
2. Serve the production build with `npm run start`. Check console errors and warnings, missing assets, image requests, hydration and layout shifts. Inspect rendered pages against references when browser tooling is available. Check 390px, 768px and 1440px widths plus breakpoint edges and ultrawide layouts. Verify no horizontal overflow.
3. Exercise keyboard navigation, dialogs, touch, reduced motion, rapid scroll reversal, resizing and route changes. Verify one visible frame and smooth tracking. Check filtering, search, variants and bag quantities when present. Profile main-thread work, repaints and frame timing under mobile CPU throttling.
4. Measure production builds with Lighthouse. Target Performance ≥95 and Accessibility, Best Practices and SEO each 100. Aim for LCP <2.5s, INP <200ms and CLS <0.1. Record tested routes, device conditions, measured results and verification gaps. Separate laboratory observations from real-user metrics. Lighthouse blocking time cannot establish field INP. Never report unmeasured scores or guarantee targets.
