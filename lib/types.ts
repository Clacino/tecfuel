/**
 * Tipos e interfaces para o FuelTracker Multi-Ativo
 */

/**
 * Representa um cliente (empresa/usuário)
 */
export interface Client {
  id: string;
  name: string;
  email?: string;
  createdAt: number;
}

/**
 * Tipo de ativo
 */
export type AssetType = "vehicle" | "machine" | "other";

/**
 * Representa um ativo (veículo ou máquina)
 */
export interface Asset {
  id: string;
  clientId: string;
  name: string;
  code: string;
  tecfuelId?: string;
  type: AssetType;
  subType?: string;
  brand?: string;
  model?: string;
  year?: number;
  plate?: string;
  serialNumber?: string;
  notes?: string;
  customUnit?: string;
  historicalAverage?: number;
  createdAt: number;
}

/**
 * Peso da carga do veículo
 */
export type WeightCategory = "leve" | "médio" | "pesado" | "+pesado";

/**
 * Condições climáticas durante a medição
 */
export type WeatherCondition = "seco" | "húmido" | "molhado";

/**
 * Representa uma medição de consumo de combustível
 */
export interface FuelMeasurement {
  id: string;
  assetId: string;
  /** Kilometragem rodada desde o último abastecimento */
  kilometers: number;
  /** Litros de combustível abastecidos */
  liters: number;
  /** Consumo calculado em km/l */
  consumption: number;
  /** Se a medição foi feita com uso da tecnologia TECFUEL */
  usedTecfuel: boolean;
  /** Data e hora da medição */
  timestamp: number;
  /** Observações opcionais */
  notes?: string;
  /** Peso da carga */
  weight?: WeightCategory;
  /** Rota percorrida */
  route?: string;
  /** Condições climáticas */
  weatherConditions?: WeatherCondition;
  /** Média histórica usada como referência (opcional) */
  historicalAverage?: number;
}

/**
 * Configurações do aplicativo
 */
export interface AppSettings {
  /** Média histórica de consumo para comparação */
  historicalAverage?: number;
  /** Se deve usar média histórica ao invés de comparação com/sem TECFUEL */
  useHistoricalComparison: boolean;
  /** Tema do aplicativo */
  theme: "light" | "dark" | "auto";
  /** Unidade de medida de consumo */
  unit: "km/l" | "l/100km";
}

/**
 * Estatísticas agregadas de consumo
 */
export interface ConsumptionStats {
  /** Média geral de consumo */
  overallAverage: number;
  /** Média de consumo com TECFUEL */
  tecfuelAverage: number;
  /** Média de consumo sem TECFUEL */
  standardAverage: number;
  /** Diferença percentual entre médias (positivo = TECFUEL melhor) */
  percentageDifference: number;
  /** Total de quilômetros rodados */
  totalKilometers: number;
  /** Total de litros consumidos */
  totalLiters: number;
  /** Número de medições com TECFUEL */
  tecfuelCount: number;
  /** Número de medições sem TECFUEL */
  standardCount: number;
  /** Total de medições */
  totalCount: number;
}

/**
 * Estatísticas consolidadas de todos os ativos
 */
export interface ConsolidatedStats extends ConsumptionStats {
  /** Número total de ativos */
  totalAssets: number;
  /** Número de ativos com medições */
  assetsWithMeasurements: number;
  /** Estatísticas por ativo */
  assetStats: Array<{
    assetId: string;
    assetName: string;
    stats: ConsumptionStats;
  }>;
}

/**
 * Performance de um ativo
 */
export interface AssetPerformance {
  assetId: string;
  assetName: string;
  assetCode: string;
  percentageDifference: number;
  measurementCount: number;
  lastMeasurementDate: number;
}

/**
 * Tipo de filtro para lista de medições
 */
export type MeasurementFilter = "all" | "tecfuel" | "standard";

/**
 * Tipo de ordenação para lista de medições
 */
export type MeasurementSort = "newest" | "oldest";

/**
 * Tipo de ordenação para lista de ativos
 */
export type AssetSort = "name" | "code" | "performance" | "recent";

/**
 * Representa um membro da equipe
 */
export interface TeamMember {
  id: string;
  companyId: string;
  fullName: string;
  email: string;
  phone: string;
  cpf: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Representa uma rota cadastrada
 */
export interface Route {
  id: string;
  companyId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Representa uma condição climática cadastrada
 */
export interface WeatherConditionOption {
  id: string;
  companyId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Representa uma categoria de peso cadastrada
 */
export interface WeightCategoryOption {
  id: string;
  companyId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}
