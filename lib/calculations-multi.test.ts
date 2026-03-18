import { describe, it, expect } from "vitest";
import {
  calculateConsolidatedStats,
  calculateAssetPerformances,
  getTopPerformingAssets,
  getWorstPerformingAssets,
  searchAssets,
  sortAssets,
  generateAssetCode,
} from "./calculations-multi";
import type { Asset, FuelMeasurement } from "./types";

const mockAssets: Asset[] = [
  {
    id: "asset-1",
    clientId: "client-1",
    name: "Caminhão Mercedes",
    code: "CAM-001",
    type: "vehicle",
    plate: "ABC-1234",
    createdAt: Date.now(),
  },
  {
    id: "asset-2",
    clientId: "client-1",
    name: "Trator John Deere",
    code: "TRA-001",
    type: "machine",
    serialNumber: "SN123456",
    createdAt: Date.now(),
  },
  {
    id: "asset-3",
    clientId: "client-1",
    name: "Van Fiat",
    code: "VAN-001",
    type: "vehicle",
    plate: "XYZ-5678",
    createdAt: Date.now(),
  },
];

const mockMeasurements: FuelMeasurement[] = [
  // Asset 1 - Bom desempenho com TECFUEL
  {
    id: "m1",
    assetId: "asset-1",
    kilometers: 500,
    liters: 40,
    consumption: 12.5,
    usedTecfuel: true,
    timestamp: Date.now() - 1000,
  },
  {
    id: "m2",
    assetId: "asset-1",
    kilometers: 400,
    liters: 40,
    consumption: 10,
    usedTecfuel: false,
    timestamp: Date.now() - 2000,
  },
  // Asset 2 - Desempenho médio
  {
    id: "m3",
    assetId: "asset-2",
    kilometers: 300,
    liters: 30,
    consumption: 10,
    usedTecfuel: true,
    timestamp: Date.now() - 3000,
  },
  {
    id: "m4",
    assetId: "asset-2",
    kilometers: 270,
    liters: 30,
    consumption: 9,
    usedTecfuel: false,
    timestamp: Date.now() - 4000,
  },
  // Asset 3 - Apenas medições com TECFUEL
  {
    id: "m5",
    assetId: "asset-3",
    kilometers: 450,
    liters: 35,
    consumption: 12.857,
    usedTecfuel: true,
    timestamp: Date.now() - 5000,
  },
];

describe("calculateConsolidatedStats", () => {
  it("should calculate consolidated statistics correctly", () => {
    const stats = calculateConsolidatedStats(mockMeasurements, mockAssets);

    expect(stats.totalAssets).toBe(3);
    expect(stats.assetsWithMeasurements).toBe(3);
    expect(stats.totalCount).toBe(5);
    expect(stats.assetStats).toHaveLength(3);
  });

  it("should calculate overall averages", () => {
    const stats = calculateConsolidatedStats(mockMeasurements, mockAssets);

    expect(stats.overallAverage).toBeGreaterThan(0);
    expect(stats.totalKilometers).toBe(1920);
    expect(stats.totalLiters).toBe(175);
  });

  it("should handle empty measurements", () => {
    const stats = calculateConsolidatedStats([], mockAssets);

    expect(stats.totalAssets).toBe(3);
    expect(stats.assetsWithMeasurements).toBe(0);
    expect(stats.totalCount).toBe(0);
  });
});

describe("calculateAssetPerformances", () => {
  it("should calculate performance for each asset", () => {
    const performances = calculateAssetPerformances(mockMeasurements, mockAssets);

    expect(performances).toHaveLength(3);
    expect(performances[0]).toHaveProperty("assetId");
    expect(performances[0]).toHaveProperty("assetName");
    expect(performances[0]).toHaveProperty("percentageDifference");
    expect(performances[0]).toHaveProperty("measurementCount");
  });

  it("should calculate correct percentage difference", () => {
    const performances = calculateAssetPerformances(mockMeasurements, mockAssets);
    const asset1Performance = performances.find((p) => p.assetId === "asset-1");

    expect(asset1Performance).toBeDefined();
    expect(asset1Performance!.percentageDifference).toBeCloseTo(25, 0);
  });
});

