## 1. 架构设计
```mermaid
graph TD
    A["用户交互层(React UI)"] --> B["状态管理层(Zustand)"]
    B --> C["业务逻辑层"]
    C --> D["尾流计算引擎(Jensen模型)"]
    C --> E["发电量计算模块"]
    C --> F["成本计算模块"]
    B --> G["地图渲染层(SVG)"]
    G --> H["地形图渲染"]
    G --> I["风机组件"]
    G --> J["尾流可视化"]
```

## 2. 技术描述
- 前端：React@18 + TypeScript + Vite
- 样式：TailwindCSS@3
- 状态管理：Zustand
- 地图渲染：原生SVG（无需额外地图库）
- 图标库：lucide-react
- 初始化工具：vite-init

## 3. 路由定义
| 路由 | 用途 |
|-----|-----|
| / | 主应用页面（地图+控制面板+统计） |

## 4. 数据模型

### 4.1 数据模型定义
```mermaid
erDiagram
    WIND_TURBINE {
        string id PK
        number x "地图X坐标"
        number y "地图Y坐标"
        number rotorDiameter "转子直径(m)"
        number ratedPower "额定功率(kW)"
        number hubHeight "轮毂高度(m)"
        number effectiveWindSpeed "有效风速(m/s)"
        number powerOutput "实际发电量(kW)"
    }
    
    WIND_CONFIG {
        number direction "风向(度)"
        number speed "风速(m/s)"
        number airDensity "空气密度(kg/m3)"
    }
    
    FARM_CONFIG {
        number turbineCost "单台风机成本(万元)"
        number maintenanceCost "年维护成本比例(%)"
    }
    
    WAKE_EFFECT {
        string sourceId FK "上游风机"
        string targetId FK "下游风机"
        number wakeLoss "尾流损失比例"
        number distance "风机间距(m)"
    }
```

## 5. 核心算法

### 5.1 Jensen尾流模型
风速亏损公式：
```
ΔU/U = 2a / (1 + kx/D)^2
```
其中：
- a = 诱导因子（通常取1/3）
- k = 尾流衰减系数（通常取0.075）
- x = 风机间距（沿风向）
- D = 转子直径

### 5.2 发电量计算
```
P = 0.5 × ρ × A × Cp × U^3
```
其中：
- ρ = 空气密度
- A = 扫风面积 = π × (D/2)^2
- Cp = 风能利用系数（最大约0.47）
- U = 有效风速

## 6. 项目目录结构
```
src/
├── components/
│   ├── Map/
│   │   ├── TerrainMap.tsx      # 地形图组件
│   │   ├── Turbine.tsx         # 风机组件
│   │   ├── WakeVisual.tsx      # 尾流可视化
│   │   └── WindArrow.tsx       # 风向箭头
│   ├── ControlPanel/
│   │   ├── WindControl.tsx     # 风向风速控制
│   │   ├── TurbineParams.tsx   # 风机参数
│   │   └── TurbineList.tsx     # 风机列表
│   └── StatsPanel/
│       ├── PowerStats.tsx      # 发电量统计
│       ├── CostStats.tsx       # 成本统计
│       └── EfficiencyChart.tsx # 效率图表
├── hooks/
│   ├── useMapInteraction.ts    # 地图交互hook
│   └── useDragDrop.ts          # 拖放hook
├── store/
│   └── useWindFarmStore.ts     # Zustand状态管理
├── utils/
│   ├── wakeCalculations.ts     # 尾流计算算法
│   ├── powerCalculations.ts    # 发电量计算
│   ├── costCalculations.ts     # 成本计算
│   └── terrainGenerator.ts     # 地形生成
├── types/
│   └── index.ts                # 类型定义
└── App.tsx
```
