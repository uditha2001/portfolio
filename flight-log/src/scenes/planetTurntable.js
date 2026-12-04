// The source paintings supply the front view. Neighbouring longitude sectors reuse
// those colours to suggest the unseen surface without turning the sprite edge-on.
const globes = {
  terralis:  { x: .50, y: .49, rx: .386, ry: .40, seconds: 53 },
  nexora:   { x: .503, y: .535, rx: .35, ry: .35, seconds: 64 },
  quantaris:{ x: .505, y: .515, rx: .367, ry: .373, seconds: 58, orbit: [.53, -.283, .463, .108] },
  forgeon:  { x: .50, y: .522, rx: .366, ry: .366, seconds: 62, orbit: [.48, -.235, .442, .105] },
  skillara: { x: .5, y: .505, rx: .333, ry: .33, seconds: 49, orbit: [.459, -.358, .451, .121] },
  'echo-station': { seconds: 70 }
};
const halfPi = Math.PI / 2;
// Slightly oblique samples distinguish side views from the broad front and rear views.
const viewOffsets = [0, .23, -.06, -.20];
const clamp01 = number => Math.max(0, Math.min(1, number));
const blend = (from, to, amount) => from + (to - from) * amount;

// A single translucent annulus stays in its illustrated orbital plane.
// Remove the front arc from the colour samples used for the turning globe.
function cleanOrbit(source, width, height, orbit) {
  const texture = source.slice();
  const weights = new Float32Array(width * height);
  weights.fill(1);
  if (!orbit) return { texture, weights };
  const [centerY, slope, rx, ry] = orbit;
  for (let x = 0; x < width; x++) {
    const dx = (x + .5) / width - .5;
    if (Math.abs(dx) >= rx) continue;
    const y = height * (centerY + slope * dx + ry * Math.sqrt(1 - (dx / rx) ** 2));
    const band = height * .018;
    const from = Math.max(0, Math.floor(y - band - 1));
    const to = Math.min(height - 1, Math.ceil(y + band + 1));
    for (let row = from; row <= to; row++) {
      const i = row * width + x;
      weights[i] = clamp01((Math.abs(row - y) / band - .52) * 2.5);
      for (let channel = 0; channel < 3; channel++) {
        texture[i * 4 + channel] = blend(source[(from * width + x) * 4 + channel],
          source[(to * width + x) * 4 + channel], (row - from) / (to - from));
      }
    }
  }
  return { texture, weights };
}

function globeSurface(image, id) {
  const { width, height, data: original } = image;
  const profile = globes[id];
  const { texture, weights } = cleanOrbit(original, width, height, profile.orbit);
  const normalX = new Float32Array(width * height);
  const normalZ = new Float32Array(normalX.length);
  const rows = [];
  const center = profile.x * width - .5;
  for (let y = 0; y < height; y++) {
    const latitude = ((y + .5) / height - profile.y) / profile.ry;
    if (Math.abs(latitude) >= 1) continue;
    const radius = width * profile.rx * Math.sqrt(1 - latitude * latitude);
    const start = Math.max(0, Math.ceil(center - radius));
    const end = Math.min(width, Math.ceil(center + radius));
    rows.push({ row: y * width, radius, start, end });
    for (let x = start; x < end; x++) {
      const i = y * width + x;
      const nx = (x - center) / radius;
      const nz2 = Math.max(0, 1 - nx * nx);
      normalX[i] = nx;
      normalZ[i] = Math.sqrt(nz2);
      weights[i] *= clamp01(nz2 * 7) * clamp01((1 - latitude * latitude) * 10)
        * clamp01((original[i * 4 + 3] - 160) / 80);
      if (id === 'nexora') {
        // The cyan docking belt surrounds the moving city.
        weights[i] *= clamp01(Math.abs((y + .5) / height - .52 + ((x + .5) / width - .5) * .095) / .055);
      }
    }
  }

  return (frame, radians) => {
    const section = radians / halfPi;
    const side = Math.floor(section) % 4;
    const fraction = section - Math.floor(section);
    const angleA = -fraction * halfPi + viewOffsets[side];
    const angleB = (1 - fraction) * halfPi + viewOffsets[(side + 1) % 4];
    const cosA = Math.cos(angleA), sinA = Math.sin(angleA);
    const cosB = Math.cos(angleB), sinB = Math.sin(angleB);
    const faceA = side === 1 || side === 2 ? -1 : 1;
    const faceB = side === 0 || side === 1 ? -1 : 1;
    for (const { row, radius, start, end } of rows) {
      for (let x = start; x < end; x++) {
        const i = row + x;
        const opacity = weights[i];
        if (opacity <= 0) continue;
        const nx = normalX[i], nz = normalZ[i];
        const viewA = Math.max(.001, nz * cosA - nx * sinA);
        const viewB = Math.max(.001, nz * cosB - nx * sinB);
        const powerA = (1 - fraction) * viewA * viewA * viewA;
        const powerB = fraction * viewB * viewB * viewB;
        const t = powerB / (powerA + powerB);
        const srcA = center + radius * faceA * (nx * cosA + nz * sinA);
        const srcB = center + radius * faceB * (nx * cosB + nz * sinB);
        const xa = Math.floor(srcA), xb = Math.floor(srcB);
        const a = (row + xa) * 4, b = (row + xb) * 4;
        const f = i * 4;
        for (let c = 0; c < 3; c++) {
          const first = blend(texture[a + c], texture[a + 4 + c], srcA - xa);
          const next = blend(texture[b + c], texture[b + 4 + c], srcB - xb);
          frame[f + c] = blend(original[f + c], blend(first, next, t), opacity);
        }
      }
    }
  };
}

