# Pre-Three.js release and performance baseline

This records the verified Canvas 2D/CSS version before the GPU experiment.
Keep this baseline on Dev while subsequent experiments stay on Mod.

## Verified scope

- The six optimized WebP images total 332,264 bytes, compared with 5,159,732
  bytes for the four previously imported originals. Originals are retained.
- Responsive portrait variants and deferred developer preview; no Three.js
  package is present in this release.
- Generated production HTML includes a description, canonical URL, absolute
  Open Graph URLs, Twitter card metadata and the configured favicon.
- The default production URL is https://tharagan-portfolio.vercel.app/.
  Set SITE_URL (or VITE_SITE_URL) in Vercel to change it at build time.
- Navigation and keyboard: skip link, focus restoration after mode transitions,
  focused cards reveal immediately, and the instrument button's accessible
  label reports actual page percentage without reading every decorative tick.
- Existing reduced-motion handling, portrait gestures and touch ripple behavior
  are retained. The speedometer is compact at mobile widths.

## Automated checks

Run from frontend:

```sh
npm ci
npm run lint
npm run test:developer
npm run build
```

24 Node regression tests passed, including canonical URL substitution, image
asset budget, both presentations, pointer/water/touch logic and rally state.

An optional browser audit (`scripts/browser-audit.mjs`) checks the compiled
site, without adding test-only dependencies to production. Install
`playwright-core` and `axe-core` in a temporary directory or as untracked
packages (`npm install --no-save --package-lock=false playwright-core axe-core`).
Set CHROMIUM_PATH to an installed Chromium/Chrome executable; optionally set
CHROMIUM_ARGS to a JSON array of launch arguments. If packages are in a
temporary directory, set NODE_PATH to its node_modules. Then run:

```sh
npm run build
node scripts/browser-audit.mjs
```

Actual run: headless Chromium 158, Playwright 1.66.1, axe-core 4.14.1.
At 320×640, 375×812, 390×844, 768×1024, and 1440×900 CSS pixels, both modes
passed horizontal overflow, navbar containment, gauge size/containment, image
and transition checks. Zero detected WCAG 2.0/2.1 A/AA axe violations in the ten
reduced-motion viewport/mode scans. Real navigation/portrait and rally actions,
focus restoration, skip link and desktop long-hold were exercised; no JavaScript
page errors. Automated scans do not certify accessibility.

## Reference performance measurements

The script measures 1.8 seconds of requestAnimationFrame intervals with scripted
scrolling and desktop mouse movement or mobile touch input. Motion is enabled;
this is a local headless software-rendered browser, not a user handset or live
Vercel page. External fonts are blocked for repeatability. Values are one run,
not field Core Web Vitals or a guaranteed FPS.

| Viewport | Mode | Median frame interval | 95th percentile | Long tasks |
| --- | --- | ---: | ---: | ---: |
| 1440×900 | Professional | 16.7 ms | 33.3 ms | 0 |
| 1440×900 | Developer | 16.7 ms | 33.4 ms | 0 |
| 390×844 | Professional | 16.7 ms | 16.8 ms | 0 |
| 390×844 | Developer | 16.7 ms | 16.7 ms | 0 |

Headless local first contentful paint: 228 ms desktop, 92 ms mobile.
The opening loader deliberately remains visible for approximately 1.8 seconds
on motion-enabled devices. FCP is not the time until the portfolio is usable.
Production entry assets (before gzip): JS 261.68 kB, CSS 73.66 kB; gzip
81.65 kB JS and 16.80 kB CSS. The WebP variants are separate cacheable assets.
Run the same browser audit after adding Three.js to compare device-independent
regressions under the same test setup.

## Owner's final Dev and production verification

- Check real phone and PC layouts with the actual Google Fonts and both modes.
- Use Chrome DevTools Network/Performance or Lighthouse on Dev: compare normal
  and throttled connection, record interaction and frame times on your hardware.
- Test keyboard-only navigation, reduced motion, screen-reader announcements,
  hold cancellation, return, and rally challenge.
- Check the public resume download and contact/project URLs. Confirm dates,
  job descriptions and project claims against your current CV before publishing.
- Verify the public Vercel social image URL and WhatsApp/LinkedIn previews once
  deployed; cached previews can take time to refresh. The share image and resume
  are present in GitHub but were not downloaded for the local browser audit.
- Never publish internal repositories or confidential project details. Only the
  owner promotes Dev to main.

## GPU experiment guardrails

Load Three.js only when needed. Keep the existing CSS/Canvas rendering for
mobile, reduced motion, unavailable WebGL and context-loss fallback. Cap pixel
density; avoid a renderer per card; dispose GPU resources on mode exit.
Compare the same audit (plus real device measurements) before promoting any
GPU work to Dev. Start with the developer carbon material, then tackle grid and
water separately rather than replacing proven functionality all at once.
