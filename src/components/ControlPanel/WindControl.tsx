import { Wind, Compass, ThermometerSun } from "lucide-react";
import { useWindFarmStore } from "../../store/useWindFarmStore";

export default function WindControl() {
  const windConfig = useWindFarmStore((s) => s.windConfig);
  const setWindDirection = useWindFarmStore((s) => s.setWindDirection);
  const setWindSpeed = useWindFarmStore((s) => s.setWindSpeed);
  const setAirDensity = useWindFarmStore((s) => s.setAirDensity);

  const getWindDirectionLabel = (deg: number): string => {
    const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
    const idx = Math.round((deg % 360) / 45) % 8;
    return dirs[idx];
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-4">
        <Wind className="w-5 h-5 text-sky-400" />
        <h3 className="text-base font-semibold text-white">风况参数</h3>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <Compass className="w-4 h-4" />
              <span>风向角度</span>
            </div>
            <span className="text-sm font-mono text-sky-400">
              {windConfig.direction.toFixed(0)}° ·{" "}
              {getWindDirectionLabel(windConfig.direction)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={windConfig.direction}
            onChange={(e) => setWindDirection(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>0° 北</span>
            <span>90° 东</span>
            <span>180° 南</span>
            <span>270° 西</span>
          </div>
        </div>

        <div className="relative mt-6">
          <svg viewBox="0 0 120 120" className="w-28 h-28 mx-auto">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#334155"
              strokeWidth="2"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const x1 = 60 + Math.sin(rad) * 42;
              const y1 = 60 - Math.cos(rad) * 42;
              const x2 = 60 + Math.sin(rad) * 50;
              const y2 = 60 - Math.cos(rad) * 50;
              return (
                <line
                  key={angle}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#475569"
                  strokeWidth="1.5"
                />
              );
            })}
            <text
              x="60"
              y="18"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              N
            </text>
            <text
              x="102"
              y="64"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              E
            </text>
            <text
              x="60"
              y="108"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              S
            </text>
            <text
              x="18"
              y="64"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              W
            </text>
            <g transform={`rotate(${windConfig.direction}, 60, 60)`}>
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="22"
                stroke="#0ea5e9"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <polygon points="60,14 55,26 65,26" fill="#0ea5e9" />
              <circle
                cx="60"
                cy="60"
                r="5"
                fill="#1e293b"
                stroke="#0ea5e9"
                strokeWidth="2"
              />
            </g>
          </svg>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm text-slate-300">风速 (m/s)</label>
            <span className="text-sm font-mono text-sky-400">
              {windConfig.speed.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={25}
            step={0.5}
            value={windConfig.speed}
            onChange={(e) => setWindSpeed(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>微风 1</span>
            <span>强风 12</span>
            <span>风暴 25</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <ThermometerSun className="w-4 h-4" />
              <span>空气密度 (kg/m³)</span>
            </div>
            <span className="text-sm font-mono text-sky-400">
              {windConfig.airDensity.toFixed(3)}
            </span>
          </div>
          <input
            type="range"
            min={1.0}
            max={1.4}
            step={0.005}
            value={windConfig.airDensity}
            onChange={(e) => setAirDensity(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>
      </div>
    </div>
  );
}
