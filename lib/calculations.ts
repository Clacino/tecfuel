/**
 * Funções de cálculo e estatísticas para consumo de combustível
 */

import type { FuelMeasurement, ConsumptionStats, MeasurementFilter, MeasurementSort, AssetType } from "./types";

/**
 * Calcula o consumo em km/l (DEPRECATED - use calculateConsumptionByAssetType)
 * @deprecated Use calculateConsumptionByAssetType para suportar diferentes tipos de ativos
 */
export function calculateConsumption(kilometers: number, liters: number): number {
  if (liters === 0) return 0;
  return kilometers / liters;
}

/**
 * Calcula o consumo baseado no tipo de ativo
 * - Veículos: km/L (maior é melhor)
 * - Máquinas: L/h (menor é melhor)
 * - Outros: depende da unidade (assume km/L por padrão)
 */
export function calculateConsumptionByAssetType(
  distance: number,
  liters: number,
  assetType: AssetType
): number {
  if (liters === 0 || distance === 0) return 0;

  if (assetType === "machine") {
    // Para máquinas: litros / horas (menor é melhor)
    return liters / distance;
  }

  // Para veículos e outros: distância / litros (maior é melhor)
  return distance / liters;
}

/**
 * Converte km/l para l/100km
 */
export function convertToLitersPer100km(kmPerLiter: number): number {
  if (kmPerLiter === 0) return 0;
  return 100 / kmPerLiter;
}

/**
 * Filtra medições de acordo com o filtro selecionado
 */
export function filterMeasurements(
  measurements: FuelMeasurement[],
  filter: MeasurementFilter
): FuelMeasurement[] {
  switch (filter) {
    case "tecfuel":
      return measurements.filter((m) => m.usedTecfuel);
    case "standard":
      return measurements.filter((m) => !m.usedTecfuel);
    case "all":
    default:
      return measurements;
  }
}

/**
 * Ordena medições de acordo com a ordenação selecionada
 */
export function sortMeasurements(measurements: FuelMeasurement[], sort: MeasurementSort): FuelMeasurement[] {
  const sorted = [...measurements];
  sorted.sort((a, b) => {
    if (sort === "newest") {
      return b.timestamp - a.timestamp;
    } else {
      return a.timestamp - b.timestamp;
    }
  });
  return sorted;
}

/**
 * Calcula a média de consumo de um conjunto de medições
 */
function calculateAverage(measurements: FuelMeasurement[]): number {
  if (measurements.length === 0) return 0;
  const sum = measurements.reduce((acc, m) => acc + m.consumption, 0);
  return sum / measurements.length;
}

/**
 * Calcula estatísticas agregadas de todas as medições
 */
export function calculateStats(
  measurements: FuelMeasurement[],
  assetType?: AssetType
): ConsumptionStats {
  const tecfuelMeasurements = measurements.filter((m) => m.usedTecfuel);
  const standardMeasurements = measurements.filter((m) => !m.usedTecfuel);

  const overallAverage = calculateAverage(measurements);
  const tecfuelAverage = calculateAverage(tecfuelMeasurements);
  const standardAverage = calculateAverage(standardMeasurements);

  // Calcula diferença percentual (positivo = TECFUEL melhor)
  let percentageDifference = 0;
  if (standardAverage > 0 && tecfuelAverage > 0) {
    if (assetType) {
      // Usa a função que considera o tipo de ativo
      percentageDifference = calculatePercentageDifference(
        tecfuelAverage,
        standardAverage,
        assetType
      );
    } else {
      // Fallback para cálculo antigo (assume veículos)
      percentageDifference = ((tecfuelAverage - standardAverage) / standardAverage) * 100;
    }
  }

  const totalKilometers = measurements.reduce((acc, m) => acc + m.kilometers, 0);
  const totalLiters = measurements.reduce((acc, m) => acc + m.liters, 0);

  return {
    overallAverage,
    tecfuelAverage,
    standardAverage,
    percentageDifference,
    totalKilometers,
    totalLiters,
    tecfuelCount: tecfuelMeasurements.length,
    standardCount: standardMeasurements.length,
    totalCount: measurements.length,
  };
}

/**
 * Calcula a comparação percentual para exibição no dashboard
 * Retorna a diferença percentual e a descrição da comparação
 */
