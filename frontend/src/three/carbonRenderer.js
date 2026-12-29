import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from "three";
import { carbonLight } from "../data/pointerField";
import { carbonVertexShader, carbonFragmentShader } from "./carbonShader";

const PIXEL_BUDGET = 2_000_000;

// One transparent WebGL surface for all visible cards. The actual DOM text,
// borders, keyboard controls and hover behavior remain ordinary accessible HTML.
export function createCarbonRenderer(portfolio, cards, onContextLost, { allowSoftware = false } = {}) {
  const main = portfolio.querySelector("main");
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  // Software rasterizers can turn a decorative material into a CPU bottleneck.
  // The renderer identity is checked locally, never stored or transmitted.
  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const name = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : "";
  if (!allowSoftware && /swiftshader|llvmpipe|software rasterizer|softpipe/i.test(name)) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("Software WebGL: using CSS carbon");
  }
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 1, 0, 0.1, 10);
  camera.position.z = 2;
  const geometry = new PlaneGeometry(1, 1);
  const materials = new Map();
  let disposed = false;
  let shaderError = false;
  let visibleLastFrame = false;
  let width = 0, height = 0, ratio = 0;

  renderer.setClearColor(0x000000, 0);
  renderer.debug.onShaderError = () => { shaderError = true; };
  canvas.className = "developer-carbon-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.carbonRenderer = "webgl";
  main.prepend(canvas);
  main.dataset.carbonWebgl = "true";

  function lost(event) {
    event.preventDefault();
    onContextLost();
  }
  canvas.addEventListener("webglcontextlost", lost);

  function resize(viewWidth, viewHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(PIXEL_BUDGET / Math.max(1, viewWidth * viewHeight)));
    if (viewWidth === width && viewHeight === height && dpr === ratio) return;
    width = viewWidth;
    height = viewHeight;
    ratio = dpr;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.top = height;
    camera.updateProjectionMatrix();
  }

  function plane(card) {
    let mesh = materials.get(card);
    if (!mesh) {
      const material = new ShaderMaterial({
        vertexShader: carbonVertexShader,
        fragmentShader: carbonFragmentShader,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uSize: { value: new Vector2(1, 1) },
          uPointer: { value: new Vector2() },
          uStrength: { value: 0 },
        },
      });
      mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      materials.set(card, mesh);
      scene.add(mesh);
    }
    return mesh;
  }

  function render(rectangles, pointer, viewWidth, viewHeight) {
    if (disposed) return;
    resize(viewWidth, viewHeight);
    const active = new Set();
    for (const mesh of materials.values()) mesh.visible = false;
    // Read layout/opacity first; the CSS weave stays in place during fade-in.
    const drawable = rectangles.filter(([card, rect]) => rect.width > 1 && rect.height > 1
      && rect.bottom > 0 && rect.top < height && rect.right > 0 && rect.left < width
      && Number(getComputedStyle(card).opacity) >= .99);
    for (const [card, rect] of drawable) {
      const mesh = plane(card);
      const left = rect.left + card.clientLeft;
      const top = rect.top + card.clientTop;
      const w = card.clientWidth;
      const h = card.clientHeight;
      const light = carbonLight({ left, top, width: w, height: h }, pointer);
      mesh.visible = true;
      mesh.position.set(left + w / 2, height - top - h / 2, 0);
      mesh.scale.set(w, h, 1);
      mesh.material.uniforms.uSize.value.set(w, h);
      mesh.material.uniforms.uPointer.value.set(light.x, light.y);
      mesh.material.uniforms.uStrength.value = light.strength;
      active.add(card);
    }
    if (active.size || visibleLastFrame) {
      renderer.render(scene, camera);
      if (shaderError || renderer.getContext().isContextLost()) throw new Error("Carbon material rendering unavailable");
    }
    visibleLastFrame = active.size > 0;
    // Only hide a CSS material after its WebGL surface was successfully drawn.
    for (const card of cards) {
      if (active.has(card)) {
        if (card.dataset.carbonRendered !== "true") card.dataset.carbonRendered = "true";
      } else if (card.dataset.carbonRendered) delete card.dataset.carbonRendered;
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener("webglcontextlost", lost);
    for (const card of cards) delete card.dataset.carbonRendered;
    delete main.dataset.carbonWebgl;
    for (const mesh of materials.values()) {
      scene.remove(mesh);
      mesh.material.dispose();
    }
    materials.clear();
    geometry.dispose();
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }
  return { render, dispose };
}
