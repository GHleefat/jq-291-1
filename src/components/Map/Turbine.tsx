import { useRef, useState, useCallback, useEffect } from "react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import type { WindTurbine } from "../../types";

interface TurbineProps {
  turbine: WindTurbine;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  zoom: number;
}

export default function Turbine({
  turbine,
  isSelected,
  onSelect,
  zoom,
}: TurbineProps) {
  const turbineRef = useRef<SVGGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);

  const updateTurbinePosition = useWindFarmStore(
    (s) => s.updateTurbinePosition,
  );
  const setDraggingTurbine = useWindFarmStore((s) => s.setDraggingTurbine);

  const efficiency =
    turbine.ratedPower > 0
      ? (turbine.powerOutput / turbine.ratedPower) * 100
      : 0;

  const getEfficiencyColor = () => {
    if (efficiency > 75) return "#10b981";
    if (efficiency > 50) return "#f59e0b";
    return "#ef4444";
  };

  useEffect(() => {
    svgRef.current = document.querySelector(".map-container svg");
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(turbine.id);
      setIsDragging(true);
      setDraggingTurbine(true);

      if (svgRef.current) {
        const pt = svgRef.current.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgP = pt.matrixTransform(
          svgRef.current.getScreenCTM()?.inverse(),
        );
        setDragOffset({
          x: svgP.x - turbine.x,
          y: svgP.y - turbine.y,
        });
      }
    },
    [turbine.id, turbine.x, turbine.y, onSelect, setDraggingTurbine],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!svgRef.current) return;
      const pt = svgRef.current.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());

      const newX = Math.max(40, Math.min(1960, svgP.x - dragOffset.x));
      const newY = Math.max(40, Math.min(960, svgP.y - dragOffset.y));
      updateTurbinePosition(turbine.id, newX, newY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDraggingTurbine(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [
    isDragging,
    dragOffset,
    turbine.id,
    updateTurbinePosition,
    setDraggingTurbine,
  ]);

  const baseSize = 24 / zoom;
  const rotorDiameter = (turbine.rotorDiameter / 2000) * 100;

  return (
    <g
      ref={turbineRef}
      className="turbine cursor-grab active:cursor-grabbing"
      transform={`translate(${turbine.x}, ${turbine.y})`}
      onMouseDown={handleMouseDown}
    >
      {isSelected && (
        <circle
          r={baseSize * 1.8}
          fill="none"
          stroke="#0ea5e9"
          strokeWidth={2}
          strokeDasharray="4 3"
          className="animate-spin"
          style={{ animationDuration: "8s" }}
        />
      )}

      <circle
        r={rotorDiameter / 2}
        fill="rgba(14, 165, 233, 0.05)"
        stroke="rgba(14, 165, 233, 0.2)"
        strokeWidth={1}
      />

      <rect
        x={-baseSize * 0.15}
        y={0}
        width={baseSize * 0.3}
        height={baseSize * 0.8}
        fill="#475569"
        rx={2}
      />

      <circle
        r={baseSize * 0.35}
        fill="#1e293b"
        stroke="#334155"
        strokeWidth={1}
      />

      {[0, 1, 2].map((i) => {
        const angle = i * 120 + Date.now() / 50;
        return (
          <g key={i} transform={`rotate(${angle})`}>
            <path
              d={`M 0 ${-baseSize * 0.1} Q ${baseSize * 0.4} ${-baseSize * 0.5} ${baseSize * 0.8} 0 Q ${baseSize * 0.4} ${baseSize * 0.1} 0 ${baseSize * 0.1} Z`}
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth={0.5}
            />
          </g>
        );
      })}

      <circle
        r={baseSize * 0.15}
        fill={getEfficiencyColor()}
        stroke="#fff"
        strokeWidth={1}
      />

      {isSelected && (
        <g transform={`translate(0, ${baseSize * 1.3})`}>
          <rect
            x={-baseSize * 2}
            y={-baseSize * 0.4}
            width={baseSize * 4}
            height={baseSize * 1.5}
            rx={4}
            fill="rgba(15, 23, 42, 0.95)"
            stroke="#334155"
          />
          <text
            x={0}
            y={baseSize * 0.15}
            textAnchor="middle"
            fill="#fff"
            fontSize={baseSize * 0.35}
            fontWeight="600"
          >
            {(turbine.powerOutput / 1000).toFixed(2)} MW
          </text>
          <text
            x={0}
            y={baseSize * 0.7}
            textAnchor="middle"
            fill={getEfficiencyColor()}
            fontSize={baseSize * 0.28}
          >
            {turbine.effectiveWindSpeed.toFixed(1)} m/s ·{" "}
            {efficiency.toFixed(0)}%
          </text>
        </g>
      )}
    </g>
  );
}
