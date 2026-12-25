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
- A full-screen veil starts with "Decrypting identity", switches the theme behind the
  overlay at 620 ms, shows the name at 1050 ms and finishes at 1850 ms.
- Click the explicit Professional mode button in the developer navbar (or the developer
  portrait) to reverse the transition. Refreshing starts in Professional Mode.

## Source map
- `src/App.jsx`: composition and shared mode.
- `src/hooks/usePortfolioMode.js`: transition state, timing, root data attribute and favicon.
- `src/hooks/usePortraitHold.js`: pointer capture, elapsed-time progress and idle hints.
- `src/hooks/usePortfolioScroll.js`: active section, progress bar and reveal observers.
- `src/components/PortraitReveal.jsx`: stacked images, linear track, controls and status.
- `src/components/ModeTransition.jsx`: fullscreen veil.
- `src/styles/portrait-reveal.css`: clip-path strips, blend modes, scanline, turbo loader.
- `src/styles/developer-mode.css`: scoped theme tokens, blueprint grid, angular panels,
  responsive adjustments and reduced-motion rules.
- `src/components/EngineeringLab.jsx`: primary IoT project flow, with a compact rev demo.
- `src/components/RevDemo.jsx`: accelerator pedal and RPM display.
- `src/hooks/useRevDemo.js`: pointer/keyboard input and frame-timed RPM response.
- `src/components/Projects.jsx`: developer-only architecture summaries; shared data.

## Customization
The professional photo is `src/assets/My pic.jpg`; the developer photo temporarily uses
the existing `src/assets/My pic.png` cutout on a CSS blueprint background. Replace the
developer import in PortraitReveal when the final portrait is ready. Keep a similar
crop/aspect ratio for the bleed. Navbar uses the existing light/dark STH logo assets.
Both icons are already present in public/. The mode is presentation only, not access control.

The rev demo is a fictional engine response (850–6,800 RPM), not car or sensor
readings. Hold the pedal to increase revs and release it to return to idle. The
hook uses time-based easing and stops requesting frames when it reaches the target. IoT
protocol labels are topics of interest, not claims of experience. Project flows are
high-level summaries of the existing project descriptions, not verified detailed designs.

## Local verification
Run `npm ci`, `npm run lint`, `npm run build`, and `npm run dev` from frontend/.
Open the site and check idle hints, cancel a hold, complete a hold, verify the name
appears during the veil, return via the navbar, and test touch/keyboard inputs.
Check both modes on desktop and phone, and hold/release the Engineering Lab pedal with a mouse, touch, Space or Enter.
Verify that cancellation or leaving the tab cannot leave the throttle active.
The site respects prefers-reduced-motion by suppressing the glitch and sweep animations.

## Developer appearance refinements

- The Developer Mode navbar imports `src/assets/STH_rally_turbo_final.png`, with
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
  two perpendicular gradients in alternating 4px checkerboard cells and a shared
  large lighting gradient. Narrow highlights give the weave a low-key shine
  without brightening the whole panel.
  Adjust `--carbon-cell`, `--carbon-tile` (twice the cell size), and
  `--carbon-lighting` in developer-mode.css. No background image is involved.
  Darker green (`--signal-green`) accents section labels, navigation, trace lines,
  commands and technical tags without replacing the main blue palette.
- Two continuously scrolling decorative traces at the bottom of the developer
  hero are separate from the Engineering Lab. They stop with reduced motion.
  A small rev demo replaces the former telemetry chart, boost readout and slider;
  the IoT architecture is now the main Engineering Lab content.

To replace the developer portrait, edit only the `developerImage` import at the
top of `src/components/PortraitReveal.jsx`. The same asset supplies its normal,
bleed and glitch layers.
