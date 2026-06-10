import { useRef, useState, useCallback, useEffect } from "react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import TerrainMap from "./TerrainMap";
import Turbine from "./Turbine";
import WakeVisual from "./WakeVisual";
import { Plus, ZoomIn, ZoomOut, Move, RotateCcw } from "lucide-react";

const MAP_WIDTH = 2000;
const MAP_HEIGHT = 1000;

export default function WindFarmMap() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isPlacingTurbine, setIsPlacingTurbine] = useState(false);

  const turbines = useWindFarmStore((s) => s.turbines);
  const wakeEffects = useWindFarmStore((s) => s.wakeEffects);
  const windDirection = useWindFarmStore((s) => s.windConfig.direction);
  const selectedTurbineId = useWindFarmStore((s) => s.selectedTurbineId);
  const selectTurbine = useWindFarmStore((s) => s.selectTurbine);
  const addTurbine = useWindFarmStore((s) => s.addTurbine);
  const mapView = useWindFarmStore((s) => s.mapView);
  const setMapZoom = useWindFarmStore((s) => s.setMapZoom);
  const setMapOffset = useWindFarmStore((s) => s.setMapOffset);
  const isDraggingTurbine = useWindFarmStore((s) => s.isDraggingTurbine);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setMapZoom(mapView.zoom + delta);
    },
    [mapView.zoom, setMapZoom],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isDraggingTurbine) return;

      if (isPlacingTurbine) {
        if (svgRef.current) {
          const pt = svgRef.current.createSVGPoint();
          pt.x = e.clientX;
          pt.y = e.clientY;
          const svgP = pt.matrixTransform(
            svgRef.current.getScreenCTM()?.inverse(),
          );
          addTurbine(svgP.x, svgP.y);
          setIsPlacingTurbine(false);
        }
        return;
      }

      selectTurbine(null);
      setIsPanning(true);
      setPanStart({
        x: e.clientX - mapView.offsetX,
        y: e.clientY - mapView.offsetY,
      });
    },
    [
      isDraggingTurbine,
      isPlacingTurbine,
      mapView.offsetX,
      mapView.offsetY,
      selectTurbine,
      addTurbine,
    ],
  );

  useEffect(() => {
    if (!isPanning) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMapOffset(e.clientX - panStart.x, e.clientY - panStart.y);
    };

    const handleMouseUp = () => {
      setIsPanning(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isPanning, panStart, setMapOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (svgRef.current) {
      const pt = svgRef.current.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
      setMousePos({ x: svgP.x, y: svgP.y });
    }
  }, []);

  const handleResetView = () => {
    setMapZoom(1);
    setMapOffset(0, 0);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-slate-900 overflow-hidden map-container ${
        isPlacingTurbine
          ? "cursor-crosshair"
          : isPanning
            ? "cursor-grabbing"
            : "cursor-grab"
      }`}
      onWheel={handleWheel}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        <defs>
          <clipPath id="mapClip">
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} rx="8" />
          </clipPath>
        </defs>

        <g
          clipPath="url(#mapClip)"
          transform={`translate(${mapView.offsetX / mapView.zoom}, ${mapView.offsetY / mapView.zoom}) scale(${mapView.zoom})`}
          style={{ transformOrigin: "center center" }}
        >
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} rx="8" fill="#0f172a" />
          <TerrainMap width={MAP_WIDTH} height={MAP_HEIGHT} />
          <rect
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            rx="8"
            fill="none"
            stroke="#334155"
            strokeWidth="2"
          />

          <WakeVisual
            turbines={turbines}
            wakeEffects={wakeEffects}
            windDirection={windDirection}
          />

          {turbines.map((turbine) => (
            <Turbine
              key={turbine.id}
              turbine={turbine}
              isSelected={selectedTurbineId === turbine.id}
              onSelect={selectTurbine}
              zoom={mapView.zoom}
            />
          ))}
        </g>
      </svg>

      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-lg p-1.5 border border-slate-700 flex flex-col gap-1">
          <button
            onClick={() => setMapZoom(mapView.zoom + 0.2)}
            className="p-2 rounded hover:bg-slate-700 text-slate-300 transition-colors"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMapZoom(mapView.zoom - 0.2)}
            className="p-2 rounded hover:bg-slate-700 text-slate-300 transition-colors"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2 rounded hover:bg-slate-700 text-slate-300 transition-colors"
            title="重置视图"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-slate-700 flex items-center gap-2">
          <Move className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-mono text-slate-300">
            {(mapView.zoom * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      <div className="absolute top-4 right-4">
        <button
          onClick={() => setIsPlacingTurbine(!isPlacingTurbine)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
            isPlacingTurbine
              ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30"
              : "bg-slate-800/90 backdrop-blur-sm text-slate-200 border border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Plus className="w-4 h-4" />
          {isPlacingTurbine ? "点击地图放置风机" : "添加风机"}
        </button>
      </div>

      <div className="absolute bottom-4 left-4 bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-slate-700">
        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
          <span>
            坐标: ({mousePos.x.toFixed(0)}, {mousePos.y.toFixed(0)})
          </span>
          <span>缩放: {(mapView.zoom * 100).toFixed(0)}%</span>
          <span>风机: {turbines.length}</span>
        </div>
      </div>

      {isPlacingTurbine && (
        <div className="absolute bottom-4 right-4 bg-sky-500/90 backdrop-blur-sm rounded-lg px-4 py-2 text-white text-sm">
          点击地图上任意位置放置风机，按 ESC 取消
        </div>
      )}
    </div>
  );
}
