export interface TerrainData {
  width: number;
  height: number;
  elevations: number[][];
  contourLines: ContourLine[];
}

export interface ContourLine {
  points: { x: number; y: number }[];
  elevation: number;
}

function simpleNoise(x: number, y: number, seed: number = 42): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
  return n - Math.floor(n);
}

function interpolateNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const tl = simpleNoise(xi, yi, seed);
  const tr = simpleNoise(xi + 1, yi, seed);
  const bl = simpleNoise(xi, yi + 1, seed);
  const br = simpleNoise(xi + 1, yi + 1, seed);

  const sx = xf * xf * (3 - 2 * xf);
  const sy = yf * yf * (3 - 2 * yf);

  const top = tl + (tr - tl) * sx;
  const bottom = bl + (br - bl) * sx;

  return top + (bottom - top) * sy;
}

function fbm(x: number, y: number, seed: number): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 0.008;
  let maxValue = 0;

  for (let i = 0; i < 5; i++) {
    value +=
      interpolateNoise(x * frequency, y * frequency, seed + i * 100) *
      amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value / maxValue;
}

export function generateTerrain(
  width: number,
  height: number,
  seed: number = 42,
): TerrainData {
  const gridSize = 10;
  const cols = Math.ceil(width / gridSize) + 1;
  const rows = Math.ceil(height / gridSize) + 1;

  const elevations: number[][] = [];
  let minElev = Infinity;
  let maxElev = -Infinity;

  for (let j = 0; j < rows; j++) {
    elevations[j] = [];
    for (let i = 0; i < cols; i++) {
      const elev = fbm(i * gridSize, j * gridSize, seed);
      elevations[j][i] = elev;
      minElev = Math.min(minElev, elev);
      maxElev = Math.max(maxElev, elev);
    }
  }

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      elevations[j][i] =
        ((elevations[j][i] - minElev) / (maxElev - minElev)) * 200;
    }
  }

  const contourLines = generateContourLines(
    elevations,
    gridSize,
    width,
    height,
  );

  return { width, height, elevations, contourLines };
}

function generateContourLines(
  elevations: number[][],
  gridSize: number,
  width: number,
  height: number,
): ContourLine[] {
  const levels = [20, 50, 80, 110, 140, 170];
  const lines: ContourLine[] = [];

  for (const level of levels) {
    const points: { x: number; y: number }[] = [];
    for (let row = 0; row < elevations.length - 1; row++) {
      for (let col = 0; col < elevations[row].length - 1; col++) {
        const tl = elevations[row][col];
        const tr = elevations[row][col + 1];
        const bl = elevations[row + 1][col];
        const br = elevations[row + 1][col + 1];

        const x = col * gridSize;
        const y = row * gridSize;

        const edges: [number, number][] = [];

        if ((tl - level) * (tr - level) < 0) {
          const t = (level - tl) / (tr - tl);
          edges.push([x + t * gridSize, y]);
        }
        if ((tr - level) * (br - level) < 0) {
          const t = (level - tr) / (br - tr);
          edges.push([x + gridSize, y + t * gridSize]);
        }
        if ((bl - level) * (br - level) < 0) {
          const t = (level - bl) / (br - bl);
          edges.push([x + t * gridSize, y + gridSize]);
        }
        if ((tl - level) * (bl - level) < 0) {
          const t = (level - tl) / (bl - tl);
          edges.push([x, y + t * gridSize]);
        }

        if (edges.length === 2) {
          points.push({ x: edges[0][0], y: edges[0][1] });
          points.push({ x: edges[1][0], y: edges[1][1] });
        }
      }
    }
    if (points.length > 0) {
      lines.push({ points, elevation: level });
    }
  }

  return lines;
}

export function getElevationColor(elevation: number): string {
  if (elevation < 30) return "#1a472a";
  if (elevation < 60) return "#2d5a3d";
  if (elevation < 90) return "#3d6b4f";
  if (elevation < 120) return "#5a7d5f";
  if (elevation < 150) return "#8b7355";
  if (elevation < 180) return "#a08968";
  return "#b8a080";
}
