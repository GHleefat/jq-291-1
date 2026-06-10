import { useMemo } from "react";
import type { TerrainData } from "../../utils/terrainGenerator";
import {
  generateTerrain,
  getElevationColor,
} from "../../utils/terrainGenerator";

interface TerrainMapProps {
  width: number;
  height: number;
}

export default function TerrainMap({ width, height }: TerrainMapProps) {
  const terrain = useMemo<TerrainData>(() => {
    return generateTerrain(width, height);
  }, [width, height]);

  const cells = useMemo(() => {
    const result: JSX.Element[] = [];
    const gridSize = 10;

    for (let j = 0; j < terrain.elevations.length - 1; j++) {
      for (let i = 0; i < terrain.elevations[j].length - 1; i++) {
        const x = i * gridSize;
        const y = j * gridSize;
        const e1 = terrain.elevations[j][i];
        const e2 = terrain.elevations[j][i + 1];
        const e3 = terrain.elevations[j + 1][i];
        const e4 = terrain.elevations[j + 1][i + 1];
        const avgElevation = (e1 + e2 + e3 + e4) / 4;
        const color = getElevationColor(avgElevation);

        result.push(
          <rect
            key={`cell-${i}-${j}`}
            x={x}
            y={y}
            width={gridSize + 0.5}
            height={gridSize + 0.5}
            fill={color}
          />,
        );
      }
    }
    return result;
  }, [terrain]);

  return (
    <g className="terrain-layer">
      <defs>
        <filter id="terrainShade" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" />
        </filter>
      </defs>
      <g filter="url(#terrainShade)">{cells}</g>
      {terrain.contourLines.map((line, idx) => (
        <polyline
          key={`contour-${idx}`}
          points={line.points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={0.5}
        />
      ))}
      <defs>
        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="url(#grid)" />
    </g>
  );
}
