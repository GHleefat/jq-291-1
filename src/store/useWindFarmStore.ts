import { create } from "zustand";
import type {
  WindTurbine,
  WindConfig,
  FarmConfig,
  MapViewState,
  WakeEffect,
} from "../types";
import {
  calculateWakeEffects,
  calculateEffectiveWindSpeed,
} from "../utils/wakeCalculations";
import { updateTurbinePowerOutputs } from "../utils/powerCalculations";

interface WindFarmState {
  turbines: WindTurbine[];
  windConfig: WindConfig;
  farmConfig: FarmConfig;
  mapView: MapViewState;
  wakeEffects: WakeEffect[];
  selectedTurbineId: string | null;
  isDraggingTurbine: boolean;
  defaultRotorDiameter: number;
  defaultRatedPower: number;
  defaultHubHeight: number;

  setWindDirection: (dir: number) => void;
  setWindSpeed: (speed: number) => void;
  setAirDensity: (density: number) => void;
  setTurbineCost: (cost: number) => void;
  setMaintenanceCost: (rate: number) => void;

  addTurbine: (x: number, y: number) => void;
  updateTurbinePosition: (id: string, x: number, y: number) => void;
  removeTurbine: (id: string) => void;
  selectTurbine: (id: string | null) => void;
  clearAllTurbines: () => void;

  setMapZoom: (zoom: number) => void;
  setMapOffset: (x: number, y: number) => void;
  setDraggingTurbine: (dragging: boolean) => void;

  recalculateWakeEffects: () => void;
}

let turbineCounter = 0;

function generateTurbineId(): string {
  turbineCounter++;
  return `turbine-${Date.now()}-${turbineCounter}`;
}

export const useWindFarmStore = create<WindFarmState>((set, get) => ({
  turbines: [],
  windConfig: {
    direction: 0,
    speed: 8,
    airDensity: 1.225,
  },
  farmConfig: {
    turbineCost: 800,
    maintenanceCost: 3,
  },
  mapView: {
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  },
  wakeEffects: [],
  selectedTurbineId: null,
  isDraggingTurbine: false,
  defaultRotorDiameter: 80,
  defaultRatedPower: 2000,
  defaultHubHeight: 80,

  setWindDirection: (dir: number) => {
    set({ windConfig: { ...get().windConfig, direction: dir } });
    get().recalculateWakeEffects();
  },
  setWindSpeed: (speed: number) => {
    set({ windConfig: { ...get().windConfig, speed } });
    get().recalculateWakeEffects();
  },
  setAirDensity: (density: number) => {
    set({ windConfig: { ...get().windConfig, airDensity: density } });
    get().recalculateWakeEffects();
  },
  setTurbineCost: (cost: number) => {
    set({ farmConfig: { ...get().farmConfig, turbineCost: cost } });
  },
  setMaintenanceCost: (rate: number) => {
    set({ farmConfig: { ...get().farmConfig, maintenanceCost: rate } });
  },

  addTurbine: (x: number, y: number) => {
    const state = get();
    const newTurbine: WindTurbine = {
      id: generateTurbineId(),
      x,
      y,
      rotorDiameter: state.defaultRotorDiameter,
      ratedPower: state.defaultRatedPower,
      hubHeight: state.defaultHubHeight,
      effectiveWindSpeed: state.windConfig.speed,
      powerOutput: 0,
    };
    const turbines = [...state.turbines, newTurbine];
    set({ turbines });
    get().recalculateWakeEffects();
  },

  updateTurbinePosition: (id: string, x: number, y: number) => {
    const turbines = get().turbines.map((t) =>
      t.id === id ? { ...t, x, y } : t,
    );
    set({ turbines });
    get().recalculateWakeEffects();
  },

  removeTurbine: (id: string) => {
    const state = get();
    const turbines = state.turbines.filter((t) => t.id !== id);
    const selectedId =
      state.selectedTurbineId === id ? null : state.selectedTurbineId;
    set({ turbines, selectedTurbineId: selectedId });
    get().recalculateWakeEffects();
  },

  selectTurbine: (id: string | null) => {
    set({ selectedTurbineId: id });
  },

  clearAllTurbines: () => {
    set({ turbines: [], selectedTurbineId: null, wakeEffects: [] });
  },

  setMapZoom: (zoom: number) => {
    const clampedZoom = Math.max(0.5, Math.min(3, zoom));
    set({ mapView: { ...get().mapView, zoom: clampedZoom } });
  },
  setMapOffset: (x: number, y: number) => {
    set({ mapView: { ...get().mapView, offsetX: x, offsetY: y } });
  },
  setDraggingTurbine: (dragging: boolean) => {
    set({ isDraggingTurbine: dragging });
  },

  recalculateWakeEffects: () => {
    const state = get();
    const wakeEffects = calculateWakeEffects(
      state.turbines,
      state.windConfig.direction,
    );

    const turbinesWithSpeed = state.turbines.map((t) => ({
      ...t,
      effectiveWindSpeed: calculateEffectiveWindSpeed(
        t.id,
        state.windConfig.speed,
        wakeEffects,
      ),
    }));

    const turbinesWithPower = updateTurbinePowerOutputs(
      turbinesWithSpeed,
      state.windConfig,
    );

    set({ turbines: turbinesWithPower, wakeEffects });
  },
}));
