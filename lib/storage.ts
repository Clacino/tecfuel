/**
 * Módulo de persistência de dados usando AsyncStorage
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { FuelMeasurement, AppSettings } from "./types";

const MEASUREMENTS_KEY = "@fueltracker:measurements";
const SETTINGS_KEY = "@fueltracker:settings";

/**
 * Configurações padrão do aplicativo
 */
const DEFAULT_SETTINGS: AppSettings = {
  useHistoricalComparison: false,
  theme: "auto",
  unit: "km/l",
};

/**
 * Salva todas as medições no AsyncStorage
 */
export async function saveMeasurements(measurements: FuelMeasurement[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(measurements);
    await AsyncStorage.setItem(MEASUREMENTS_KEY, jsonValue);
  } catch (error) {
    console.error("Erro ao salvar medições:", error);
    throw error;
  }
}

/**
 * Carrega todas as medições do AsyncStorage
 */
export async function loadMeasurements(): Promise<FuelMeasurement[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(MEASUREMENTS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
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
 * Limpa todas as medições
 */
export async function clearAllMeasurements(): Promise<void> {
  await AsyncStorage.removeItem(MEASUREMENTS_KEY);
}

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
    return jsonValue != null ? JSON.parse(jsonValue) : DEFAULT_SETTINGS;
  } catch (error) {
    console.error("Erro ao carregar configurações:", error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Exporta todas as medições em formato CSV
 */
export function exportToCSV(measurements: FuelMeasurement[]): string {
  const headers = ["Data/Hora", "Kilometragem (km)", "Litros (L)", "Consumo (km/l)", "TECFUEL", "Observações"];
  const rows = measurements.map((m) => [
    new Date(m.timestamp).toLocaleString("pt-BR"),
    m.kilometers.toString(),
    m.liters.toFixed(2),
    m.consumption.toFixed(2),
    m.usedTecfuel ? "Sim" : "Não",
    m.notes || "",
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return csvContent;
}
