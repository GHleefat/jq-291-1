import { Zap, TrendingUp, Activity } from "lucide-react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import { formatPower, formatEnergy } from "../../utils/powerCalculations";
import {
  calculateFarmStats,
  formatCurrency,
} from "../../utils/costCalculations";

export default function PowerStats() {
  const turbines = useWindFarmStore((s) => s.turbines);
  const farmConfig = useWindFarmStore((s) => s.farmConfig);
  const defaultRatedPower = useWindFarmStore((s) => s.defaultRatedPower);

  const stats = calculateFarmStats(
    turbines,
    farmConfig.turbineCost,
    farmConfig.maintenanceCost,
    defaultRatedPower,
  );

  const effColor =
    stats.averageEfficiency > 75
      ? "text-emerald-400"
      : stats.averageEfficiency > 50
        ? "text-amber-400"
        : "text-red-400";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-amber-400" />
        <h3 className="text-base font-semibold text-white">发电统计</h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-gradient-to-br from-sky-500/10 to-sky-500/5 rounded-lg border border-sky-500/20">
          <div className="flex items-center gap-1.5 text-xs text-sky-400 mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>总功率</span>
          </div>
          <p className="text-xl font-bold text-white">
            {formatPower(stats.totalPower)}
          </p>
        </div>

        <div className="p-3 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 rounded-lg border border-emerald-500/20">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>年发电量</span>
          </div>
          <p className="text-xl font-bold text-white">
            {formatEnergy(stats.totalPower)}
          </p>
        </div>
      </div>

      <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-slate-400">平均效率</span>
          <span className={`text-lg font-bold ${effColor}`}>
            {stats.averageEfficiency.toFixed(1)}%
          </span>
        </div>
        <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              stats.averageEfficiency > 75
                ? "bg-emerald-500"
                : stats.averageEfficiency > 50
                  ? "bg-amber-500"
                  : "bg-red-500"
            }`}
            style={{ width: `${Math.min(stats.averageEfficiency, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-1.5">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      <div className="p-3 bg-slate-800/30 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-400">风机数量</span>
          <span className="text-lg font-bold text-white">
            {stats.turbineCount} 台
          </span>
        </div>
      </div>
    </div>
  );
}
