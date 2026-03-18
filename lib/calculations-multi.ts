/**
 * Funções de cálculo consolidado para múltiplos ativos
 */

import type {
  Asset,
  FuelMeasurement,
  ConsumptionStats,
  ConsolidatedStats,
  AssetPerformance,
  AssetSort,
} from "./types";
import { calculateStats } from "./calculations";
import { groupMeasurementsByAsset } from "./utils/measurement-filters";

export { calculateStats };

/**
 * Calcula estatísticas consolidadas de todos os ativos
 */
export function calculateConsolidatedStats(
  measurements: FuelMeasurement[],
  assets: Asset[]
): ConsolidatedStats {
  // Estatísticas gerais de todas as medições
  const overallStats = calculateStats(measurements);

  // Agrupa medições por ativo usando utility
  const measurementsByAsset = groupMeasurementsByAsset(measurements);

  // Calcula estatísticas por ativo
  const assetStats = Array.from(measurementsByAsset.entries()).map(([assetId, assetMeasurements]) => {
    const asset = assets.find((a) => a.id === assetId);
    return {
      assetId,
      assetName: asset?.name || "Desconhecido",
      stats: calculateStats(assetMeasurements),
    };
  });

  return {
    ...overallStats,
    totalAssets: assets.length,
    assetsWithMeasurements: measurementsByAsset.size,
    assetStats,
  };
}

/**
 * Calcula a performance de cada ativo (diferença percentual)
 */
export function calculateAssetPerformances(
  measurements: FuelMeasurement[],
  assets: Asset[]
): AssetPerformance[] {
  // Agrupa medições por ativo usando utility
  const measurementsByAsset = groupMeasurementsByAsset(measurements);

  const performances: AssetPerformance[] = [];

  measurementsByAsset.forEach((assetMeasurements, assetId) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;

    const stats = calculateStats(assetMeasurements);
    const lastMeasurement = assetMeasurements.reduce((latest, m) =>
      m.timestamp > latest.timestamp ? m : latest
    );

    performances.push({
      assetId: asset.id,
      assetName: asset.name,
      assetCode: asset.code,
      percentageDifference: stats.percentageDifference,
      measurementCount: assetMeasurements.length,
      lastMeasurementDate: lastMeasurement.timestamp,
    });
  });

  return performances;
}

/**
 * Obtém os ativos com melhor performance (maior economia com TECFUEL)
 */
export function getTopPerformingAssets(
  measurements: FuelMeasurement[],
  assets: Asset[],
  count: number = 5
): AssetPerformance[] {
  const performances = calculateAssetPerformances(measurements, assets);
  return performances
    .filter((p) => p.percentageDifference > 0 && p.measurementCount >= 2)
    .sort((a, b) => b.percentageDifference - a.percentageDifference)
    .slice(0, count);
}

/**
 * Obtém os ativos com pior performance (necessitam atenção)
 */
export function getWorstPerformingAssets(
  measurements: FuelMeasurement[],
  assets: Asset[],
  count: number = 5
): AssetPerformance[] {
  const performances = calculateAssetPerformances(measurements, assets);
  return performances
    .filter((p) => p.measurementCount >= 2)
    .sort((a, b) => a.percentageDifference - b.percentageDifference)
    .slice(0, count);
}

/**
 * Filtra ativos por busca (nome, código, placa)
 */
export function searchAssets(assets: Asset[], query: string): Asset[] {
  if (!query.trim()) return assets;

  const lowerQuery = query.toLowerCase();
  return assets.filter(
    (asset) =>
      asset.name.toLowerCase().includes(lowerQuery) ||
      asset.code.toLowerCase().includes(lowerQuery) ||
      asset.plate?.toLowerCase().includes(lowerQuery) ||
      asset.serialNumber?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Ordena ativos de acordo com o critério selecionado
 */
export function sortAssets(
  assets: Asset[],
  measurements: FuelMeasurement[],
  sort: AssetSort
): Asset[] {
  const sorted = [...assets];

  switch (sort) {
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;

    case "code":
      sorted.sort((a, b) => a.code.localeCompare(b.code));
      break;

    case "performance": {
      const performances = calculateAssetPerformances(measurements, assets);
      const perfMap = new Map(performances.map((p) => [p.assetId, p.percentageDifference]));
      sorted.sort((a, b) => (perfMap.get(b.id) || 0) - (perfMap.get(a.id) || 0));
      break;
    }

    case "recent": {
      const lastMeasurementMap = new Map<string, number>();
      measurements.forEach((m) => {
        const current = lastMeasurementMap.get(m.assetId) || 0;
        if (m.timestamp > current) {
          lastMeasurementMap.set(m.assetId, m.timestamp);
        }
      });
      sorted.sort((a, b) => (lastMeasurementMap.get(b.id) || 0) - (lastMeasurementMap.get(a.id) || 0));
      break;
    }
  }

  return sorted;
}

/**
 * Gera ID único para novo ativo
 */
export function generateAssetId(): string {
  return `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Gera código único para ativo (se não fornecido)
 */
export function generateAssetCode(existingAssets: Asset[]): string {
  const maxCode = existingAssets.reduce((max, asset) => {
    const match = asset.code.match(/^ASSET-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      return num > max ? num : max;
    }
    return max;
  }, 0);

  return `ASSET-${String(maxCode + 1).padStart(4, "0")}`;
}
