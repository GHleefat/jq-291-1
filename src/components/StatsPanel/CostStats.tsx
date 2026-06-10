import { DollarSign, Wallet, PiggyBank, TrendingUp } from "lucide-react";
import { useWindFarmStore } from "../../store/useWindFarmStore";
import {
  calculateFarmStats,
  formatCurrency,
  calculateROI,
  calculateTotalCost,
} from "../../utils/costCalculations";

export default function CostStats() {
  const turbines = useWindFarmStore((s) => s.turbines);
  const farmConfig = useWindFarmStore((s) => s.farmConfig);
  const defaultRatedPower = useWindFarmStore((s) => s.defaultRatedPower);

  const stats = calculateFarmStats(
    turbines,
    farmConfig.turbineCost,
    farmConfig.maintenanceCost,
    defaultRatedPower,
  );

  const { capital, annual } = calculateTotalCost(
    turbines.length,
    farmConfig.turbineCost,
    farmConfig.maintenanceCost,
  );

  const roi = calculateROI(stats.annualRevenue, capital);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <DollarSign className="w-5 h-5 text-emerald-400" />
        <h3 className="text-base font-semibold text-white">成本概算</h3>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-sky-400" />
            <span className="text-sm text-slate-300">初始投资</span>
          </div>
          <span className="text-lg font-bold text-white">
            {formatCurrency(capital)}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2">
            <PiggyBank className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-slate-300">年维护成本</span>
          </div>
          <span className="text-lg font-bold text-amber-400">
            {formatCurrency(annual)}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 rounded-lg border border-emerald-500/20">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-emerald-300">预计年收益</span>
          </div>
          <span className="text-lg font-bold text-emerald-400">
            {formatCurrency(stats.annualRevenue)}
          </span>
        </div>

        <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-400">投资回报率 (ROI)</span>
            <span
              className={`text-xl font-bold ${
                roi > 10
                  ? "text-emerald-400"
                  : roi > 5
                    ? "text-amber-400"
                    : "text-red-400"
              }`}
            >
              {roi.toFixed(1)}%
            </span>
          </div>
          {capital > 0 && (
            <p className="text-xs text-slate-500">
              预计回本周期: {roi > 0 ? (100 / roi).toFixed(1) : "∞"} 年
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
