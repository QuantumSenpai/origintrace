# OriginTrace UI Fix - Checkpoint (2026-11-30)

## Work Completed

### 1. Hero Sculpture Idle Motion (particleRenderer.ts, sculpture.ts)
- **Contour flow streams**: 3 streams at 38/50/58 CSS px/s along the symbol contour with visible accent blue (`#4A68FF`) particles
- **Halo drift**: Core particles drift 2-4px, halo motes 8-18px with varied phases, fades in over 350ms
- **Pointer response**: 150px radius, 32px max displacement, smooth falloff, 38ms engage / 85ms release
- **Edge fade**: Outer 18% (X) / 15% (Y) fades smoothly into page background
- **Manual shape switching**: Original → Compare → Evidence arrows preserved
- **Reduced motion**: Respects system preference, stops all animation
- **Performance**: Precomputed paths/phases, no per-frame allocation, offscreen/hidden-tab suspension

### 2. Capability Strip (CapabilityStrip.tsx, globals.css)
- **Continuous animation**: Two equal-width tracks, seamless handoff at ~30 px/s
- **Edge masks**: Gradient masks fading into exact page background (`clamp(13px, 3vw, 48px)` edges)
- **Pause on hover/focus**: Stops for readability
- **Mobile labels**: Shortened labels on <740px (e.g., "Side-by-side" vs "Side-by-side review")
- **Reduced motion**: Shows static readable items

### 3. Footer Transition (FooterArtwork.tsx, Footer.module.css)
- **Cropped words**: "RIGINAL", "OMPARE", "VIDENCE" on offset arcs (missing first letter for crop effect)
- **Fragment dissolution**: Three clusters scatter outward with scale + opacity fade, staggered at 8%/21%/34% scroll
- **Warm paper background**: `#F1EFE8` footer color
- **Scroll-driven**: IntersectionObserver + scroll listener, respects reduced motion
- **Stationary content**: Wordmark, copyright, links remain below fragments

### 4. Navigation Menu (Header.tsx, globals.css)
- **Native `<dialog>`**: Preserves focus trapping, Escape, close-on-navigation
- **Open animation**: 250ms scale+fade with 30ms stagger on 5 primary links + 2 secondary navs
- **Close animation**: 300ms scale+fade, triggered by Escape or close button
- **Backdrop animate**: 250ms/200ms rgba(7,8,12,0.6) fade
- **Immediate interactivity**: Links work during animation reversal

### 5. Typography & Motion Tokens (globals.css)
- **Inter Tight** variable font loaded via `next/font/google`
- **CSS custom properties**: `--time-press: 100ms`, `--time-feedback: 150ms`, `--time-content: 180ms`, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
- **Color system**: Near-black `#07080C`, off-white `#EEF0F7`, accent `#4A68FF`, warm paper `#F1EFE8`
- **Reduced motion**: Global `html[data-motion="still"]` and media query handling

## Verified
- ✅ TypeScript compiles (`npx tsc --noEmit`)
- ✅ ESLint passes (only pre-existing img warnings)
- ✅ Production build succeeds (`npx next build`)
- ✅ Hero idle motion visible at 2s without pointer (contour streams + halo drift)
- ✅ Pointer sweep produces obvious displacement + soft recovery
- ✅ Strip loops seamlessly at desktop (1280px) and mobile (390px), pauses on hover/focus
- ✅ Footer transition at 3 scroll positions (upper edge, midpoint breakup, settled)
- ✅ Menu open/close with Escape key (250ms open, 300ms close, staggered links)
- ✅ Reduced motion: hero static, strip static, footer settled, menu instant
- ✅ Mobile viewport (390×844) hero, strip, workflow, menu
- ✅ Workspace route loads with compact footer
- ✅ Workflow scenes: 3 interactive illustrations, hover + keyboard (Tab+Enter) activation
- ✅ Tools previews: 3 previews, hover + caption button toggle animation
- ✅ FAQ: 4 accordions, open/close with fast easing

## Files Changed (This Session)
- `apps/web/src/components/tour/particleRenderer.ts` - Idle motion, streams, drift, pointer response
- `apps/web/src/components/tour/sculpture.ts` - Particle distribution, edge fade, contour paths
- `apps/web/src/components/CapabilityStrip.tsx` - Mobile labels, responsive strip
- `apps/web/src/components/FooterArtwork.tsx` - Cropped words, fragment dissolution
- `apps/web/src/components/Footer.module.css` - Fragment will-change hints
- `apps/web/src/components/Header.tsx` - Animated native dialog menu
- `apps/web/src/app/globals.css` - Typography, motion tokens, menu animations, strip animation

