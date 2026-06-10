import { Trash2, Zap, Gauge } from "lucide-react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import { formatPower } from "../../utils/powerCalculations";

export default function TurbineList() {
  const turbines = useWindFarmStore((s) => s.turbines);
  const removeTurbine = useWindFarmStore((s) => s.removeTurbine);
  const selectedTurbineId = useWindFarmStore((s) => s.selectedTurbineId);
  const selectTurbine = useWindFarmStore((s) => s.selectTurbine);
  const clearAllTurbines = useWindFarmStore((s) => s.clearAllTurbines);

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-semibold text-white">
          风机列表 ({turbines.length})
        </h3>
        {turbines.length > 0 && (
          <button
            onClick={clearAllTurbines}
            className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded hover:bg-red-500/10"
          >
            <Trash2 className="w-3 h-3" />
            清空全部
          </button>
        )}
      </div>

      {turbines.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p className="text-sm">暂无风机</p>
          <p className="text-xs mt-1">从上方按钮添加或在地图上点击放置</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {turbines.map((t, idx) => {
            const efficiency =
              t.ratedPower > 0 ? (t.powerOutput / t.ratedPower) * 100 : 0;
            const effColor =
              efficiency > 75
                ? "text-emerald-400"
                : efficiency > 50
                  ? "text-amber-400"
                  : "text-red-400";
            const isSelected = selectedTurbineId === t.id;

            return (
              <div
                key={t.id}
                onClick={() => selectTurbine(isSelected ? null : t.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all ${
                  isSelected
                    ? "bg-sky-500/20 border border-sky-500/50"
                    : "bg-slate-800/50 border border-slate-700 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                    <span className="text-xs font-bold text-slate-300">
                      #{idx + 1}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span className="text-sm font-medium text-white">
                        {formatPower(t.powerOutput)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Gauge className="w-3 h-3 text-slate-500" />
                      <span className="text-xs text-slate-500">
                        {t.effectiveWindSpeed.toFixed(1)} m/s
                      </span>
                      <span className={`text-xs font-semibold ${effColor}`}>
                        · {efficiency.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTurbine(t.id);
                  }}
                  className="p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
