import type { WindTurbine, WindFarmStats } from "../types";
import { calculateTotalPower, calculateEfficiency } from "./powerCalculations";

const ELECTRICITY_PRICE = 0.5;

export function calculateTotalCost(
  turbineCount: number,
  turbineCost: number,
  maintenanceRate: number,
): { capital: number; annual: number } {
  const capital = turbineCount * turbineCost;
  const annual = capital * (maintenanceRate / 100);
  return { capital, annual };
}

export function calculateAnnualRevenue(
  powerKw: number,
  hoursPerYear: number = 8760,
): number {
  return (powerKw * hoursPerYear * ELECTRICITY_PRICE) / 10000;
}

export function calculateROI(
  annualRevenue: number,
  capitalCost: number,
): number {
  if (capitalCost === 0) return 0;
  return (annualRevenue / capitalCost) * 100;
}

export function calculateFarmStats(
  turbines: WindTurbine[],
  turbineCost: number,
  maintenanceRate: number,
  defaultRatedPower: number,
): WindFarmStats {
  const totalPower = calculateTotalPower(turbines);
  const { capital } = calculateTotalCost(
    turbines.length,
    turbineCost,
    maintenanceRate,
  );
  const annualRevenue = calculateAnnualRevenue(totalPower);
  const avgEfficiency = calculateEfficiency(
    totalPower,
    defaultRatedPower,
    turbines.length,
  );

  return {
    totalPower,
    totalCost: capital,
    averageEfficiency: avgEfficiency,
    turbineCount: turbines.length,
    annualRevenue,
  };
}

export function formatCurrency(value: number): string {
  if (value >= 10000) {
    return (value / 10000).toFixed(1) + " 亿元";
  }
  if (value >= 1) {
    return value.toFixed(1) + " 万元";
  }
  return (value * 10000).toFixed(0) + " 元";
}
