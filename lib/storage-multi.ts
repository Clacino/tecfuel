/**
 * Módulo de persistência de dados multi-ativo usando AsyncStorage
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Client, Asset, FuelMeasurement, AppSettings } from "./types";
import { safeJsonParse, safeJsonStringify } from "./safe-json";

const CLIENT_KEY = "@fueltracker:client";
const ASSETS_KEY = "@fueltracker:assets";
const MEASUREMENTS_KEY = "@fueltracker:measurements";
const SELECTED_ASSET_KEY = "@fueltracker:selectedAssetId";
const SETTINGS_KEY = "@fueltracker:settings";

/**
 * Configurações padrão do aplicativo
 */
const DEFAULT_SETTINGS: AppSettings = {
  useHistoricalComparison: false,
  theme: "auto",
  unit: "km/l",
};

// ============================================================================
// CLIENT
// ============================================================================

/**
 * Salva o cliente atual
 */
export async function saveClient(client: Client): Promise<void> {
  try {
    const jsonValue = safeJsonStringify(client, '{}');
    await AsyncStorage.setItem(CLIENT_KEY, jsonValue);
  } catch (error) {
    console.error("Erro ao salvar cliente:", error);
    throw error;
  }
}

/**
 * Carrega o cliente atual
 */
export async function loadClient(): Promise<Client | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(CLIENT_KEY);
    return safeJsonParse(jsonValue, null);
  } catch (error) {
    console.error("Erro ao carregar cliente:", error);
    return null;
  }
}

/**
 * Remove o cliente (logout)
 */
export async function clearClient(): Promise<void> {
  await AsyncStorage.removeItem(CLIENT_KEY);
}

// ============================================================================
// ASSETS
// ============================================================================

/**
 * Salva todos os ativos
 */
export async function saveAssets(assets: Asset[]): Promise<void> {
  try {
    const jsonValue = safeJsonStringify(assets, '[]');
    await AsyncStorage.setItem(ASSETS_KEY, jsonValue);
  } catch (error) {
    console.error("Erro ao salvar ativos:", error);
    throw error;
  }
}

/**
 * Carrega todos os ativos
 */
export async function loadAssets(): Promise<Asset[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(ASSETS_KEY);
    return safeJsonParse(jsonValue, [] as Asset[]);
  } catch (error) {
    console.error("Erro ao carregar ativos:", error);
    return [];
  }
}

/**
 * Adiciona um novo ativo
 */
export async function addAsset(asset: Asset): Promise<void> {
  const assets = await loadAssets();
  assets.push(asset);
  await saveAssets(assets);
}

/**
 * Atualiza um ativo existente
 */
export async function updateAsset(updatedAsset: Asset): Promise<void> {
  const assets = await loadAssets();
  const index = assets.findIndex((a) => a.id === updatedAsset.id);
  if (index !== -1) {
    assets[index] = updatedAsset;
    await saveAssets(assets);
  }
}

/**
 * Remove um ativo
 */
export async function deleteAsset(id: string): Promise<void> {
  const assets = await loadAssets();
  const filtered = assets.filter((a) => a.id !== id);
  await saveAssets(filtered);

  // Remove também as medições do ativo
  const measurements = await loadMeasurements();
  const filteredMeasurements = measurements.filter((m) => m.assetId !== id);
  await saveMeasurements(filteredMeasurements);
}

/**
 * Busca um ativo por ID
 */
export async function getAssetById(id: string): Promise<Asset | null> {
  const assets = await loadAssets();
  return assets.find((a) => a.id === id) || null;
}

/**
 * Verifica se um código de ativo já existe
 */
export async function assetCodeExists(code: string, excludeId?: string): Promise<boolean> {
  const assets = await loadAssets();
  return assets.some((a) => a.code === code && a.id !== excludeId);
}

// ============================================================================
// SELECTED ASSET
// ============================================================================

/**
 * Salva o ID do ativo selecionado
 */
