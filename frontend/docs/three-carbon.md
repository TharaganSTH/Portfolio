# Three.js phase 1 — carbon-fiber material (Mod only)

The existing CSS carbon weave remains the fallback and the standard rendering
on mobile. This is an isolated desktop experiment, not a redesign of the
professional ocean, developer grid, or portfolio content.

## What changed and why

- `src/three/carbonShader.js`: a procedural GLSL 2-over-2-under twill weave
  with staggered 6×12 CSS-pixel flattened tows. Each fragment calculates a surface
  normal, directional specular reflection and contact shadows. The mouse acts
  like a local light, changing the reflection of individual bundles. A separate,
  continuous clear-coat lobe reflects across their seams. No new images or
  external textures are needed.
- `src/three/carbonRenderer.js`: one transparent, viewport-sized Three.js
  renderer paints card interiors; DOM content and borders remain above it.
  Offscreen cards are not drawn, geometry is shared, pixel density is capped
  at 1.5 and the render surface is limited to 2 million pixels. Materials are
  created once per visible card and kept until leaving Developer Mode.
- `src/components/InteractiveBackground.jsx`: reuses the existing cursor and
  scroll events. The GPU module imports lazily only on eligible desktop
  Developer Mode. Render on motion, scroll, layout change and transitions;
  stop when idle. Restore CSS on failure, context loss, software graphics
  detection, reduced-motion changes or mode exit.
- `src/styles/developer-mode.css`: preserves the original CSS material, hides
  it only for cards already successfully rendered by Three.js, and keeps text
  and borders above the decorative canvas.

## Compare the two implementations

Run `npm ci` and `npm run dev` from frontend. Open the site normally, switch
to Developer Mode and move the mouse over Skills and Projects. Compare with
`?carbon=css` to force the existing CSS implementation (reload). The optional
`?carbon=webgl` allows a software WebGL renderer for debugging only, and does
not bypass the desktop/hover/reduced-motion eligibility checks. On a touch
device, the existing lightweight tap ripple and CSS glare remain.

To test a production build, run lint, test:developer, build, and the browser
audit in pre-three-release.md. Optional shader test:
`CARBON_GPU_TEST=1 CHROMIUM_PATH=/path/to/chromium node scripts/browser-audit.mjs`
(with Playwright and axe installed as described in that document).
The forced software-WebGL test checks rendering, layer order, resource budget,
context-loss fallback and mode exit. It is not a GPU performance benchmark.

Three.js adds a lazy production chunk of approximately 539 kB minified / 134 kB
gzip, not part of the initial professional JavaScript. Vite warns that this
chunk exceeds 500 kB. Keep it lazy and measure download and warm-up on real
hardware before expanding GPU scope. It is intentionally not promoted to Dev
yet. Actual material appearance and frame pacing on the owner's GPU need
review before design sign-off; the next potential work is the developer grid,
then the professional water background, separately.

## Initial verification

All 24 automated tests, ESLint, production build and 10 responsive/axe mode
scans passed. A software-WebGL forced smoke test compiled the shader without
GL errors, confirmed the texture was beneath the text, and restored the CSS
material after simulated context loss. The mobile/reduced-motion paths and
professional initial load did not download Three.js.

| Viewport | Mode | p50 frame interval | p95 frame interval | Long tasks |
| --- | --- | ---: | ---: | ---: |
| 1440 px | professional | 16.7 ms | 16.8 ms | 0 |
| 1440 px | developer | 16.7 ms | 33.4 ms | 0 |
| 390 px | professional | 16.7 ms | 16.8 ms | 0 |
| 390 px | developer | 16.7 ms | 16.8 ms | 1 |

These frame samples use the regular fallback on the headless software renderer,
not the forced WebGL shader. One long task was recorded on mobile in this run.
They are not exact A/B figures because the installed Vite version also changed
to match the existing lockfile. Real GPU frame pacing still needs testing.


## Reference-inspired twill refinement

The supplied material preview showed a dark, polished 2x2 twill beneath a
smooth resin coat. The previous 4.6 px checker weave was replaced with an
alternating two-over/two-under arrangement. Two adjacent cells join into a
single flattened tow without a seam between them. Wider specular bands and
a separate coat lobe emphasize the alternating orientations while the
brightness is bounded for readable text. The pattern itself stays fixed as
the pointer moves the simulated light over it.

The GPU canvas now sits between the alternating section background washes
and their DOM contents. This keeps the material charcoal rather than tinting
it blue; the section washes, green hover outlines and surrounding grid remain
unchanged. The original CSS weave still serves the mobile, reduced-motion
and unsupported-GPU fallback and can be selected explicitly with
`?carbon=css`. No marketplace shader, textures or video pixels are incorporated.
Only the visual appearance informed the original procedural material.

The reference is a rotating sphere with strong environment reflections. On
the portfolio's flat cards, the light is instead cursor-controlled and
intentionally less bright so content remains readable. Final appearance on
physical hardware is for the owner to review before changing Dev.

A Chromium software-WebGL visual smoke check rendered five skill cards
without GL or JavaScript errors. Sampling the same unobstructed left/right
regions of a card confirmed that the lighter area followed the cursor to
each side; the heading remained visible. Simulating context loss restored
the CSS fallback. This checks rendering correctness, not real-GPU FPS.