describe("getTopPerformingAssets", () => {
  it("should return top performing assets", () => {
    const top = getTopPerformingAssets(mockMeasurements, mockAssets, 2);

    expect(top.length).toBeLessThanOrEqual(2);
    expect(top[0].percentageDifference).toBeGreaterThan(0);
  });

  it("should sort by percentage difference descending", () => {
    const top = getTopPerformingAssets(mockMeasurements, mockAssets, 5);

    for (let i = 0; i < top.length - 1; i++) {
      expect(top[i].percentageDifference).toBeGreaterThanOrEqual(top[i + 1].percentageDifference);
    }
  });
});

describe("getWorstPerformingAssets", () => {
  it("should return worst performing assets", () => {
    const worst = getWorstPerformingAssets(mockMeasurements, mockAssets, 2);

    expect(worst.length).toBeLessThanOrEqual(2);
  });

  it("should sort by percentage difference ascending", () => {
    const worst = getWorstPerformingAssets(mockMeasurements, mockAssets, 5);

    for (let i = 0; i < worst.length - 1; i++) {
      expect(worst[i].percentageDifference).toBeLessThanOrEqual(worst[i + 1].percentageDifference);
    }
  });
});

describe("searchAssets", () => {
  it("should return all assets when query is empty", () => {
    const result = searchAssets(mockAssets, "");
    expect(result).toHaveLength(3);
  });

  it("should search by name", () => {
    const result = searchAssets(mockAssets, "Mercedes");
    expect(result).toHaveLength(1);
    expect(result[0].name).toContain("Mercedes");
  });

  it("should search by code", () => {
    const result = searchAssets(mockAssets, "CAM-001");
    expect(result).toHaveLength(1);
    expect(result[0].code).toBe("CAM-001");
  });

  it("should search by plate", () => {
    const result = searchAssets(mockAssets, "ABC-1234");
    expect(result).toHaveLength(1);
    expect(result[0].plate).toBe("ABC-1234");
  });

  it("should be case insensitive", () => {
    const result = searchAssets(mockAssets, "mercedes");
    expect(result).toHaveLength(1);
  });
});

describe("sortAssets", () => {
  it("should sort by name", () => {
    const sorted = sortAssets(mockAssets, mockMeasurements, "name");
    expect(sorted[0].name).toBe("Caminhão Mercedes");
    expect(sorted[1].name).toBe("Trator John Deere");
    expect(sorted[2].name).toBe("Van Fiat");
  });

  it("should sort by code", () => {
    const sorted = sortAssets(mockAssets, mockMeasurements, "code");
    expect(sorted[0].code).toBe("CAM-001");
  });

  it("should sort by performance", () => {
    const sorted = sortAssets(mockAssets, mockMeasurements, "performance");
    // Asset com melhor performance deve vir primeiro
    expect(sorted[0].id).toBe("asset-1");
  });

  it("should sort by recent measurement", () => {
    const sorted = sortAssets(mockAssets, mockMeasurements, "recent");
    // Asset com medição mais recente deve vir primeiro
    expect(sorted[0].id).toBe("asset-1");
  });
});

describe("generateAssetCode", () => {
  it("should generate ASSET-0001 for empty list", () => {
    const code = generateAssetCode([]);
    expect(code).toBe("ASSET-0001");
  });

  it("should increment from existing codes", () => {
    const existingAssets: Asset[] = [
      {
        id: "1",
        clientId: "c1",
        name: "Test",
        code: "ASSET-0001",
        type: "vehicle",
        createdAt: Date.now(),
      },
      {
        id: "2",
        clientId: "c1",
        name: "Test 2",
        code: "ASSET-0005",
        type: "vehicle",
        createdAt: Date.now(),
      },
    ];

    const code = generateAssetCode(existingAssets);
    expect(code).toBe("ASSET-0006");
  });

  it("should ignore non-standard codes", () => {
    const existingAssets: Asset[] = [
      {
        id: "1",
        clientId: "c1",
        name: "Test",
        code: "CUSTOM-001",
        type: "vehicle",
        createdAt: Date.now(),
      },
    ];

    const code = generateAssetCode(existingAssets);
    expect(code).toBe("ASSET-0001");
  });
});
