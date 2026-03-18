/**
 * Utilities for filtering and querying fuel measurements
 */

import type { FuelMeasurement, WeightCategory, WeatherCondition } from "../types";

export interface MeasurementFilterOptions {
  assetId?: string;
  usedTecfuel?: boolean;
  route?: string;
  weatherCondition?: WeatherCondition;
  weightCategory?: WeightCategory;
  startDate?: number;
  endDate?: number;
}

/**
 * Filters measurements based on provided criteria
 */
export function filterMeasurements(
  measurements: FuelMeasurement[],
  options: MeasurementFilterOptions
): FuelMeasurement[] {
  let filtered = measurements;

  if (options.assetId !== undefined) {
    filtered = filtered.filter((m) => m.assetId === options.assetId);
  }

  if (options.usedTecfuel !== undefined) {
    filtered = filtered.filter((m) => m.usedTecfuel === options.usedTecfuel);
  }

  if (options.route) {
    filtered = filtered.filter((m) => m.route === options.route);
  }

  if (options.weatherCondition) {
    filtered = filtered.filter((m) => m.weatherConditions === options.weatherCondition);
  }

  if (options.weightCategory) {
    filtered = filtered.filter((m) => m.weight === options.weightCategory);
  }

  if (options.startDate !== undefined) {
    filtered = filtered.filter((m) => m.timestamp >= options.startDate!);
  }

  if (options.endDate !== undefined) {
    filtered = filtered.filter((m) => m.timestamp <= options.endDate!);
  }

  return filtered;
}

/**
 * Groups measurements by asset ID
 */
export function groupMeasurementsByAsset(
  measurements: FuelMeasurement[]
): Map<string, FuelMeasurement[]> {
  const measurementsByAsset = new Map<string, FuelMeasurement[]>();

  measurements.forEach((m) => {
    if (!measurementsByAsset.has(m.assetId)) {
      measurementsByAsset.set(m.assetId, []);
    }
    measurementsByAsset.get(m.assetId)!.push(m);
  });

  return measurementsByAsset;
}

/**
 * Separates measurements into with/without TECFUEL groups
 */
export function separateMeasurementsByTecfuel(measurements: FuelMeasurement[]): {
  withTecfuel: FuelMeasurement[];
  withoutTecfuel: FuelMeasurement[];
} {
  return {
    withTecfuel: measurements.filter((m) => m.usedTecfuel),
    withoutTecfuel: measurements.filter((m) => !m.usedTecfuel),
  };
}

/**
 * Calculates average consumption for a set of measurements
 */
export function calculateAverageConsumption(measurements: FuelMeasurement[]): number {
  if (measurements.length === 0) return 0;

  const total = measurements.reduce((sum, m) => sum + m.consumption, 0);
  return total / measurements.length;
}

/**
 * Sorts measurements by timestamp (newest first by default)
 */
export function sortMeasurementsByDate(
  measurements: FuelMeasurement[],
  order: "asc" | "desc" = "desc"
): FuelMeasurement[] {
  return [...measurements].sort((a, b) => {
    return order === "desc" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
  });
}
