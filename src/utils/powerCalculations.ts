import type { WindTurbine, WindConfig } from "../types";

const MAX_POWER_COEFFICIENT = 0.4;
const CUT_IN_SPEED = 3;
const RATED_SPEED = 12;
const CUT_OUT_SPEED = 25;

export function calculateTurbinePower(
  windSpeed: number,
  rotorDiameter: number,
  airDensity: number,
  ratedPower: number,
): number {
  if (windSpeed < CUT_IN_SPEED || windSpeed > CUT_OUT_SPEED) {
    return 0;
  }

  const sweptArea = Math.PI * Math.pow(rotorDiameter / 2, 2);

  const theoreticalPower =
    0.5 *
    airDensity *
    sweptArea *
    MAX_POWER_COEFFICIENT *
    Math.pow(windSpeed, 3);

  const powerInKw = theoreticalPower / 1000;

  if (windSpeed >= RATED_SPEED) {
    return ratedPower;
  }

  return Math.min(powerInKw, ratedPower);
}

export function calculateTotalPower(turbines: WindTurbine[]): number {
  return turbines.reduce((sum, t) => sum + t.powerOutput, 0);
}

export function calculateEfficiency(
  actualPower: number,
  ratedPower: number,
  turbineCount: number,
): number {
  if (turbineCount === 0) return 0;
  const maxPossiblePower = ratedPower * turbineCount;
  if (maxPossiblePower === 0) return 0;
  return (actualPower / maxPossiblePower) * 100;
}

export function updateTurbinePowerOutputs(
  turbines: WindTurbine[],
  windConfig: WindConfig,
): WindTurbine[] {
  return turbines.map((t) => ({
    ...t,
    powerOutput: calculateTurbinePower(
      t.effectiveWindSpeed,
      t.rotorDiameter,
      windConfig.airDensity,
      t.ratedPower,
    ),
  }));
}

export function formatPower(powerKw: number): string {
  if (powerKw >= 1000) {
    return (powerKw / 1000).toFixed(2) + " MW";
  }
  return powerKw.toFixed(1) + " kW";
}

export function formatEnergy(powerKw: number, hours: number = 8760): string {
  const kwh = powerKw * hours;
  if (kwh >= 1000000) {
    return (kwh / 1000000).toFixed(2) + " GWh";
  }
  if (kwh >= 1000) {
    return (kwh / 1000).toFixed(1) + " MWh";
  }
  return kwh.toFixed(0) + " kWh";
}
