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