export function calculateComparison(
  measurements: FuelMeasurement[],
  useHistoricalComparison: boolean,
  historicalAverage?: number,
  assetType?: AssetType
): { percentage: number; description: string; isPositive: boolean } {
  if (measurements.length === 0) {
    return { percentage: 0, description: "Sem dados", isPositive: false };
  }

  const stats = calculateStats(measurements, assetType);

  if (useHistoricalComparison && historicalAverage) {
    // Comparação com média histórica
    const currentAverage = stats.overallAverage;

    let percentage = 0;
    if (assetType) {
      // Usa a função que considera o tipo de ativo
      percentage = calculatePercentageDifference(
        currentAverage,
        historicalAverage,
        assetType
      );
    } else {
      // Fallback: assume veículos (maior é melhor)
      percentage = ((currentAverage - historicalAverage) / historicalAverage) * 100;
    }

    const isPositive = percentage > 0;
    const description = "vs média histórica";

    console.log('📊 [calculateComparison] Média histórica:', {
      currentAverage,
      historicalAverage,
      assetType,
      percentage,
      isPositive,
      description,
    });

    return { percentage, description, isPositive };
  } else {
    // Comparação entre com/sem TECFUEL
    if (stats.tecfuelCount === 0 || stats.standardCount === 0) {
      return { percentage: 0, description: "Adicione medições com e sem TECFUEL", isPositive: false };
    }
    const percentage = stats.percentageDifference;
    const isPositive = percentage > 0;
    const description = "vs sem TECFUEL";
    return { percentage, description, isPositive };
  }
}

/**
 * Obtém as últimas N medições
 */
export function getRecentMeasurements(measurements: FuelMeasurement[], count: number): FuelMeasurement[] {
  const sorted = sortMeasurements(measurements, "newest");
  return sorted.slice(0, count);
}

/**
 * Gera ID único para nova medição
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Formata data para exibição
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Formata data e hora para exibição
 */
export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Formata número de consumo para exibição
 */
export function formatConsumption(consumption: number, unit: "km/l" | "l/100km" = "km/l"): string {
  if (unit === "l/100km") {
    const converted = convertToLitersPer100km(consumption);
    return `${converted.toFixed(2)} l/100km`;
  }
  return `${consumption.toFixed(2)} km/l`;
}

/**
 * Formata o valor de consumo com a unidade específica do ativo
 * Suporta unidades personalizadas e conversão entre km/l e l/100km
 */
export function formatConsumptionWithUnit(
  consumption: number,
  assetType: string,
  customUnit?: string,
  preferredUnit: "km/l" | "l/100km" = "km/l"
): string {
  // Para veículos, usa km/l ou l/100km conforme preferência
  if (assetType === "vehicle") {
    if (preferredUnit === "l/100km") {
      const converted = convertToLitersPer100km(consumption);
      return `${converted.toFixed(2)} L/100km`;
    }
    return `${consumption.toFixed(2)} Km/L`;
  }

  // Para máquinas, usa L/H (litros por hora)
  if (assetType === "machine") {
    return `${consumption.toFixed(2)} L/h`;
  }

  // Para outros, usa unidade customizada
  if (assetType === "other" && customUnit) {
    return `${consumption.toFixed(2)} ${customUnit}`;
  }

  // Fallback para km/l
  return `${consumption.toFixed(2)} Km/L`;
}

/**
 * Obtém a unidade de medida baseada no tipo de ativo
 */
export function getAssetUnit(assetType: string, customUnit?: string): string {
  if (assetType === "machine") {
    return "L/h";
  } else if (assetType === "vehicle") {
    return "Km/L";
  } else if (assetType === "other" && customUnit) {
    return customUnit;
  }
  return "Km/L";
}

/**
 * Verifica se para o tipo de ativo, menor consumo é melhor
 * - Máquinas: true (menor L/h é melhor)
 * - Veículos: false (maior km/L é melhor)
 * - Outros: false (assume padrão como veículos)
 */
export function isLowerConsumptionBetter(assetType: AssetType): boolean {
  return assetType === "machine";
}

/**
 * Calcula a diferença percentual considerando o tipo de ativo
 * Para veículos: positivo = melhor, negativo = pior
 * Para máquinas: positivo = pior, negativo = melhor (invertido)
 */
export function calculatePercentageDifference(
  value: number,
  reference: number,
  assetType: AssetType
): number {
  if (reference === 0) return 0;

  const diff = ((value - reference) / reference) * 100;

  // Para máquinas, inverte o sinal (menor é melhor)
  return isLowerConsumptionBetter(assetType) ? -diff : diff;
}
