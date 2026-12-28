// A small, damped 2D height field. Every cell exchanges energy with its
// neighbours, so a cursor disturbance travels outward as real surface waves.
export function createWaterField(width, height) {
  return {
    width, height,
    current: new Float32Array(width * height),
    previous: new Float32Array(width * height),
  };
}

export function disturbWater(field, x, y, amount, radius = 2.5) {
  const { width, height, current, previous } = field;
  const left = Math.max(1, Math.floor(x - radius));
  const right = Math.min(width - 2, Math.ceil(x + radius));
  const top = Math.max(1, Math.floor(y - radius));
  const bottom = Math.min(height - 2, Math.ceil(y + radius));
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      const distance = Math.hypot(col - x, row - y) / radius;
      if (distance >= 1) continue;
      const impulse = amount * (1 - distance * distance) ** 2;
      const index = row * width + col;
      current[index] = Math.max(-3, Math.min(3, current[index] + impulse));
      previous[index] = Math.max(-3, Math.min(3, previous[index] + impulse * .7));
    }
  }
}

export function stepWater(field) {
  const { width, height, current, previous } = field;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const center = current[i];
      const laplacian = current[i - 1] + current[i + 1] + current[i - width] + current[i + width] - 4 * center;
      // Absorbing edges prevent the small viewport from becoming a reflecting tank.
      const edge = Math.min(x, y, width - x - 1, height - y - 1);
      const absorption = edge < 7 ? .83 + edge * .023 : .991;
      previous[i] = (center + (center - previous[i]) * .975 + laplacian * .26) * absorption;
    }
  }
  field.current = previous;
  field.previous = current;
}

// Aerial ocean palette with broad blue variation and very soft interference
// ridges. Coordinates are CSS pixels, so scrolling moves the texture naturally.
export function oceanColor(x, y) {
  const broad = .5 + .5 * Math.sin(x * .0045 + y * .0032 + 1.3 * Math.sin(y * .005));
  const wash = .5 + .5 * Math.sin(y * .009 - x * .004);
  const a = Math.sin(x * .017 + y * .021 + 1.4 * Math.sin(y * .013));
  const b = Math.sin(x * -.026 + y * .015 + 1.8 * Math.sin(x * .009));
  const interference = ((a + b + 2) / 4) ** 5;
  const ridges = .6 * ((a + 1) / 2) ** 9 + .4 * ((b + 1) / 2) ** 8;
  const glint = interference * .55 + ridges * .75;
  return [
    181 + broad * 20 + wash * 8 + glint * 15,
    216 + broad * 13 + wash * 4 + glint * 10,
    239 + broad * 7 + wash * 4 + glint * 5,
  ];
}

export function waterReflection(field, i) {
  const { current, width } = field;
  const slope = (current[i + 1] - current[i - 1]) * .72
    + (current[i + width] - current[i - width]) * .54;
  // A highlight on one slope and a blue shadow on the other, not white rings.
  return Math.max(-22, Math.min(24, slope * 43));
}
