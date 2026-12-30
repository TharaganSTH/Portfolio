// Procedural 2-over-2-under carbon twill under a polished resin coat.
// Material coordinates are CSS pixels: the tow width is consistent across cards.
// No image textures, external material downloads or per-card WebGL contexts.
export const carbonVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const carbonFragmentShader = /* glsl */ `
varying vec2 vUv;
uniform vec2 uSize;
uniform vec2 uPointer;
uniform float uStrength;

const float TOW_WIDTH = 6.0;

// An elongated reflection along each tow; the two orientations catch different
// parts of the virtual studio lighting. The resin coat is calculated separately.
float anisotropicSpecular(vec3 n, vec3 tangent, vec3 light) {
  vec3 halfVector = normalize(light + vec3(0.0, 0.0, 1.0));
  vec3 bitangent = normalize(cross(n, tangent));
  float nh = max(dot(n, halfVector), 0.0001);
  float along = dot(tangent, halfVector) / 0.60;
  float across = dot(bitangent, halfVector) / 0.27;
  return exp(-(along * along + across * across) / max(nh * nh, 0.12)) * nh;
}

void main() {
  vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 weave = pixel / TOW_WIDTH;
  vec2 cell = floor(weave);
  vec2 f = fract(weave);

  // 2x2 twill: each bundle goes over two perpendicular bundles, then
  // underneath two. Shifting by one cell per row gives the diagonal repeat.
  // Join the two cells into a SINGLE rectangular tow, without a center seam.
  float phase = mod(cell.x - cell.y, 4.0);
  float horizontal = step(2.0, phase);
  float across = mix(f.x, f.y, horizontal);
  float along = mix((1.0 - phase + f.y) * 0.5,
                    (phase - 2.0 + f.x) * 0.5, horizontal);
  vec2 acrossDir = mix(vec2(1.0, 0.0), vec2(0.0, 1.0), horizontal);
  vec2 alongDir = vec2(acrossDir.y, acrossDir.x);

  // Broad, flattened tow crowns with softly rounded sides and darker ends
  // where a bundle ducks below the next. Avoid the old pin-sharp thread edges.
  float aa = clamp(fwidth(weave.x) * 0.30, 0.025, 0.12);
  float edge = min(across, 1.0 - across);
  float end = min(along, 1.0 - along);
  float coverage = smoothstep(0.012, 0.070 + aa, edge)
                 * smoothstep(0.008, 0.053 + aa * 0.5, end);
  float bevel = smoothstep(0.015, 0.20, edge)
              * smoothstep(0.01, 0.15, end);
  float ax = across * 2.0 - 1.0;
  float ay = along * 2.0 - 1.0;
  float sx = ax * (0.15 + 0.70 * pow(abs(ax), 4.0));
  float sy = ay * (0.035 + 0.37 * pow(abs(ay), 5.0));
  vec3 normal = normalize(vec3(-acrossDir * sx - alongDir * sy, 1.0));
  vec3 tangent = vec3(alongDir, 0.0);

  // A fine satin grain within each wider woven tow. Fade at smaller pixel
  // density to avoid moire, retaining the large-scale twill geometry.
  float grain = cos(across * 25.132741);
  float grainWeight = 1.0 - smoothstep(0.14, 0.28, fwidth(weave.x));
  float filament = 0.0035 * grain * grainWeight;

  // Wide studio reflection and a gentler fill. Contrast comes from fiber
  // orientation and directional normals, not a high-opacity grey overlay.
  vec3 key = normalize(vec3(-0.78, -0.24, 0.72));
  vec3 fill = normalize(vec3(0.22, -0.60, 0.90));
  float studio = 0.087 * anisotropicSpecular(normal, tangent, key)
               + 0.030 * anisotropicSpecular(normal, tangent, fill);
  float shade = 0.69 + 0.31 * cos((pixel.x - pixel.y * 0.85) * 0.008 + 0.6);
  float base = (0.025 + 0.024 * bevel + filament + studio * shade) * coverage;

  // Cursor light is evaluated along/across each bundle in the local frame,
  // so the lighter and darker rectangles trade intensity as it moves.
  vec2 delta = uPointer - pixel;
  vec3 cursorLight = normalize(vec3(delta, 100.0));
  float reach = exp(-dot(delta / vec2(200.0, 165.0), delta / vec2(200.0, 165.0)));
  float lit = 0.115 * anisotropicSpecular(normal, tangent, cursorLight)
            * reach * uStrength * coverage;

  // Smooth, polished clear coat over the entire weave: a subdued directional
  // softbox reflection with a tighter, moving glint over the resin surface.
  // The continuous lobe crosses tow seams instead of whitening every strand.
  float diag = pixel.x * 0.58 + pixel.y * 0.81;
  float reflectionBand = (diag - 48.0) / 95.0;
  float studioCoat = 0.012 * exp(-reflectionBand * reflectionBand);
  vec2 reflected = vec2(dot(delta, vec2(0.58, 0.81)),
                        dot(delta, vec2(-0.81, 0.58)));
  float coat = 0.043 * exp(-dot(reflected / vec2(34.0, 105.0),
                               reflected / vec2(34.0, 105.0))) * uStrength;
  float gloss = 0.015 * exp(-dot(delta / 25.0, delta / 25.0)) * uStrength;

  // Keep the neutral black resin and text contrast even at peak specular.
  float value = min(0.205, 0.013 + base + lit + studioCoat + coat + gloss);
  gl_FragColor = vec4(vec3(value * 0.98, value, value * 1.04), 1.0);
}
`;
