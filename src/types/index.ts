export interface WindTurbine {
  id: string;
  x: number;
  y: number;
  rotorDiameter: number;
  ratedPower: number;
  hubHeight: number;
  effectiveWindSpeed: number;
  powerOutput: number;
}

export interface WindConfig {
  direction: number;
  speed: number;
  airDensity: number;
}

export interface FarmConfig {
  turbineCost: number;
  maintenanceCost: number;
}

export interface WakeEffect {
  sourceId: string;
  targetId: string;
  wakeLoss: number;
  distance: number;
  crossDistance: number;
}

export interface TerrainPoint {
  x: number;
  y: number;
  elevation: number;
}

export interface MapViewState {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface WindFarmStats {
  totalPower: number;
  totalCost: number;
  averageEfficiency: number;
  turbineCount: number;
  annualRevenue: number;
}