function stationDeck(image) {
  const { width, height, data: source } = image;
  const cx = .508, cy = .458, rx = .432, ry = .118;
  const deck = [];
  const hull = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = ((x + .5) / width - cx) / rx;
      const v = ((y + .5) / height - cy) / ry;
      const r = Math.sqrt(u * u + v * v);
      if (source[(y * width + x) * 4 + 3] < 235 || Math.abs(u) >= 1) continue;
      const tower = Math.abs(u) < .20 && v < .17;
      if (r > .70 && r < .99 && !tower) {
        deck.push({ i: (y * width + x) * 4, u, v, weight: clamp01((r - .70) * 22) * clamp01((.99 - r) * 24) });
      }
      const depth = Math.sqrt(1 - u * u);
      const belowDeck = ((y + .5) / height - cy - ry * depth);
      if (belowDeck > .008 && belowDeck < .059) {
        hull.push({ i: (y * width + x) * 4, u, depth, belowDeck,
          weight: clamp01((belowDeck - .008) * 150) * clamp01((.059 - belowDeck) * 120) });
      }
    }
  }
  function paint(frame, entry, u, v, amount) {
    const x = (cx + rx * u) * width - .5;
    const y = (cy + ry * v) * height - .5;
    const col = Math.floor(x), row = Math.floor(y);
    const i = (row * width + col) * 4;
    const below = i + width * 4;
    const valid = source[i + 3] > 230 && source[below + 3] > 230;
    for (let c = 0; c < 3; c++) {
      const top = blend(source[i + c], source[i + 4 + c], x - col);
      const bottom = blend(source[below + c], source[below + 4 + c], x - col);
      frame[entry.i + c] = blend(source[entry.i + c], blend(top, bottom, y - row), valid ? amount : 0);
    }
  }
  return (frame, radians) => {
    const sin = Math.sin(radians), cos = Math.cos(radians);
    for (const item of deck) {
      let u = item.u * cos + item.v * sin;
      let v = item.v * cos - item.u * sin;
      // The upright antenna occludes a small sector of the back of the deck.
      if (Math.abs(u) < .2 && v < .15) { u = -u; v = -v; }
      paint(frame, item, u, v, item.weight);
    }
    for (const item of hull) {
      const u = item.u * cos - item.depth * sin;
      const depth = Math.sqrt(Math.max(0, 1 - u * u));
      paint(frame, item, u, depth + item.belowDeck / ry, item.weight);
    }
  };
}

export function createTurntable(image, id) {
  const frame = new ImageData(image.data.slice(), image.width, image.height);
  const render = id === 'echo-station' ? stationDeck(image) : globeSurface(image, id);
  return {
    seconds: globes[id].seconds,
    paint(context, radians) {
      render(frame.data, radians);
      context.putImageData(frame, 0, 0);
    }
  };
}

