/**
 * Utilities for calculating fuel savings and comparisons
 */

import type { FuelMeasurement } from "../types";
import { filterMeasurements, calculateAverageConsumption, type MeasurementFilterOptions } from "./measurement-filters";

export interface SavingsCalculation {
  tecfuelAverage: number;
  standardAverage: number;
  savingsPercentage: number;
  tecfuelCount: number;
  standardCount: number;
}

/**
 * Calculates savings percentage between TECFUEL and non-TECFUEL measurements
 * Returns 0 if insufficient data or invalid calculation
 */
export function calculateSavingsPercentage(
  measurements: FuelMeasurement[],
  filterOptions: Omit<MeasurementFilterOptions, "usedTecfuel"> = {}
): SavingsCalculation {
  // Filter measurements with TECFUEL
  const withTecfuel = filterMeasurements(measurements, {
    ...filterOptions,
    usedTecfuel: true,
  });

  // Filter measurements without TECFUEL
  const withoutTecfuel = filterMeasurements(measurements, {
    ...filterOptions,
    usedTecfuel: false,
  });

  // Need at least one measurement of each type
  if (withTecfuel.length === 0 || withoutTecfuel.length === 0) {
    return {
      tecfuelAverage: 0,
      standardAverage: 0,
      savingsPercentage: 0,
      tecfuelCount: withTecfuel.length,
      standardCount: withoutTecfuel.length,
    };
  }

  const tecfuelAvg = calculateAverageConsumption(withTecfuel);
  const standardAvg = calculateAverageConsumption(withoutTecfuel);

  // Prevent division by zero
  if (standardAvg === 0) {
    return {
      tecfuelAverage: tecfuelAvg,
      standardAverage: 0,
      savingsPercentage: 0,
      tecfuelCount: withTecfuel.length,
      standardCount: withoutTecfuel.length,
    };
  }

  const savingsPercentage = ((tecfuelAvg - standardAvg) / standardAvg) * 100;

  return {
    tecfuelAverage: tecfuelAvg,
    standardAverage: standardAvg,
    savingsPercentage,
    tecfuelCount: withTecfuel.length,
    standardCount: withoutTecfuel.length,
  };
}

/**
 * Calculates savings percentage comparing measurement consumption against historical average
 * Used when a measurement has a historicalAverage value set
 */
export function calculateSavingsAgainstHistorical(
  consumption: number,
  historicalAverage: number
): number {
  if (historicalAverage === 0) {
    return 0;
  }

  // Calculate savings percentage: ((actual - baseline) / baseline) * 100
  return ((consumption - historicalAverage) / historicalAverage) * 100;
}

/**
 * Gets comparison data for measurements with historical averages
 * Returns array of measurements with their savings percentages
 */
export function getMeasurementsWithHistoricalComparison(
  measurements: FuelMeasurement[],
  filterOptions: Omit<MeasurementFilterOptions, "usedTecfuel"> = {}
): Array<{ measurement: FuelMeasurement; savingsPercentage: number }> {
  // Filter measurements that have historicalAverage set
  const withHistorical = filterMeasurements(measurements, {
    ...filterOptions,
    usedTecfuel: true, // Historical comparison only makes sense for TECFUEL measurements
  }).filter(m => m.historicalAverage && m.historicalAverage > 0);

  return withHistorical.map(m => ({
    measurement: m,
    savingsPercentage: calculateSavingsAgainstHistorical(m.consumption, m.historicalAverage!),
  }));
}

/**
 * Calculates total fuel cost savings based on price per liter
 */
export function calculateCostSavings(
  measurements: FuelMeasurement[],
  pricePerLiter: number,
  filterOptions: Omit<MeasurementFilterOptions, "usedTecfuel"> = {}
): number {
  const calculation = calculateSavingsPercentage(measurements, filterOptions);

  if (calculation.savingsPercentage === 0) {
    return 0;
  }

  // Calculate total liters consumed with TECFUEL
  const withTecfuel = filterMeasurements(measurements, {
    ...filterOptions,
    usedTecfuel: true,
  });

  const totalLiters = withTecfuel.reduce((sum, m) => sum + m.liters, 0);

  // Savings percentage translates to liters saved
  const litersSaved = totalLiters * (calculation.savingsPercentage / 100);

  return litersSaved * pricePerLiter;
}
