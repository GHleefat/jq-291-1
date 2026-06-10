import { useMemo } from "react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import type { WindTurbine, WakeEffect } from "../../types";

interface WakeVisualProps {
  turbines: WindTurbine[];
  wakeEffects: WakeEffect[];
  windDirection: number;
}

export default function WakeVisual({
  turbines,
  wakeEffects,
  windDirection,
}: WakeVisualProps) {
  const WAKE_LENGTH = 400;
  const WAKE_DECAY = 0.075;

  const wakeCones = useMemo(() => {
    const dirRad = (windDirection * Math.PI) / 180;
    return turbines.map((turbine) => {
      const startRadius = turbine.rotorDiameter / 4;
      const endRadius = startRadius + WAKE_DECAY * WAKE_LENGTH;

      const x1 = turbine.x + Math.sin(dirRad) * 0;
      const y1 = turbine.y - Math.cos(dirRad) * 0;
      const x2 = turbine.x + Math.sin(dirRad) * WAKE_LENGTH;
      const y2 = turbine.y - Math.cos(dirRad) * WAKE_LENGTH;

      const perpX = Math.cos(dirRad);
      const perpY = Math.sin(dirRad);

      const points = [
        `${x1 - perpX * startRadius},${y1 - perpY * startRadius}`,
        `${x2 - perpX * endRadius},${y2 - perpY * endRadius}`,
        `${x2 + perpX * endRadius},${y2 + perpY * endRadius}`,
        `${x1 + perpX * startRadius},${y1 + perpY * startRadius}`,
      ].join(" ");

      return { id: turbine.id, points };
    });
  }, [turbines, windDirection]);

  const wakeLines = useMemo(() => {
    return wakeEffects
      .filter((e) => e.wakeLoss > 0.01)
      .map((effect) => {
        const source = turbines.find((t) => t.id === effect.sourceId);
        const target = turbines.find((t) => t.id === effect.targetId);
        if (!source || !target) return null;

        const intensity = Math.min(effect.wakeLoss * 3, 1);
        const color =
          intensity > 0.5
            ? "#ef4444"
            : intensity > 0.25
              ? "#f59e0b"
              : "#10b981";

        return {
          sourceId: effect.sourceId,
          targetId: effect.targetId,
          x1: source.x,
          y1: source.y,
          x2: target.x,
          y2: target.y,
          intensity,
          color,
          wakeLoss: effect.wakeLoss,
        };
      })
      .filter(Boolean);
  }, [wakeEffects, turbines]);

  const windArrow = useMemo(() => {
    const dirRad = (windDirection * Math.PI) / 180;
    const arrowLength = 60;
    const startX = 100;
    const startY = 80;
    const endX = startX + Math.sin(dirRad) * arrowLength;
    const endY = startY - Math.cos(dirRad) * arrowLength;

    const headLen = 15;
    const angle1 = dirRad + Math.PI / 6;
    const angle2 = dirRad - Math.PI / 6;

    return {
      startX,
      startY,
      endX,
      endY,
      head1X: endX - Math.sin(angle1) * headLen,
      head1Y: endY + Math.cos(angle1) * headLen,
      head2X: endX - Math.sin(angle2) * headLen,
      head2Y: endY + Math.cos(angle2) * headLen,
    };
  }, [windDirection]);

  const windSpeed = useWindFarmStore((s) => s.windConfig.speed);

  return (
    <g className="wake-visual">
      <defs>
        <linearGradient id="wakeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </linearGradient>
        <filter id="wakeBlur">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {wakeCones.map((cone) => (
        <polygon
          key={`cone-${cone.id}`}
          points={cone.points}
          fill="url(#wakeGradient)"
          filter="url(#wakeBlur)"
        />
      ))}

      <g>
        {wakeLines.map(
          (line, idx) =>
            line && (
              <g key={`line-${idx}`}>
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={line.color}
                  strokeWidth={1 + line.intensity * 3}
                  strokeOpacity={0.6}
                  strokeDasharray="8 4"
                />
                <circle
                  cx={(line.x1 + line.x2) / 2}
                  cy={(line.y1 + line.y2) / 2}
                  r={8}
                  fill="rgba(15, 23, 42, 0.9)"
                  stroke={line.color}
                  strokeWidth={1}
                />
                <text
                  x={(line.x1 + line.x2) / 2}
                  y={(line.y1 + line.y2) / 2 + 3}
                  textAnchor="middle"
                  fill={line.color}
                  fontSize={9}
                  fontWeight="bold"
                >
                  -{(line.wakeLoss * 100).toFixed(0)}%
                </text>
              </g>
            ),
        )}
      </g>

      <g transform="translate(0, 0)">
        <rect
          x="20"
          y="30"
          width="160"
          height="100"
          rx="8"
          fill="rgba(15, 23, 42, 0.9)"
          stroke="#334155"
        />
        <text x="100" y="55" textAnchor="middle" fill="#94a3b8" fontSize="11">
          风向指示
        </text>
        <line
          x1={windArrow.startX}
          y1={windArrow.startY}
          x2={windArrow.endX}
          y2={windArrow.endY}
          stroke="#0ea5e9"
          strokeWidth={3}
        />
        <polygon
          points={`${windArrow.endX},${windArrow.endY} ${windArrow.head1X},${windArrow.head1Y} ${windArrow.head2X},${windArrow.head2Y}`}
          fill="#0ea5e9"
        />
        <text
          x="100"
          y="115"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="13"
          fontWeight="600"
        >
          {windSpeed.toFixed(1)} m/s · {windDirection.toFixed(0)}°
        </text>
      </g>
    </g>
  );
}
