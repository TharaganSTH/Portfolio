// A local cursor field: short radial streaks, strongest near the pointer.
export const FIELD_RADIUS = 210;
export const LIGHT_REACH = 155;

export function pointerInfluence(distance, radius = FIELD_RADIUS) {
  const fraction = 1 - Math.min(1, Math.max(0, distance / radius));
  return fraction * fraction * (3 - 2 * fraction);
}

export function fieldDot(x, y, pointer, radius = FIELD_RADIUS) {
  const dx = x - pointer.x;
  const dy = y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const influence = pointerInfluence(distance, radius) * pointer.strength;
  // A tiny outward displacement and a radial orientation sell the field effect.
  const nx = distance > 0 ? dx / distance : 0;
  const ny = distance > 0 ? dy / distance : 0;
  // Taper the displacement at the exact center so connected grid lines
  // remain continuous instead of tearing apart at the cursor.
  const displacement = influence * 25 * Math.min(1, distance / (radius * .27));
  const halfLength = .55 + influence * .8;
  return {
    x: x + nx * displacement,
    y: y + ny * displacement,
    dx: nx * halfLength,
    dy: ny * halfLength,
    influence,
  };
}

// The blue grid is anchored to document space, not to the viewport.
export function gridScrollOffset(scrollY, spacing = 32) {
  return ((scrollY % spacing) + spacing) % spacing;
}

export function carbonLight(rect, pointer) {
  // Local coordinates are allowed outside the card: the same light travels
  // across the gaps and illuminates nearby cards from the correct direction.
  const x = pointer.x - rect.left;
  const y = pointer.y - rect.top;
  const distance = Math.hypot(
    Math.max(0, -x, x - rect.width),
    Math.max(0, -y, y - rect.height),
  );
  return { x, y, strength: pointerInfluence(distance, LIGHT_REACH) * pointer.strength };
}

// Keep the geometry anchored to the most recent pointer event. Ease only the
// illumination strength so fast movements do not leave a cursor-position lag.
export function advancePointerFrame(pointer, target) {
  const difference = target.strength - pointer.strength;
  return {
    x: target.x,
    y: target.y,
    strength: pointer.strength + (Math.abs(difference) < .005 ? difference : difference * .27),
  };
}

// Use coalesced samples when available to retain the real high-speed path on
// high-polling mice. Always include the latest event, even if none coalesce.
export function pointerSamples(event) {
  const samples = event.getCoalescedEvents?.() ?? [];
  return [...samples.slice(-16), event];
}

// Interpolate across gaps so a quick diagonal move still leaves a connected
// wake, while limiting the work required for a very large pointer jump.
export function samplePointerPath(from, to, spacing = 8, limit = 128) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const count = Math.max(1, Math.min(limit, Math.ceil(distance / spacing)));
  return Array.from({ length: count }, (_, index) => {
    const fraction = (index + 1) / count;
    return index + 1 === count ? { x: to.x, y: to.y } : {
      x: from.x + (to.x - from.x) * fraction,
      y: from.y + (to.y - from.y) * fraction,
    };
  });
}
