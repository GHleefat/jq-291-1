import type { WindTurbine, WakeEffect } from "../types";

const WAKE_DECAY_COEFFICIENT = 0.075;
const INDUCTION_FACTOR = 1 / 3;

export function calculateWakeEffects(
  turbines: WindTurbine[],
  windDirection: number,
): WakeEffect[] {
  const effects: WakeEffect[] = [];
  const dirRad = (windDirection * Math.PI) / 180;
  const windDx = Math.sin(dirRad);
  const windDy = -Math.cos(dirRad);

  for (let i = 0; i < turbines.length; i++) {
    for (let j = 0; j < turbines.length; j++) {
      if (i === j) continue;

      const source = turbines[i];
      const target = turbines[j];

      const dx = target.x - source.x;
      const dy = target.y - source.y;

      const downwindDist = dx * windDx + dy * windDy;

      if (downwindDist <= 0) continue;

      const alongDist = downwindDist;
      const perpDist = Math.abs(dx * windDy - dy * windDx);

      const avgRotor = (source.rotorDiameter + target.rotorDiameter) / 2;
      const wakeRadius =
        source.rotorDiameter / 2 + WAKE_DECAY_COEFFICIENT * alongDist;

      if (perpDist > wakeRadius + avgRotor / 2) continue;

      const wakeLoss =
        (2 * INDUCTION_FACTOR) /
        Math.pow(
          1 + (WAKE_DECAY_COEFFICIENT * alongDist) / source.rotorDiameter,
          2,
        );

      const overlapRatio = Math.max(
        0,
        1 - perpDist / (wakeRadius + avgRotor / 2),
      );

      effects.push({
        sourceId: source.id,
        targetId: target.id,
        wakeLoss: wakeLoss * overlapRatio,
        distance: alongDist,
        crossDistance: perpDist,
      });
    }
  }

  return effects;
}

export function calculateEffectiveWindSpeed(
  turbineId: string,
  baseSpeed: number,
  wakeEffects: WakeEffect[],
): number {
  const turbineEffects = wakeEffects.filter((e) => e.targetId === turbineId);

  if (turbineEffects.length === 0) return baseSpeed;

  let totalDeficitSquare = 0;
  for (const effect of turbineEffects) {
    totalDeficitSquare += Math.pow(effect.wakeLoss, 2);
  }

  const combinedDeficit = Math.sqrt(totalDeficitSquare);
  return baseSpeed * (1 - Math.min(combinedDeficit, 0.9));
}

export function getWakeCones(
  turbine: WindTurbine,
  windDirection: number,
  length: number = 500,
): {
  x: number;
  y: number;
  angle: number;
  startRadius: number;
  endRadius: number;
} {
  const dirRad = (windDirection * Math.PI) / 180;
  const startRadius = turbine.rotorDiameter / 2;
  const endRadius = startRadius + WAKE_DECAY_COEFFICIENT * length;

  return {
    x: turbine.x,
    y: turbine.y,
    angle: windDirection,
    startRadius,
    endRadius,
  };
}
