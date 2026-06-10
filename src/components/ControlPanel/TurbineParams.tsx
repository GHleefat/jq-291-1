import { Settings, CircleDollarSign, Wrench } from "lucide-react";
import { useWindFarmStore } from "../../store/useWindFarmStore";

export default function TurbineParams() {
  const farmConfig = useWindFarmStore((s) => s.farmConfig);
  const setTurbineCost = useWindFarmStore((s) => s.setTurbineCost);
  const setMaintenanceCost = useWindFarmStore((s) => s.setMaintenanceCost);
  const defaultRotorDiameter = useWindFarmStore((s) => s.defaultRotorDiameter);
  const defaultRatedPower = useWindFarmStore((s) => s.defaultRatedPower);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-emerald-400" />
        <h3 className="text-base font-semibold text-white">风机参数</h3>
      </div>

      <div className="space-y-4">
        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-xs text-slate-400 mb-2">当前风机规格（默认）</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-slate-500">额定功率</span>
              <p className="text-white font-semibold">
                {defaultRatedPower / 1000} MW
              </p>
            </div>
            <div>
              <span className="text-slate-500">转子直径</span>
              <p className="text-white font-semibold">
                {defaultRotorDiameter} m
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <CircleDollarSign className="w-4 h-4" />
              <span>单台成本 (万元)</span>
            </div>
            <span className="text-sm font-mono text-emerald-400">
              {farmConfig.turbineCost}
            </span>
          </div>
          <input
            type="range"
            min={100}
            max={2000}
            step={50}
            value={farmConfig.turbineCost}
            onChange={(e) => setTurbineCost(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <Wrench className="w-4 h-4" />
              <span>年维护成本率 (%)</span>
            </div>
            <span className="text-sm font-mono text-amber-400">
              {farmConfig.maintenanceCost}%
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={farmConfig.maintenanceCost}
            onChange={(e) => setMaintenanceCost(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>
      </div>
    </div>
  );
}
