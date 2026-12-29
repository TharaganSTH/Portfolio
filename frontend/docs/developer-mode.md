# Developer Mode

A single React portfolio with two visual presentations. The default remains professional.
No new runtime packages or generated images are required.

## Interaction
- The portrait glitches for 280 ms every 4–6 seconds while visible in Professional Mode.
  Alternate hints expose a small portion of the developer portrait.
- Hold the portrait for 2.2 seconds with a left mouse button or touch.
  Release, move more than 24 px, lose pointer capture, or leave the tab to cancel.
  Keyboard or assistive activation of the portrait opens the workspace without a timed hold.
- At 40% hold progress, the cutout portrait and horizontal corruption strips become visible.
- The developer boot starts with a blue screen tear and "Decrypting identity".
  At 500 ms it begins mounting the workspace, at 740 ms the mode swaps under the
  opaque violet veil, at 1160 ms the name is revealed, and at 2150 ms the
  workspace is ready. The black console fades out by 2850 ms. Returning to
  Professional Mode retains its original 1850 ms transition. Reduced motion
  uses a short 650 ms sequence without distortion or moving effects.
  This is a visual presentation change, not encryption or authentication.
- Click the explicit Professional mode button in the developer navbar (or the developer
  portrait) to reverse the transition. Refreshing starts in Professional Mode.

## Source map
- `src/App.jsx`: composition and shared mode.
- `src/hooks/usePortfolioMode.js`: transition state, timing, root data attribute and favicon.
- `src/hooks/usePortraitHold.js`: pointer capture, elapsed-time progress and idle hints.
- `src/hooks/usePortfolioScroll.js`: active section, progress bar and reveal observers.
- `src/components/PortraitReveal.jsx`: stacked images, linear track, controls and status.
- `src/components/ModeTransition.jsx`: fullscreen veil, with the existing professional return.
- `src/components/DeveloperBoot.jsx` and `src/data/modeTransition.js`: four developer boot
  stages, progress, name reveal and timing shared with the hook.
- `src/components/PortraitHUD.jsx`: actual portrait-frame dimensions and normalized pointer
  coordinates, input status, reticle and scan overlay; never reads camera or biometric data.
- `src/components/CircuitBackplane.jsx`: responsive PCB rails, trace routes, via pads,
  chip packages and restrained travelling signal highlights.
- `src/styles/developer-workspace.css`: developer-only report, HUD, PCB, log, footer
  and boot layouts.
- `src/styles/portrait-reveal.css`: clip-path strips, blend modes, scanline, turbo loader.
- `src/styles/developer-mode.css`: scoped theme tokens, blueprint grid, angular panels,
  responsive adjustments and reduced-motion rules.
- `src/components/EngineeringLab.jsx`: primary IoT project flow; rev demo disabled through `SHOW_REV_DEMO`.
- `src/components/RevDemo.jsx`: accelerator pedal and RPM display.
- `src/hooks/useRevDemo.js`: pointer/keyboard input and frame-timed RPM response.
- `src/components/Projects.jsx` and `src/components/ProjectArchitecture.jsx`: visible
  architecture flows and expandable implementation notes for the six documented projects.
  Work-project overview cards may omit architecture and repository links.
- `src/data/projectArchitecture.js`: conceptual data flows, interfaces, processing,
  outputs and recommended verification checks.
- `src/components/SystemLog.jsx`: reverse-chronological experience log with categorized
  activities and stack, sharing the original experience array.
- `src/components/DeveloperFooter.jsx`: distinct footer with contact links, workspace
  navigation, mode-exit action and client-side stack status.

## Customization
The professional photo is `src/assets/My pic.jpg`; the developer photo temporarily uses
the existing `src/assets/My pic.png` cutout on a CSS blueprint background. Replace the
developer import in PortraitReveal when the final portrait is ready. Keep a similar
crop/aspect ratio for the bleed. Navbar uses the existing light/dark STH logo assets.
Both icons are already present in public/. The mode is presentation only, not access control.

