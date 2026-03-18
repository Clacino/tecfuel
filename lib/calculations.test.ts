import { describe, it, expect } from "vitest";
import {
  calculateConsumption,
  convertToLitersPer100km,
  calculateStats,
  calculateComparison,
  filterMeasurements,
  sortMeasurements,
} from "./calculations";
import type { FuelMeasurement } from "./types";

describe("calculateConsumption", () => {
  it("should calculate consumption correctly", () => {
    expect(calculateConsumption(450, 35)).toBeCloseTo(12.857, 2);
    expect(calculateConsumption(100, 10)).toBe(10);
    expect(calculateConsumption(0, 10)).toBe(0);
  });

  it("should return 0 when liters is 0", () => {
    expect(calculateConsumption(100, 0)).toBe(0);
  });
});

describe("convertToLitersPer100km", () => {
  it("should convert km/l to l/100km correctly", () => {
    expect(convertToLitersPer100km(10)).toBe(10);
    expect(convertToLitersPer100km(12.5)).toBe(8);
  });

  it("should return 0 when input is 0", () => {
    expect(convertToLitersPer100km(0)).toBe(0);
  });
});

describe("filterMeasurements", () => {
  const measurements: FuelMeasurement[] = [
    {
      id: "1",
      assetId: "asset-1",
      kilometers: 100,
      liters: 10,
      consumption: 10,
      usedTecfuel: true,
      timestamp: Date.now(),
    },
    {
      id: "2",
      assetId: "asset-1",
      kilometers: 200,
      liters: 20,
      consumption: 10,
      usedTecfuel: false,
      timestamp: Date.now(),
    },
    {
      id: "3",
      assetId: "asset-1",
      kilometers: 150,
      liters: 15,
      consumption: 10,
      usedTecfuel: true,
      timestamp: Date.now(),
    },
  ];

  it("should return all measurements when filter is 'all'", () => {
    const result = filterMeasurements(measurements, "all");
    expect(result).toHaveLength(3);
  });

  it("should return only tecfuel measurements when filter is 'tecfuel'", () => {
    const result = filterMeasurements(measurements, "tecfuel");
    expect(result).toHaveLength(2);
    expect(result.every((m) => m.usedTecfuel)).toBe(true);
  });

  it("should return only standard measurements when filter is 'standard'", () => {
    const result = filterMeasurements(measurements, "standard");
    expect(result).toHaveLength(1);
    expect(result.every((m) => !m.usedTecfuel)).toBe(true);
  });
});

describe("sortMeasurements", () => {
  const measurements: FuelMeasurement[] = [
    {
      id: "1",
      assetId: "asset-1",
      kilometers: 100,
      liters: 10,
      consumption: 10,
      usedTecfuel: true,
      timestamp: 1000,
    },
    {
      id: "2",
      assetId: "asset-1",
      kilometers: 200,
      liters: 20,
      consumption: 10,
      usedTecfuel: false,
      timestamp: 3000,
    },
    {
      id: "3",
      assetId: "asset-1",
      kilometers: 150,
      liters: 15,
      consumption: 10,
      usedTecfuel: true,
      timestamp: 2000,
    },
  ];

  it("should sort by newest first", () => {
    const result = sortMeasurements(measurements, "newest");
    expect(result[0].id).toBe("2");
    expect(result[1].id).toBe("3");
    expect(result[2].id).toBe("1");
  });

  it("should sort by oldest first", () => {
    const result = sortMeasurements(measurements, "oldest");
    expect(result[0].id).toBe("1");
    expect(result[1].id).toBe("3");
    expect(result[2].id).toBe("2");
  });
});

describe("calculateStats", () => {
  const measurements: FuelMeasurement[] = [
    {
      id: "1",
      assetId: "asset-1",
      kilometers: 450,
      liters: 35,
      consumption: 12.857,
      usedTecfuel: true,
      timestamp: Date.now(),
    },
    {
      id: "2",
      assetId: "asset-1",
      kilometers: 400,
      liters: 40,
      consumption: 10,
      usedTecfuel: false,
      timestamp: Date.now(),
    },
    {
      id: "3",
      assetId: "asset-1",
      kilometers: 500,
      liters: 40,
      consumption: 12.5,
      usedTecfuel: true,
      timestamp: Date.now(),
    },
  ];

  it("should calculate overall average correctly", () => {
    const stats = calculateStats(measurements);
    expect(stats.overallAverage).toBeCloseTo(11.786, 2);
  });

  it("should calculate tecfuel average correctly", () => {
    const stats = calculateStats(measurements);
    expect(stats.tecfuelAverage).toBeCloseTo(12.679, 2);
  });

  it("should calculate standard average correctly", () => {
    const stats = calculateStats(measurements);
    expect(stats.standardAverage).toBe(10);
  });

  it("should calculate percentage difference correctly", () => {
    const stats = calculateStats(measurements);
    expect(stats.percentageDifference).toBeCloseTo(26.79, 1);
  });

  it("should calculate totals correctly", () => {
    const stats = calculateStats(measurements);
    expect(stats.totalKilometers).toBe(1350);
    expect(stats.totalLiters).toBe(115);
    expect(stats.totalCount).toBe(3);
    expect(stats.tecfuelCount).toBe(2);
    expect(stats.standardCount).toBe(1);
  });
});

describe("calculateComparison", () => {
  const measurements: FuelMeasurement[] = [
    {
      id: "1",
      assetId: "asset-1",
      kilometers: 450,
      liters: 35,
      consumption: 12.857,
      usedTecfuel: true,
      timestamp: Date.now(),
    },
    {
      id: "2",
      assetId: "asset-1",
      kilometers: 400,
      liters: 40,
      consumption: 10,
      usedTecfuel: false,
      timestamp: Date.now(),
    },
  ];

  it("should compare with historical average when enabled", () => {
    const result = calculateComparison(measurements, true, 11);
    expect(result.percentage).toBeCloseTo(3.89, 1);
    expect(result.description).toBe("vs média histórica");
    expect(result.isPositive).toBe(true);
  });

  it("should compare tecfuel vs standard when historical is disabled", () => {
    const result = calculateComparison(measurements, false);
    expect(result.percentage).toBeCloseTo(28.57, 1);
    expect(result.description).toBe("vs sem TECFUEL");
    expect(result.isPositive).toBe(true);
  });

  it("should return zero for empty measurements", () => {
    const result = calculateComparison([], false);
    expect(result.percentage).toBe(0);
  });
});