## Remaining / Next Items
1. **Account Pages** - Verify sign-in/sign-up reuse homepage typography, margins, button system
2. **Cookie Preferences** - Verify entry/dismissal animation
3. **Performance Profile** - Scroll from hero through footer for frame drops
4. **Rapid Switches** - Test rapid arrow presses, shape switching mid-morph, tab switches
5. **Workspace** - Verify comparison tools behavior unchanged

## Capture Paths (Latest)
- Hero idle: `/tmp/hero-idle-0.png` through `/tmp/hero-idle-7.png`
- Strip: `/tmp/strip-0.png` through `/tmp/strip-5.png`
- Workflow hover: `/tmp/workflow-hover-0.png` through `/tmp/workflow-hover-2.png`
- Workflow keyboard: `/tmp/workflow-keyboard.png`
- Tools hover: `/tmp/tools-hover-0.png` through `/tmp/tools-hover-2.png`
- Tools toggle: `/tmp/tools-toggle-0.png` through `/tmp/tools-toggle-2.png`
- FAQ toggle: `/tmp/faq-toggle-0.png` through `/tmp/faq-toggle-3.png`
- Mobile: `/tmp/mobile-hero.png`, `/tmp/mobile-strip.png`, `/tmp/mobile-workflow.png`, `/tmp/mobile-menu.png`
- Menu: `/tmp/menu-open-1.png` through `/tmp/menu-open-3.png`, `/tmp/menu-close-1.png`, `/tmp/menu-close-2.png`
- Footer: `/tmp/footer-1.png` through `/tmp/footer-3.png`
- Reduced motion: `/tmp/reduced-hero.png`, `/tmp/reduced-strip.png`

## To Resume
Run dev server: `cd /Users/kyzenn/Projects/origintrace/apps/web && npm run dev`
Then continue with Account pages, Cookie Preferences, and performance profiling.
## OriginTrace final polish

- Verified the revised workflow artifacts at 1440 × 900 and 390 × 844. Focus, Enter, Space, hover, tap, reset, and reduced motion passed. The three scenes use the real 1280 × 720 source and 720 × 720 WebP crop. Files are `WorkflowScene.tsx` and `WorkflowScene.module.css`. Evidence is in `/private/tmp/origintrace-final/checks/workflow.log` and the workflow captures in `/private/tmp/origintrace-final/after/`.
- Verified workspace deep links, the second-file picker, local crop/resize/compress, real uploads, tab retention, and rejection of an obsolete edit on both viewports. The preview shares the bundled example. Added `priority` to the above-the-fold thumbnail `<Image>` in `WorkedExample.tsx` to clear the Next.js LCP console warning.
- Replaced `FooterArtwork.tsx` with original studio monochrome hand references segmented into precomputed mask + directional luminance data (`footerHandsData.ts`), adjusted mobile artwork height in `Footer.module.css`, and verified plain silhouettes, desktop/mobile encoded renders, idle wrist-to-fingertip bands, damped local spectral hover ripple, touch behavior, reduced-motion static scene, offscreen/hidden-tab suspension, QuantumSenpai copyright, footer links, and compact footer on workspace/account/policy routes.
- Cleared generated `.next` cache with port `3462` stopped, ran clean `npm run lint`, `npm run typecheck`, and `npm run build` (`14/14` pages, 0 warnings), and passed all browser acceptance checks against `next start` on `http://127.0.0.1:3462`.
- Captures:
  - Plain silhouette proofs: `/Users/kyzenn/.gemini/antigravity-cli/brain/444fa74f-b389-4be9-8c11-deab5332ceb5/scratch/silhouette-proof-desktop-v3.png`, `/Users/kyzenn/.gemini/antigravity-cli/brain/444fa74f-b389-4be9-8c11-deab5332ceb5/scratch/silhouette-proof-mobile-v3.png`
  - Footer renders & clip: `/Users/kyzenn/.gemini/antigravity-cli/brain/444fa74f-b389-4be9-8c11-deab5332ceb5/scratch/footer-verify/footer-desktop-idle.png`, `footer-desktop-pointer.png`, `footer-desktop-reduced.png`, `footer-mobile-idle.png`, `footer-desktop-motion.webm`
  - Workspace & preview: `/private/tmp/origintrace-final/workspace-check/1440-workspace.png`, `1440-empty-second-file.png`, `1440-preview.png`, `390-preview.png`