export async function saveSelectedAssetId(assetId: string | null): Promise<void> {
  try {
    if (assetId) {
      await AsyncStorage.setItem(SELECTED_ASSET_KEY, assetId);
    } else {
      await AsyncStorage.removeItem(SELECTED_ASSET_KEY);
    }
  } catch (error) {
    console.error("Erro ao salvar ativo selecionado:", error);
  }
}

/**
 * Carrega o ID do ativo selecionado
 */
export async function loadSelectedAssetId(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SELECTED_ASSET_KEY);
  } catch (error) {
    console.error("Erro ao carregar ativo selecionado:", error);
    return null;
  }
}

// ============================================================================
// MEASUREMENTS
// ============================================================================

/**
 * Salva todas as medições
 */
export async function saveMeasurements(measurements: FuelMeasurement[]): Promise<void> {
  try {
    const jsonValue = safeJsonStringify(measurements, '[]');
    await AsyncStorage.setItem(MEASUREMENTS_KEY, jsonValue);
  } catch (error) {
    console.error("Erro ao salvar medições:", error);
    throw error;
  }
}

/**
 * Carrega todas as medições
 */
export async function loadMeasurements(): Promise<FuelMeasurement[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(MEASUREMENTS_KEY);
    return safeJsonParse(jsonValue, [] as FuelMeasurement[]);
  } catch (error) {
    console.error("Erro ao carregar medições:", error);
    return [];
  }
}

/**
 * Adiciona uma nova medição
 */
export async function addMeasurement(measurement: FuelMeasurement): Promise<void> {
  const measurements = await loadMeasurements();
  measurements.push(measurement);
  await saveMeasurements(measurements);
}

/**
 * Atualiza uma medição existente
 */
export async function updateMeasurement(updatedMeasurement: FuelMeasurement): Promise<void> {
  const measurements = await loadMeasurements();
  const index = measurements.findIndex((m) => m.id === updatedMeasurement.id);
  if (index !== -1) {
    measurements[index] = updatedMeasurement;
    await saveMeasurements(measurements);
  }
}

/**
 * Remove uma medição
 */
export async function deleteMeasurement(id: string): Promise<void> {
  const measurements = await loadMeasurements();
  const filtered = measurements.filter((m) => m.id !== id);
  await saveMeasurements(filtered);
}

/**
 * Carrega medições de um ativo específico
 */
export async function loadMeasurementsByAsset(assetId: string): Promise<FuelMeasurement[]> {
  const measurements = await loadMeasurements();
  return measurements.filter((m) => m.assetId === assetId);
}

/**
 * Limpa todas as medições
 */
export async function clearAllMeasurements(): Promise<void> {
  await AsyncStorage.removeItem(MEASUREMENTS_KEY);
}

// ============================================================================
// SETTINGS
// ============================================================================

/**
 * Salva as configurações do aplicativo
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
  } catch (error) {
    console.error("Erro ao salvar configurações:", error);
    throw error;
  }
}

/**
 * Carrega as configurações do aplicativo
 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    return safeJsonParse(jsonValue, DEFAULT_SETTINGS);
  } catch (error) {
    console.error("Erro ao carregar configurações:", error);
    return DEFAULT_SETTINGS;
  }
}

// ============================================================================
// EXPORT
// ============================================================================

/**
 * Exporta todas as medições em formato CSV
 */
export function exportToCSV(measurements: FuelMeasurement[], assets: Asset[]): string {
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const headers = [
    "Ativo",
    "Código",
    "Data/Hora",
    "Kilometragem (km)",
    "Litros (L)",
    "Consumo (km/l)",
    "TECFUEL",
    "Observações",
  ];

  const rows = measurements.map((m) => {
    const asset = assetMap.get(m.assetId);
    return [
      asset?.name || "Desconhecido",
      asset?.code || "",
      new Date(m.timestamp).toLocaleString("pt-BR"),
      m.kilometers.toString(),
      m.liters.toFixed(2),
      m.consumption.toFixed(2),
      m.usedTecfuel ? "Sim" : "Não",
      m.notes || "",
    ];
  });

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return csvContent;
}
