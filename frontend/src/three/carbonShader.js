// A woven carbon material, not a white gradient applied to the old pattern.
// All material coordinates are in CSS pixels, so weave size is independent of
// card size and display pixel density. Normal slope and anisotropic highlights
// are computed per fragment, without image textures or per-card WebGL contexts.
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

const float PI = 3.14159265;
const float DIAGONAL = 0.70710678;

float specularLobe(vec3 n, vec3 tangent, vec3 light) {
  vec3 halfVector = normalize(light + vec3(0.0, 0.0, 1.0));
  vec3 crossFiber = normalize(cross(n, tangent));
  float nh = max(dot(n, halfVector), 0.0001);
  // Carbon strands reflect differently along and across the fiber.
  float along = dot(tangent, halfVector) / 0.58;
  float across = dot(crossFiber, halfVector) / 0.24;
  return exp(-(along * along + across * across) / max(nh * nh, 0.12)) * nh;
}

void main() {
  vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  // Rotate an alternating over/under weave 45 degrees.
  vec2 warp = vec2(pixel.x + pixel.y, pixel.y - pixel.x) * DIAGONAL / 4.6;
  vec2 cell = floor(warp);
  vec2 fraction = fract(warp);
  float direction = mod(cell.x + cell.y, 2.0);
  float crossSection = mix(fraction.x, fraction.y, direction);
  float lengthwise = mix(fraction.y, fraction.x, direction);
  vec2 crossDir = mix(vec2(DIAGONAL, DIAGONAL), vec2(-DIAGONAL, DIAGONAL), direction);

  // Rounded tow surfaces and tiny shaded intersections. Smooth the edges
  // relative to fragment footprint to avoid jagged weave lines at smaller DPR.
  float aa = clamp(fwidth(crossSection) * 0.42, 0.025, 0.16);
  float seam = smoothstep(0.035, 0.105 + aa, crossSection)
    * smoothstep(0.035, 0.105 + aa, 1.0 - crossSection)
    * smoothstep(0.025, 0.11, lengthwise)
    * smoothstep(0.025, 0.11, 1.0 - lengthwise);
  float crown = sin(PI * crossSection);
  float slope = cos(PI * crossSection) * 1.16;
  vec3 normal = normalize(vec3(-crossDir * slope, 1.0));
  vec3 tangent = normalize(vec3(-crossDir.y, crossDir.x, 0.0));

  // Static studio reflection plus a local cursor-driven point light.
  vec3 studio = normalize(vec3(-0.52, -0.32, 0.86));
  float studioSpec = specularLobe(normal, tangent, studio);
  vec2 delta = uPointer - pixel;
  vec3 cursorLight = normalize(vec3(delta, 105.0));
  float cursorSpec = specularLobe(normal, tangent, cursorLight);
  float reach = exp(-dot(delta / vec2(215.0, 165.0), delta / vec2(215.0, 165.0)));
  float shade = 0.55 + 0.45 * pow(0.5 + 0.5 * sin(pixel.x * 0.015 + pixel.y * 0.011 + 1.3), 3.0);
  float directional = mix(1.0, 0.77, direction);
  float gloss = (0.21 * studioSpec * shade + 0.39 * cursorSpec * reach * uStrength) * directional;
  float material = (0.024 + 0.045 * crown + gloss) * seam;
  // Keep the resin black; highlights are produced by strand geometry, not fog.
  vec3 color = vec3(0.013, 0.015, 0.018) + vec3(0.91, 0.95, 1.0) * material;
  gl_FragColor = vec4(color, 1.0);
}
`;
