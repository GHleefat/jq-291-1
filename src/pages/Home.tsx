import { Wind, Info } from "lucide-react";
import WindFarmMap from "../components/Map/WindFarmMap";
import WindControl from "../components/ControlPanel/WindControl";
import TurbineParams from "../components/ControlPanel/TurbineParams";
import TurbineList from "../components/ControlPanel/TurbineList";
import PowerStats from "../components/StatsPanel/PowerStats";
import CostStats from "../components/StatsPanel/CostStats";

export default function Home() {
  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
      <header className="h-14 flex-shrink-0 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center">
            <Wind className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              风电场布局优化系统
            </h1>
            <p className="text-xs text-slate-400">Wind Farm Layout Optimizer</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <Info className="w-4 h-4" />
            使用说明
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-72 flex-shrink-0 bg-slate-900/50 border-r border-slate-800 overflow-y-auto">
          <div className="p-5 space-y-6">
            <WindControl />
            <div className="border-t border-slate-800 pt-6">
              <TurbineParams />
            </div>
            <div className="border-t border-slate-800 pt-6">
              <TurbineList />
            </div>
          </div>
        </aside>

        <main className="flex-1 relative min-w-0">
          <WindFarmMap />
        </main>

        <aside className="w-72 flex-shrink-0 bg-slate-900/50 border-l border-slate-800 overflow-y-auto">
          <div className="p-5 space-y-6">
            <PowerStats />
            <div className="border-t border-slate-800 pt-6">
              <CostStats />
            </div>
            <div className="border-t border-slate-800 pt-6">
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-white">操作提示</h3>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                    <span>鼠标滚轮可缩放地图</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                    <span>拖拽空白区域可平移地图</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                    <span>点击右上角按钮添加风机</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                    <span>拖拽风机可调整位置</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                    <span>绿色虚线表示尾流影响较小</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                    <span>红色虚线表示尾流影响严重</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
