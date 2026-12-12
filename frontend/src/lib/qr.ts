/**
 * Minimal ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level L, Versions 1-6).
 * Supports URLs up to 134 UTF-8 bytes with zero external dependencies.
 */

const VERSION_SPECS: Array<{
  version: number;
  size: number;
  dataCodewords: number;
  ecCodewords: number;
  alignmentCenters: number[];
}> = [
  { version: 1, size: 21, dataCodewords: 19, ecCodewords: 7, alignmentCenters: [] },
  { version: 2, size: 25, dataCodewords: 34, ecCodewords: 10, alignmentCenters: [6, 18] },
  { version: 3, size: 29, dataCodewords: 55, ecCodewords: 15, alignmentCenters: [6, 22] },
  { version: 4, size: 33, dataCodewords: 80, ecCodewords: 20, alignmentCenters: [6, 26] },
  { version: 5, size: 37, dataCodewords: 108, ecCodewords: 26, alignmentCenters: [6, 30] },
  { version: 6, size: 41, dataCodewords: 136, ecCodewords: 36, alignmentCenters: [6, 34] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function computeEcc(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Array<number>(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let j = 0; j < ecCount; j += 1) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

function placeFinder(grid: number[][], reserved: boolean[][], row: number, col: number): void {
  const size = grid.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      reserved[r][c] = true;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      grid[r][c] = inOuter && (isBorder || isInner) ? 1 : 0;
    }
  }
}

function placeAlignment(grid: number[][], reserved: boolean[][], cr: number, cc: number): void {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const r = cr + dr;
      const c = cc + dc;
      reserved[r][c] = true;
      const onEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
      grid[r][c] = onEdge || (dr === 0 && dc === 0) ? 1 : 0;
    }
  }
}

function encodeFormatInfo(maskPattern: number): number {
  // ECC Level L = 01
  const data = (0b01 << 3) | maskPattern;
  let bits = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((bits >> i) & 1) {
      bits ^= poly << (i - 10);
    }
  }
  return ((data << 10) | bits) ^ 0b101010000010010;
}

function applyFormatInfo(grid: number[][], maskPattern: number): void {
  const size = grid.length;
  const fmt = encodeFormatInfo(maskPattern);

  const coords1: Array<[number, number]> = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];

  const coords2: Array<[number, number]> = [
    [size - 1, 8],
    [size - 2, 8],
    [size - 3, 8],
    [size - 4, 8],
    [size - 5, 8],
    [size - 6, 8],
    [size - 7, 8],
    [8, size - 8],
    [8, size - 7],
    [8, size - 6],
    [8, size - 5],
    [8, size - 4],
    [8, size - 3],
    [8, size - 2],
    [8, size - 1],
  ];

  for (let i = 0; i < 15; i += 1) {
    const bit = (fmt >> (14 - i)) & 1;
    const [r1, c1] = coords1[i];
    const [r2, c2] = coords2[i];
    grid[r1][c1] = bit;
    grid[r2][c2] = bit;
  }
}

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function penaltyScore(grid: number[][]): number {
  const size = grid.length;
  let score = 0;
  for (let r = 0; r < size; r += 1) {
    let run = 1;
    for (let c = 1; c < size; c += 1) {
      if (grid[r][c] === grid[r][c - 1]) {
        run += 1;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < size; c += 1) {
    let run = 1;
    for (let r = 1; r < size; r += 1) {
      if (grid[r][c] === grid[r - 1][c]) {
        run += 1;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  return score;
}

export function generateQrMatrix(text: string): number[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec =
    VERSION_SPECS.find((v) => v.dataCodewords >= bytes.length + 2) ??
    VERSION_SPECS[VERSION_SPECS.length - 1];

  const maxPayloadBytes = spec.dataCodewords - 2;
  const trimmedBytes = bytes.slice(0, maxPayloadBytes);

  const bits: number[] = [];
  const pushBits = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(trimmedBytes.length, 8);
  for (const b of trimmedBytes) pushBits(b, 8);

  const totalDataBits = spec.dataCodewords * 8;
  pushBits(0, Math.min(4, totalDataBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCodewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    dataCodewords.push(byte);
  }

  let padIdx = 0;
  while (dataCodewords.length < spec.dataCodewords) {
    dataCodewords.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx += 1;
  }

  // Note: Version 5 & 6 have 2 RS blocks for Level L in ISO spec; handle 1 or 2 blocks cleanly:
  let allCodewords: number[];
  if (spec.version <= 4) {
    const ec = computeEcc(dataCodewords, spec.ecCodewords);
    allCodewords = [...dataCodewords, ...ec];
  } else {
    // Version 5 (2 blocks of 54 + 13 EC each), Version 6 (2 blocks of 68 + 18 EC each)
    const halfData = spec.dataCodewords / 2;
    const halfEc = spec.ecCodewords / 2;
    const d1 = dataCodewords.slice(0, halfData);
    const d2 = dataCodewords.slice(halfData);
    const e1 = computeEcc(d1, halfEc);
    const e2 = computeEcc(d2, halfEc);
    allCodewords = [];
    for (let i = 0; i < halfData; i += 1) {
      allCodewords.push(d1[i], d2[i]);
    }
    for (let i = 0; i < halfEc; i += 1) {
      allCodewords.push(e1[i], e2[i]);
    }
  }

  const streamBits: number[] = [];
  for (const cw of allCodewords) {
    for (let i = 7; i >= 0; i -= 1) {
      streamBits.push((cw >> i) & 1);
    }
  }

  const size = spec.size;
  const baseGrid = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const reserved = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  placeFinder(baseGrid, reserved, 0, 0);
  placeFinder(baseGrid, reserved, 0, size - 7);
  placeFinder(baseGrid, reserved, size - 7, 0);

  if (spec.alignmentCenters.length > 0) {
    const [a, b] = spec.alignmentCenters;
    const centers: Array<[number, number]> = [
      [b, b],
    ];
    for (const [r, c] of centers) {
      if (!reserved[r][c]) {
        placeAlignment(baseGrid, reserved, r, c);
      }
    }
    void a;
  }

  for (let i = 8; i < size - 8; i += 1) {
    reserved[6][i] = true;
    baseGrid[6][i] = i % 2 === 0 ? 1 : 0;
    reserved[i][6] = true;
    baseGrid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Dark module
  reserved[4 * spec.version + 9][8] = true;
  baseGrid[4 * spec.version + 9][8] = 1;

  // Reserve format info cells
  for (let i = 0; i <= 8; i += 1) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }

  // Place data bits zig-zag
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let i = 0; i < size; i += 1) {
      const r = up ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (!reserved[r][c]) {
          baseGrid[r][c] = bitIdx < streamBits.length ? streamBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    up = !up;
  }

  let bestGrid = baseGrid;
  let bestScore = Infinity;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (reserved[r][c] ? val : maskBit(mask, r, c) ? val ^ 1 : val))
    );
    applyFormatInfo(candidate, mask);
    const score = penaltyScore(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}

export function qrMatrixToSvgString(matrix: number[][], quietZone = 4): string {
  const n = matrix.length;
  const total = n + quietZone * 2;
  const rects: string[] = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c] === 1) {
        rects.push(`<rect x="${c + quietZone}" y="${r + quietZone}" width="1" height="1" />`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF"/><g fill="#262027">${rects.join("")}</g></svg>`;
}