The rev demo is disabled, with its code and styling retained for possible later use.
Set `SHOW_REV_DEMO = true` in EngineeringLab.jsx to restore it. It is a fictional
850–6,800 RPM engine response, not vehicle or sensor readings.
IoT protocol labels are topics of interest, not claims of experience. Architecture
diagrams are conceptual documentation based on the existing portfolio descriptions;
the suggested verification checks are not claims that the tests were performed.
Review them against original project source before publishing.

## Local verification
Run `npm ci`, `npm run lint`, `npm run test:developer`, `npm run build`, and
`npm run dev` from frontend/. The regression tests cover stage ordering, architecture
data and server-rendered mode separation; they do not replace browser layout tests.
Open the site and check idle hints, cancel a hold, complete a hold, verify the name
appears during the veil, return by clicking the developer portrait or using the footer exit, and test touch/keyboard inputs.
Check both modes on desktop and phone: verify all six architecture reports open,
the log contains all career activities, the portrait HUD follows movement and reports
frame size, the PCB does not overlap the content, and the footer exit switches mode.
Check narrow screens, keyboard-only input and the reduced-motion mode. Confirm the
rev pedal is absent while the connected-systems architecture fills its panel.
The site respects prefers-reduced-motion by suppressing distortion and sweep animations.

## Developer appearance refinements

- The Developer Mode navbar imports the optimized WebP version of `src/assets/STH_rally_turbo_final.png`, with
  the same 50px width and 4px corner radius as the professional logo.
- Both navigation lists wrap at narrow widths; the scroll hook measures the header
  height to keep section anchors and the hero clear of the fixed navigation.
- Both modes have a floating progress control in the bottom-right corner.
  The professional circle combines its progress ring with an up-arrow button.
  The developer instrument pod contains a 0–100% speedometer and a separate
  accelerator-pedal icon button that returns to the top. It retains the accessible
  "Back to top" label and tooltip. The existing portrait hold remains linear.
  The hook uses one progress ref and maps scroll percentage to a ring/arc fill,
  a -125° to +125° needle angle and a numeric readout.
  `src/components/ScrollProgress.jsx` controls placement and back-to-top behavior;
  `src/styles/scroll-progress.css` defines both instrument designs.
- Hidden rally Easter egg: activate the dial three times in quick succession
  (within 2.2s between activations). A small stage-unlocked message appears; it
  can be dismissed via the close button, Escape or another dial activation.
- Developer typography uses Chakra Petch. Glossy black carbon-weave panels use
  perpendicular diagonal fibers in an alternating diamond mask, with narrow
  specular ridges and dark recessed seams. Directional shadows vary the reflection
  across the weave without an additive white or grey wash.
  Adjust `--carbon-cell`, `--carbon-tile` (twice the cell size),
  `--carbon-strand`, `--carbon-cross-strand`, `--carbon-seams`, and
  `--carbon-lighting` in developer-mode.css. No background image is involved.
  Darker green (`--signal-green`) accents section labels, navigation, trace lines,
  commands and technical tags without replacing the main blue palette.
- Two continuously scrolling decorative traces at the bottom of the developer
  hero are separate from the Engineering Lab. They stop with reduced motion.
  The previous rev demo is disabled by request; the IoT architecture fills the
  Engineering Lab, while the floating speedometer and Easter egg remain unchanged.
- PCB side rails adapt to the height of the main content and simplify to minimal
  static edge traces on smaller screens. The portrait HUD displays live frame size
  and pointer location over the existing developer photo.
- The professional opening loader text is unchanged. Developer entry has a separate
  cinematic sequence, with a large two-line name and a segmented progress track.

To replace either portrait, replace its original file in `src/assets/` (developer:
`My pic.png`, preserving transparency; professional: `My pic.jpg`) and regenerate
the optimized variants using `python scripts/optimize-images.py` from frontend.
Install Pillow first if needed: `python -m pip install Pillow`.
The normal, bleed and glitch layers use the same responsive WebP sources.
See [asset optimization](asset-optimization.md) for sizes and loading behavior.
