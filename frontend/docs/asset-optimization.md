# Asset optimization before Three.js

The original photographs, logos, and old design experiments remain in the
repository. Only the web-sized variants under `src/assets/optimized/` are imported
by the active site. Vite fingerprints them automatically.

| Original | WebP files | Size targets |
| --- | --- | --- |
| My pic.jpg | portrait-professional-480/960.webp | 480 / 960 px wide |
| My pic.png | portrait-developer-480/960.webp | 480 / 960 px wide, alpha retained |
| STH_SE_turbo_final_light.png | logo-professional.webp | 256 px wide |
| STH_rally_turbo_final.png | logo-developer.webp | 256 px wide |

The logos use lossless WebP after downscaling; portraits use quality 88 WebP
with lossless alpha. The original dimensions are not needed by the 260–320 px
portrait frame or 50–76 px logo displays, even on high-density screens.

Initial professional render requests only its own logo and the browser-selected
portrait size. The portrait has high fetch priority. The developer preview is
mounted after the opening loader, in idle time, or on the first hold/keyboard
activation. The original photo remains visible until the developer image has
loaded; the glitch copies then use the same cached URL and size. The developer
logo is requested only when a developer component mounts.

## Updating a photo or logo

Replace the corresponding original (keep the file name). From frontend:

```sh
python -m pip install Pillow
python scripts/optimize-images.py
npm run lint
npm run test:developer
npm run build
```

Commit the original and regenerated WebP files to Mod. No Python dependency is
required by the web application or the deployment build. Do not convert the
originals in place. If you change a file name, update the source mapping in the
script rather than the four portrait image layers.

## Baseline and browser checks

- Before: 5,159,732 bytes for the four imported original logo/portrait files.
- After: six responsive variants combined are under 350 kB. The tests enforce
  that ceiling; a normal visit chooses only one size of each portrait.
- This is a build asset budget, not a measured browser load time. Public PDF,
  favicon and sharing image files are retained; external fonts are separate.

On a real PC/phone, use the browser's Network panel with cache disabled and
reload. Filter by Img; confirm the professional assets load first, wait for
the reveal preview, then hold the portrait. Verify the second logo is requested
on the mode switch, the photo stays sharp, the glitch remains intact, and the
single-line return cue stays within the portrait. Check 320–390 px mobile widths
and a high-density screen if possible. Use the Performance panel to establish
a baseline while moving the pointer and scrolling before adding WebGL.
